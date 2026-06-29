const canvas = document.getElementById("particles-canvas");
const ctx = canvas?.getContext("2d");

if (canvas && ctx) {
  const stars = [];
  const STAR_COUNT = 140;

  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  const createStars = () => {
    stars.length = 0;
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.6 + 0.3,
        s: 0.15 + Math.random() * 0.45,
        opacity: 0.3 + Math.random() * 0.7,
        twinkle: Math.random() * Math.PI * 2,
        gold: Math.random() > 0.85,
      });
    }
  };

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    stars.forEach((star) => {
      star.twinkle += 0.015;
      const flicker = 0.55 + Math.sin(star.twinkle) * 0.45;

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fillStyle = star.gold
        ? `rgba(201, 169, 110, ${star.opacity * flicker})`
        : `rgba(255, 255, 255, ${star.opacity * flicker * 0.85})`;
      ctx.fill();

      star.y += star.s;
      if (star.y > canvas.height + star.r) {
        star.y = -star.r;
        star.x = Math.random() * canvas.width;
      }
    });

    requestAnimationFrame(draw);
  };

  window.addEventListener("resize", () => {
    resizeCanvas();
    createStars();
  });

  resizeCanvas();
  createStars();
  draw();
}
