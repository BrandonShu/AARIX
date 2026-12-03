(() => {
  const canvas = document.querySelector("#cosmos");
  const context = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let time = 0;
  let previous = 0;
  let seed = 93;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const stars = Array.from({ length: 550 }, () => ({
    x: random(), y: random(), radius: .3 + random() * 1.3,
    phase: random() * Math.PI * 2, speed: .3 + random()
  }));
  const clouds = Array.from({ length: 85 }, () => ({
    x: random(), y: random(), size: .04 + random() * .13,
    phase: random() * 6, hue: 202 + random() * 28
  }));
  const surface = document.createElement("canvas");
  surface.width = 1024;
  surface.height = 512;
  const texture = surface.getContext("2d");
  texture.fillStyle = "#073060";
  texture.fillRect(0, 0, 1024, 512);
  for (let index = 0; index < 3800; index++) {
    const x = random() * 1024;
    const y = random() * 512;
    const wave = Math.sin(x / 71 + Math.cos(y / 28) * 2) + Math.sin(y / 36 + x / 93);
    texture.fillStyle = wave > .3 ? "rgba(68,145,199,.24)" : "rgba(1,13,41,.22)";
    texture.beginPath();
    texture.ellipse(x, y, 3 + random() * 22, 2 + random() * 8, random(), 0, Math.PI * 2);
    texture.fill();
    if (wave > 1 && random() > .7) {
      texture.fillStyle = "#ffd68b";
      texture.fillRect(x, y, 1.5, 1);
    }
  }
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function planet(x, y, radius, rotation) {
    const glow = context.createRadialGradient(x, y, radius * .95, x, y, radius * 1.12);
    glow.addColorStop(0, "#b4efff");
    glow.addColorStop(.18, "#249fffaa");
    glow.addColorStop(1, "#0088ff00");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(x, y, radius * 1.12, 0, Math.PI * 2);
    context.fill();
    context.save();
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.clip();
    context.fillStyle = "#073060";
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    const shift = rotation % (radius * 4);
    for (let index = -1; index < 2; index++) {
      context.drawImage(surface, x - radius + shift + index * radius * 4, y - radius, radius * 4, radius * 2);
    }
    const shade = context.createRadialGradient(x - radius * .45, y - radius * .5, radius * .1, x + radius * .3, y + radius * .2, radius * 1.4);
    shade.addColorStop(0, "#9bdcff11");
    shade.addColorStop(.45, "#00102b33");
    shade.addColorStop(1, "#00020df5");
    context.fillStyle = shade;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    context.restore();
  }
  function draw(now) {
    const paused = document.body.classList.contains("motion-paused");
    if (!paused && !document.hidden) time += Math.min((now - previous) / 1000 || 0, .05);
    previous = now;
    context.fillStyle = "#020817";
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = "screen";
    clouds.forEach((cloud) => {
      const x = cloud.x * width + Math.sin(time * .025 + cloud.phase) * 30;
      const y = (cloud.y * height + x * .25) % height;
      const size = cloud.size * Math.max(width, height);
      const glow = context.createRadialGradient(x, y, 0, x, y, size);
      glow.addColorStop(0, "hsla(" + cloud.hue + ",95%,45%,.09)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = glow;
      context.fillRect(x - size, y - size, size * 2, size * 2);
    });
    stars.forEach((star, index) => {
      const x = (star.x * width + time * star.speed * .6) % width;
      const y = star.y * height;
      const alpha = .45 + Math.sin(time * .7 + star.phase) * .3;
      context.fillStyle = index % 17 === 0 ? "rgba(255,193,94," + alpha + ")" : "rgba(176,222,255," + alpha + ")";
      context.beginPath();
      context.arc(x, y, star.radius, 0, Math.PI * 2);
      context.fill();
      if (index % 37 === 0) {
        context.fillRect(x - 5, y - .4, 10, .8);
        context.fillRect(x - .4, y - 5, .8, 10);
      }
    });
    context.globalCompositeOperation = "source-over";
    planet(width * .03, height * .25 + Math.sin(time * .08) * 12, Math.min(width * .15, 170), time * 2);
    planet(width * .91, height * .23 + Math.cos(time * .06) * 16, Math.min(width * .045, 48), time);
    planet(width * .53, height + width * .51, width * .58, time * 3);
    requestAnimationFrame(draw);
  }
  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(draw);
})();
