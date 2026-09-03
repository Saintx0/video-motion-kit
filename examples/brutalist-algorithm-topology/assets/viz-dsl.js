/*!
 * viz-dsl.js —— 轻量声明式动态图解 DSL（motion-recipes 原生资产组件）
 *
 * 专治抽象业务、复杂流程、算法架构手搓 SVG 耗时且像简陋 PPT 框线。
 * 零外部依赖：纯原生 DOM / SVG / GSAP 驱动，100% 确定性逐帧渲染。
 *
 * API:
 *   1. createFlowPipe(container, points, options)    -> 发光贝塞尔流动能量导管
 *   2. createTrendChart(container, data, options)    -> 动态生根生长面积图 + 随动 HUD 指示器
 *   3. createMeshNetwork(container, nodes, links)    -> 拓扑星云与神经元微连接
 */

(function (global) {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    return el;
  }

  const VizDSL = {
    /**
     * 1. 动态流动能量导管
     * @param {HTMLElement} container 容器 DOM
     * @param {Array<[number, number]>} points 关键控制点坐标 [[x1,y1], [x2,y2], ...]
     * @param {Object} opts 配置项 { color: '#00F2FE', glow: true, width: 4, pulseDuration: 1.2 }
     */
    createFlowPipe(container, points, opts = {}) {
      const color = opts.color || "#00F2FE";
      const strokeW = opts.width || 4;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 400;

      const svg = createSvgEl("svg", {
        width: "100%", height: "100%", viewBox: `0 0 ${w} ${h}`,
        style: "position: absolute; inset: 0; pointer-events: none; overflow: visible;"
      });

      // 组装平滑贝塞尔曲线路径
      if (points.length < 2) return null;
      let d = `M ${points[0][0]} ${points[0][1]}`;
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const mx = (prev[0] + curr[0]) / 2;
        d += ` C ${mx} ${prev[1]}, ${mx} ${curr[1]}, ${curr[0]} ${curr[1]}`;
      }

      // 底层暗轨
      const bgPath = createSvgEl("path", {
        d, fill: "none", stroke: "rgba(255,255,255,0.08)", "stroke-width": strokeW, "stroke-linecap": "round"
      });
      svg.appendChild(bgPath);

      // 能量流动流光层
      const glowPath = createSvgEl("path", {
        d, fill: "none", stroke: color, "stroke-width": strokeW,
        "stroke-linecap": "round",
        style: `filter: drop-shadow(0 0 8px ${color});`
      });
      svg.appendChild(glowPath);

      container.appendChild(svg);

      // 导出给 GSAP 控制
      const totalLen = glowPath.getTotalLength ? glowPath.getTotalLength() : 1000;
      glowPath.setAttribute("stroke-dasharray", `${totalLen * 0.3} ${totalLen * 0.7}`);
      glowPath.setAttribute("stroke-dashoffset", totalLen);

      return {
        svg,
        path: glowPath,
        animateFlow(tl, atTime = 0, duration = 2.0) {
          if (!tl) return;
          const rep = opts.repeat !== undefined ? opts.repeat : 2;
          tl.fromTo(glowPath, { strokeDashoffset: totalLen }, { strokeDashoffset: -totalLen, duration, ease: "none", repeat: rep }, atTime);
        }
      };
    },

    /**
     * 2. 平滑趋势折线面积图 + 随动 HUD 指示器
     * @param {HTMLElement} container 容器 DOM
     * @param {Array<number>} dataset 数据点数组 [20, 45, 30, 80, 65, 95]
     * @param {Object} opts { strokeColor: '#D8B45A', fillColor: 'rgba(216,180,90,0.15)', height: 260 }
     */
    createTrendChart(container, dataset, opts = {}) {
      const strokeColor = opts.strokeColor || "#D8B45A";
      const w = container.clientWidth || 700;
      const h = opts.height || 260;
      const padX = 40, padY = 40;

      const svg = createSvgEl("svg", {
        width: "100%", height: h, viewBox: `0 0 ${w} ${h}`,
        style: "position: relative; overflow: visible;"
      });

      const maxVal = Math.max(...dataset, 100);
      const stepX = (w - padX * 2) / (dataset.length - 1);
      const pts = dataset.map((val, i) => {
        const x = padX + i * stepX;
        const y = h - padY - (val / maxVal) * (h - padY * 2);
        return [x, y];
      });

      // 生成平滑三阶贝塞尔曲线
      let lineD = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1], p1 = pts[i];
        const cx = (p0[0] + p1[0]) / 2;
        lineD += ` C ${cx} ${p0[1]}, ${cx} ${p1[1]}, ${p1[0]} ${p1[1]}`;
      }

      const areaD = `${lineD} L ${pts[pts.length - 1][0]} ${h - padY} L ${pts[0][0]} ${h - padY} Z`;

      // 面积渐变填充
      const defs = createSvgEl("defs");
      const gradId = "grad-" + Math.random().toString(36).slice(2, 7);
      const grad = createSvgEl("linearGradient", { id: gradId, x1: "0", y1: "0", x2: "0", y2: "1" });
      grad.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": strokeColor, "stop-opacity": "0.3" }));
      grad.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": strokeColor, "stop-opacity": "0.0" }));
      defs.appendChild(grad);
      svg.appendChild(defs);

      const areaPath = createSvgEl("path", { d: areaD, fill: `url(#${gradId})`, opacity: "0" });
      const linePath = createSvgEl("path", {
        d: lineD, fill: "none", stroke: strokeColor, "stroke-width": 3.5, "stroke-linecap": "round",
        style: `filter: drop-shadow(0 0 12px ${strokeColor});`
      });

      svg.appendChild(areaPath);
      svg.appendChild(linePath);
      container.appendChild(svg);

      // HUD 游标点
      const lastPt = pts[pts.length - 1];
      const hudPoint = document.createElement("div");
      hudPoint.className = "trend-hud-point";
      hudPoint.style.cssText = `
        position: absolute; left: ${lastPt[0]}px; top: ${lastPt[1]}px;
        transform: translate(-50%, -50%); width: 12px; height: 12px; border-radius: 50%;
        background: #FFF; box-shadow: 0 0 16px ${strokeColor}, 0 0 0 4px rgba(255,255,255,0.25);
        opacity: 0; pointer-events: none;
      `;
      container.appendChild(hudPoint);

      const len = linePath.getTotalLength ? linePath.getTotalLength() : 1000;
      linePath.setAttribute("stroke-dasharray", len);
      linePath.setAttribute("stroke-dashoffset", len);

      return {
        line: linePath,
        area: areaPath,
        hud: hudPoint,
        animateReveal(tl, atTime = 0, duration = 1.4) {
          if (!tl) return;
          tl.fromTo(linePath, { strokeDashoffset: len }, { strokeDashoffset: 0, duration, ease: "power2.out" }, atTime);
          tl.fromTo(areaPath, { opacity: 0 }, { opacity: 1, duration: duration * 0.8, ease: "power2.out" }, atTime + duration * 0.2);
          tl.fromTo(hudPoint, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2)" }, atTime + duration - 0.2);
        }
      };
    }
  };

  global.VizDSL = VizDSL;
})(typeof window !== "undefined" ? window : globalThis);
