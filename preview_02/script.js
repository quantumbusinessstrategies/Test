
(() => {
  const starsCanvas = document.getElementById('stars');
  const globeCanvas = document.getElementById('globe');
  const sctx = starsCanvas.getContext('2d');
  const gctx = globeCanvas.getContext('2d');

  let W, H, DPR;
  const resize = () => {
    DPR = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    W = starsCanvas.width = globeCanvas.width = window.innerWidth * DPR;
    H = starsCanvas.height = globeCanvas.height = window.innerHeight * DPR;
    starsCanvas.style.width = globeCanvas.style.width = window.innerWidth + 'px';
    starsCanvas.style.height = globeCanvas.style.height = window.innerHeight + 'px';
  };
  window.addEventListener('resize', resize);
  resize();

  // --- Rainbow neon stardust ---
  const starCountBase = 900;
  let starCount = starCountBase;
  const stars = [];
  function initStars() {
    stars.length = 0;
    const R = Math.max(W, H) * 0.65;
    for (let i = 0; i < starCount; i++) {
      const r = (Math.random() ** 0.6) * R; // denser near center
      const a = Math.random() * Math.PI * 2;
      const z = (Math.random() - 0.5) * R * 0.6; // depth
      stars.push({ r, a, z, size: Math.random() * 1.8 + 0.2 });
    }
  }
  initStars();
  let starSpeed = 0.0006;

  function drawStars(t) {
    sctx.clearRect(0, 0, W, H);
    sctx.save();
    sctx.translate(W/2, H/2);
    for (const s of stars) {
      const a = s.a + t * starSpeed * 1000;
      const x3 = Math.cos(a) * s.r;
      const y3 = Math.sin(a) * s.r * 0.22; // side-view squish
      const z3 = s.z * Math.cos(t * 0.0002);
      const depth = 1 / (1 + z3 / (Math.min(W, H) * 0.45));
      const x = x3 * depth;
      const y = y3 * depth;
      const hue = (a * 180 / Math.PI + t * 0.03) % 360;
      const alpha = 0.7 * depth;
      sctx.shadowBlur = 12 * depth * DPR;
      sctx.shadowColor = `hsla(${hue}, 90%, 65%, ${alpha})`;
      sctx.fillStyle = `hsla(${hue}, 90%, 70%, ${alpha})`;
      sctx.beginPath();
      sctx.arc(x, y, s.size * depth, 0, Math.PI*2);
      sctx.fill();
    }
    sctx.restore();
  }

  // --- Neon rainbow wireframe globe rotating opposite ---
  let globeRot = 0; // radians
  function drawGlobe(t) {
    gctx.clearRect(0, 0, W, H);
    gctx.save();
    gctx.translate(W/2, H/2);
    const R = Math.min(W, H) * 0.44;
    const squish = 0.42; // side-view
    const lineW = Math.max(1.2, 1.2 * DPR);
    globeRot = -t * 0.00025; // opposite direction vs stars

    function strokeRainbow(pathHueBase=0) {
      gctx.lineWidth = lineW;
      gctx.shadowBlur = 24 * DPR;
      gctx.shadowColor = `hsla(${(pathHueBase + t*0.04)%360}, 100%, 65%, 0.9)`;
      gctx.strokeStyle = gctx.shadowColor;
      gctx.stroke();
    }

    // latitude ellipses
    const latLines = 9;
    for (let i = -latLines; i <= latLines; i++) {
      const phi = i / latLines * Math.PI/2;
      const ry = R * Math.cos(phi);
      const y = R * Math.sin(phi);
      gctx.beginPath();
      gctx.ellipse(0, y, ry, ry * squish, globeRot, 0, Math.PI*2);
      strokeRainbow((i*20));
    }

    // longitude ellipses (rotating)
    const lonLines = 18;
    for (let j = 0; j < lonLines; j++) {
      const theta = j / lonLines * Math.PI*2 + globeRot;
      gctx.beginPath();
      gctx.ellipse(0, 0, R * 0.98, R * squish, theta, 0, Math.PI*2);
      strokeRainbow(j*12);
    }

    // nodes at intersections for sparkle
    gctx.fillStyle = 'rgba(255,255,255,0.85)';
    gctx.shadowBlur = 10 * DPR;
    gctx.shadowColor = 'rgba(255,255,255,0.8)';
    for (let i = -latLines; i <= latLines; i++) {
      const phi = i / latLines * Math.PI/2;
      const ry = R * Math.cos(phi);
      const y = R * Math.sin(phi);
      for (let j = 0; j < lonLines; j+=2) {
        const theta = j / lonLines * Math.PI*2 + globeRot;
        const x = Math.cos(theta) * ry;
        const z = Math.sin(theta) * ry;
        const x2 = x;
        const y2 = y;
        const depth = 1/(1+z/(R*0.9));
        const sx = x2 * depth;
        const sy = y2 * depth * squish;
        gctx.beginPath();
        gctx.arc(sx, sy, 1.4 * DPR * depth, 0, Math.PI*2);
        gctx.fill();
      }
    }

    gctx.restore();
  }

  // Controls
  let speedMul = 1;
  let densityMul = 1;
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') speedMul = Math.min(3, speedMul + 0.1);
    if (e.key === 'ArrowDown') speedMul = Math.max(0.2, speedMul - 0.1);
    if (e.key === 'ArrowRight') { densityMul = Math.min(2.2, densityMul + 0.1); starCount = Math.floor(starCountBase * densityMul); initStars(); }
    if (e.key === 'ArrowLeft') { densityMul = Math.max(0.5, densityMul - 0.1); starCount = Math.floor(starCountBase * densityMul); initStars(); }
  });

  let start = performance.now();
  function loop(now) {
    const t = (now - start) * speedMul;
    drawStars(t);
    drawGlobe(t);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
