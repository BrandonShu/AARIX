const cards = Array.from(document.querySelectorAll(".product-card"));
const cautions = [
  "Do not bite or eat. Stop using if the foam or ring tears.",
  "Do not bite or eat. Discard loose or torn foam pieces.",
  "Do not bite or eat. Check fins for damage before use.",
  "Do not bite or eat. Keep detached pieces away from children.",
  "Small keys and keychain parts can detach. Keep away from mouths.",
  "Small keys and keychain parts can detach. Keep away from mouths.",
  "Small keys and keychain parts can detach. Keep away from mouths.",
  "Pointed tip and small parts. Do not put the pen in your mouth.",
  "Keep away from faces and hair. Stop using if bearings loosen."
];
cards.forEach((card, index) => {
  const rating = document.createElement("p");
  rating.className = "product-rating";
  rating.innerHTML = '<span aria-hidden="true">☆ ☆ ☆ ☆ ☆</span> <small>Not yet rated / 5</small>';
  const caution = document.createElement("p");
  caution.className = "product-caution";
  caution.textContent = "Caution · Ages 3+. " + cautions[index];
  card.querySelector(".price").after(rating, caution);
});

const motionToggle = document.querySelector("#motion-toggle");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
function setMotion(paused) {
  document.body.classList.toggle("motion-paused", paused);
  motionToggle.setAttribute("aria-pressed", String(paused));
  motionToggle.textContent = paused ? "Resume animation" : "Pause animation";
}
setMotion(reducedMotion.matches);
reducedMotion.addEventListener("change", (event) => setMotion(event.matches));
motionToggle.addEventListener("click", () => {
  setMotion(!document.body.classList.contains("motion-paused"));
});
const stars = document.querySelector("#moving-stars");
for (let index = 0; index < 48; index++) {
  const star = document.createElement("i");
  star.className = "moving-star";
  star.style.left = Math.random() * 100 + "%";
  star.style.top = Math.random() * 100 + "%";
  star.style.animationDelay = -Math.random() * 10 + "s";
  star.style.animationDuration = 7 + Math.random() * 9 + "s";
  stars.append(star);
}
const orderList = document.querySelector("#order-list");
const totalPrice = document.querySelector("#total-price");
const clearOrder = document.querySelector("#clear-order");
const checkout = document.querySelector("#checkout");
const checkoutDialog = document.querySelector("#checkout-dialog");
const cancelCheckout = document.querySelector("#cancel-checkout");
const termsForm = document.querySelector("#terms-form");
const productSearch = document.querySelector("#product-search");
const searchStatus = document.querySelector("#search-status");
const categories = document.querySelectorAll(".category");
const backToTop = document.querySelector(".back-to-top");

productSearch.addEventListener("input", () => {
  const query = productSearch.value.trim().toLowerCase();
  const words = query.split(/\s+/);
  let matches = 0;

  cards.forEach((card) => {
    const name = card.dataset.name.toLowerCase();
    card.hidden = !words.every((word) => name.includes(word));
    if (!card.hidden) matches++;
  });

  categories.forEach((category) => {
    category.hidden = !category.querySelector(".product-card:not([hidden])");
  });

  searchStatus.textContent = query
    ? matches === 0 ? "No matching products." : matches + (matches === 1 ? " product found." : " products found.")
    : "";
});

window.addEventListener("scroll", () => {
  backToTop.hidden = window.scrollY < 240;
}, { passive: true });

backToTop.addEventListener("click", (event) => {
  event.preventDefault();
  document.querySelector("#title").focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "instant" });
});

termsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  document.body.classList.remove("terms-active");
  document.querySelector("#terms").hidden = true;
  document.querySelector("#shop").hidden = false;
  const title = document.querySelector("#title");
  title.tabIndex = -1;
  title.focus();
});

const order = new Map();

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);
}

function updateReceipt() {
  orderList.innerHTML = "";

  const selectedItems = Array.from(order.values()).filter((item) => item.quantity > 0);
  const total = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (selectedItems.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.textContent = "No items selected yet.";
    orderList.appendChild(emptyItem);
  } else {
    selectedItems.forEach((item) => {
      const listItem = document.createElement("li");
      const label = document.createElement("span");
      const subtotal = document.createElement("strong");

      label.textContent = `${item.quantity} x ${item.name}`;
      subtotal.textContent = money(item.price * item.quantity);

      listItem.append(label, subtotal);
      orderList.appendChild(listItem);
    });
  }

  totalPrice.textContent = money(total);
  checkout.disabled = selectedItems.length === 0;
  clearOrder.disabled = checkout.disabled;
}

function setQuantity(card, quantity) {
  const name = card.dataset.name;
  const price = Number(card.dataset.price);
  const safeQuantity = Math.max(0, quantity);

  order.set(name, { name, price, quantity: safeQuantity });
  card.querySelector(".qty-count").textContent = safeQuantity;
  updateReceipt();
}

cards.forEach((card) => {
  card.addEventListener("click", (event) => {
    const button = event.target.closest(".qty-btn");

    if (!button) {
      return;
    }

    const currentQuantity = Number(card.querySelector(".qty-count").textContent);
    const nextQuantity = button.dataset.action === "increase"
      ? currentQuantity + 1
      : currentQuantity - 1;

    setQuantity(card, nextQuantity);
  });
});

clearOrder.addEventListener("click", () => {
  cards.forEach((card) => setQuantity(card, 0));
});

checkout.addEventListener("click", () => {
  const summary = document.querySelector("#checkout-items");
  summary.replaceChildren(...Array.from(orderList.children, (item) => item.cloneNode(true)));
  document.querySelector("#checkout-total").textContent = totalPrice.textContent;

  const lines = Array.from(summary.children, (item) => {
    const [label, subtotal] = item.children;
    return label.textContent + " - " + subtotal.textContent;
  });
  const message = [...lines, "", "Total: " + totalPrice.textContent].join("\n");
  const hostedForm = new URL("https://formsubmit.co/el/mukela/");
  hostedForm.searchParams.set("subject", "New Aarix order");
  hostedForm.searchParams.set("message", message);
  document.querySelector("#hosted-checkout").href = hostedForm.href;
  checkoutDialog.showModal();
});

cancelCheckout.addEventListener("click", () => checkoutDialog.close());
