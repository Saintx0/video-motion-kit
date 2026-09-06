/* canvas-kit.js —— 确定性 canvas 动效工具（ROADMAP W7 / v0.6.0）
 *
 * 与 assets/morph-kit.js、assets/beat-grid.js 同级的生产件：复制进项目 assets/ 即用。
 *
 * 确定性契约（core/contracts.md canvas 铁律）：每个 draw(t) 都是纯函数——
 * 画面 = f(t, seed)，无内部累加状态、无 Math.random/Date.now；seek/回退后逐帧像素一致。
 * 驱动方式：时间轴 onUpdate 把场内时刻 t 传进来（用法见 references/canvas-motion.md）。
 *
 * API:
 *   CanvasKit.rng(seed)                       → 稳定 PRNG 函数
 *   CanvasKit.noise2(x, y, seed)              → value noise（[0,1)，C¹ 连续）
 *   CanvasKit.particles(canvas, opts).draw(t) → 噪声漂移粒子场（氛围背景）
 *   CanvasKit.flowField(canvas, opts).draw(t) → 噪声流场线（能量/气流氛围）
 *
 * opts（particles）: seed=7, count=90, speed=.08, size=[1,2.6], color, flowScale=2.2, dpr=2
 * opts（flowField） : seed=11, lines=26, steps=46, stepLen=.012, speed=.05, color, width=1.2, dpr=2
 * 性能预算：count ≤120 / lines ≤26 @ 60fps（超出先降 dpr 再降数量，见 canvas-motion.md）。
 */
window.CanvasKit = (() => {
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hash2 = (x, y, seed) => {
    let h = (x * 374761393 + y * 668265263 + seed * 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const smooth = (t) => t * t * (3 - 2 * t);
  function noise2(x, y, seed) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const u = smooth(x - xi), v = smooth(y - yi);
    const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed);
    const c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function setup(canvas, dpr) {
    const ctx = canvas.getContext("2d");
    const fit = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(2, Math.round(r.width * dpr));
      canvas.height = Math.max(2, Math.round(r.height * dpr));
    };
    fit();
    return { ctx, fit };
  }

  function particles(canvas, opts = {}) {
    const { seed = 7, count = 90, speed = 0.08, size = [1, 2.6], color = "rgba(255,255,255,.55)", flowScale = 2.2, dpr = 2 } = opts;
    const { ctx, fit } = setup(canvas, dpr);
    const rand = rng(seed);
    const P = [];
    for (let i = 0; i < count; i++) {
      P.push({ bx: rand(), by: rand(), ph: rand() * Math.PI * 2, sz: size[0] + rand() * (size[1] - size[0]) });
    }
    function draw(t) {
      fit();
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = color;
      for (const p of P) {
        const n1 = noise2(p.bx * flowScale + t * speed * 0.7, p.by * flowScale, seed);
        const n2 = noise2(p.bx * flowScale, p.by * flowScale + t * speed * 0.7, seed + 101);
        const x = (p.bx + (n1 - 0.5) * 0.35 + Math.sin(t * speed + p.ph) * 0.012) * W;
        const y = (p.by + (n2 - 0.5) * 0.35) * H;
        const tw = 0.5 + 0.5 * Math.sin(t * speed * 2 + p.ph);
        ctx.globalAlpha = 0.25 + 0.55 * tw;
        ctx.beginPath();
        ctx.arc(x, y, p.sz * dpr * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    return { draw };
  }

  function flowField(canvas, opts = {}) {
    const { seed = 11, lines = 26, steps = 46, stepLen = 0.012, speed = 0.05, color = "rgba(120,200,255,.28)", width = 1.2, dpr = 2 } = opts;
    const { ctx, fit } = setup(canvas, dpr);
    const rand = rng(seed);
    const starts = [];
    for (let i = 0; i < lines; i++) starts.push({ x: rand(), y: rand(), o: rand() * 8 });
    function draw(t) {
      fit();
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = color;
      ctx.lineWidth = width * dpr;
      for (const s of starts) {
        ctx.beginPath();
        let x = s.x, y = s.y;
        ctx.moveTo(x * W, y * H);
        for (let k = 0; k < steps; k++) {
          const a = noise2(x * 3, y * 3 + t * speed + s.o, seed) * Math.PI * 2;
          x += Math.cos(a) * stepLen;
          y += Math.sin(a) * stepLen;
          ctx.lineTo(x * W, y * H);
        }
        ctx.stroke();
      }
    }
    return { draw };
  }

  return { rng, noise2, particles, flowField };
})();
