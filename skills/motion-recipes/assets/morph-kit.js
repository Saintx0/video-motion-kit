/*!
 * morph-kit v1.0.0 — PPT-Morph style shared-element transitions for HyperFrames
 * flat single-file compositions (one paused GSAP timeline, seek-safe, deterministic).
 *
 * Usage:
 *   const tl = gsap.timeline({ paused: true });
 *   const mf = MorphKit.create({ root: "#root", tl });
 *   mf.seam({ from: "#el-s1", to: "#el-s2", type: "morph" });
 *   mf.enter("#s3-num", 0.9, { y: 60 });
 *   await mf.build();
 *   window.__timelines["main"] = tl;
 */
(function (global) {
  "use strict";

  if (!global.gsap) throw new Error("[morph-kit] gsap must be loaded before morph-kit.js");

  var EPS_SCALE = 0.001;
  var SNAP_EPS = 1e-4;

  function fail(msg) { throw new Error("[morph-kit] " + msg); }
  function warn(msg, report) {
    console.warn("[morph-kit] " + msg);
    if (report) report.warnings.push(msg);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function snapP(p) {
    if (p < SNAP_EPS) return 0;
    if (p > 1 - SNAP_EPS) return 1;
    return p;
  }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function shortDeg(d) { return ((d % 360) + 540) % 360 - 180; }

  var EASE_ALIASES = {
    easeInOutCubic: function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; },
    spring: function (p) {
      if (p <= 0) return 0;
      if (p >= 1) return 1;
      return 1 - Math.pow(2, -10 * p) * Math.cos((p * 10 - 0.75) * (2 * Math.PI / 3));
    },
    easeOut: "power2.out",
    easeIn: "power2.in",
    linear: "none"
  };
  function resolveEase(name) {
    if (!name) return EASE_ALIASES.easeInOutCubic;
    return EASE_ALIASES[name] || name;
  }

  /* ---------- color: OKLab ---------- */

  function srgbToLinear(c) {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }
  function linearToSrgb(c) {
    var v = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
    return Math.round(clamp(v, 0, 1) * 255);
  }
  function parseColor(str) {
    if (!str || str === "none" || str === "transparent") return null;
    var m = str.match(/rgba?\(([^)]+)\)/i);
    if (!m) return null;
    var parts = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
    if (parts.length < 3) return null;
    return {
      r: srgbToLinear(parts[0]),
      g: srgbToLinear(parts[1]),
      b: srgbToLinear(parts[2]),
      a: parts.length > 3 ? parts[3] : 1
    };
  }
  function rgbToOklab(c) {
    var r = c.r, g = c.g, b = c.b;
    var l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    var m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    var s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
      1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
      0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_
    ];
  }
  function oklabToRgb(lab, alpha) {
    var L = lab[0], a = lab[1], b = lab[2];
    var l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    var m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    var s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    var l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
    return "rgba(" +
      linearToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) + "," +
      linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) + "," +
      linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s) + "," +
      (+alpha.toFixed(4)) + ")";
  }
  function lerpColor(c1, c2, p) {
    if (!c1 && !c2) return null;
    if (!c1) c1 = { r: 0, g: 0, b: 0, a: 0 };
    if (!c2) c2 = { r: 0, g: 0, b: 0, a: 0 };
    var lab1 = rgbToOklab(c1), lab2 = rgbToOklab(c2);
    return oklabToRgb([
      lerp(lab1[0], lab2[0], p),
      lerp(lab1[1], lab2[1], p),
      lerp(lab1[2], lab2[2], p)
    ], lerp(c1.a, c2.a, p));
  }

  /* ---------- computed-style parsers ---------- */

  function parseMatrix(transformStr) {
    if (!transformStr || transformStr === "none") return null;
    var m = transformStr.match(/^matrix\(([^)]+)\)$/);
    if (m) {
      var v = m[1].split(",").map(parseFloat);
      return { a: v[0], b: v[1], c: v[2], d: v[3], e: v[4], f: v[5] };
    }
    m = transformStr.match(/^matrix3d\(([^)]+)\)$/);
    if (m) {
      var w = m[1].split(",").map(parseFloat);
      return { a: w[0], b: w[1], c: w[4], d: w[5], e: w[12], f: w[13] };
    }
    return null;
  }

  function splitTopLevel(str, sep) {
    var out = [], depth = 0, cur = "";
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if (ch === "(") depth++;
      if (ch === ")") depth--;
      if (ch === sep && depth === 0) { out.push(cur.trim()); cur = ""; }
      else cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function parseShadow(str) {
    if (!str || str === "none") return null;
    var shadows = splitTopLevel(str, ",");
    if (shadows.length !== 1) return null;
    var s = shadows[0];
    var inset = /^inset\b/.test(s.trim());
    var colorM = s.match(/rgba?\([^)]+\)/i);
    var color = colorM ? parseColor(colorM[0]) : null;
    var body = colorM ? s.replace(colorM[0], "") : s;
    var nums = [], re = /(-?\d*\.?\d+)(px)?/g, mm;
    while ((mm = re.exec(body)) !== null) nums.push(parseFloat(mm[1]));
    while (nums.length < 4) nums.push(0);
    return { inset: inset, x: nums[0], y: nums[1], blur: nums[2], spread: nums[3], color: color };
  }

  function lerpShadow(s1, s2, p) {
    if (!s1 || !s2 || s1.inset !== s2.inset) return null;
    return {
      inset: s1.inset,
      x: lerp(s1.x, s2.x, p), y: lerp(s1.y, s2.y, p),
      blur: lerp(s1.blur, s2.blur, p), spread: lerp(s1.spread, s2.spread, p),
      color: lerpColor(s1.color, s2.color, p)
    };
  }
  function shadowToString(s) {
    if (!s || !s.color) return "";
    return (s.inset ? "inset " : "") +
      s.x.toFixed(2) + "px " + s.y.toFixed(2) + "px " +
      s.blur.toFixed(2) + "px " + s.spread.toFixed(2) + "px " + s.color;
  }

  function parseRadius(cs, el) {
    var raw = cs.borderTopLeftRadius + " " + cs.borderTopRightRadius + " " +
      cs.borderBottomRightRadius + " " + cs.borderBottomLeftRadius;
    var w = el.offsetWidth || 1, h = el.offsetHeight || 1;
    return raw.split(/\s+/).slice(0, 4).map(function (tok) {
      var v = parseFloat(tok);
      if (isNaN(v)) return 0;
      if (/%$/.test(tok)) return v / 100 * (w + h) / 2;
      return v;
    });
  }

  function parseInsetClip(str, frameW, frameH) {
    var m = str && str.match(/^inset\(([^)]*)\)/);
    if (!m) return null;
    var vals = m[1].replace(/round.*$/, "").trim().split(/\s+/);
    while (vals.length < 4) vals.push(vals[vals.length - 1] || "0");
    return vals.slice(0, 4).map(function (tok, i) {
      var v = parseFloat(tok);
      if (isNaN(v)) return 0;
      var ref = (i === 0 || i === 2) ? frameH : frameW;
      return /%$/.test(tok) ? v / 100 * ref : v;
    });
  }

  function parseObjectPosition(str) {
    var toks = (str || "").trim().split(/\s+/);
    function one(tok, def) {
      var v = parseFloat(tok);
      if (isNaN(v)) return { v: def, unit: "%" };
      return { v: v, unit: /%$/.test(tok) ? "%" : "px" };
    }
    return { x: one(toks[0], 50), y: one(toks[1], 50) };
  }

  function measureChildImg(el) {
    var img = el.querySelector("img");
    if (!img) return null;
    var cs = global.getComputedStyle(img);
    var pos = parseObjectPosition(cs.objectPosition);
    return { el: img, x: pos.x, y: pos.y };
  }

  /* ---------- measurement ---------- */

  function parseOrigin(str, lw, lh) {
    var parts = (str || "50% 50%").split(/\s+/);
    function one(tok, ref) {
      var v = parseFloat(tok);
      if (isNaN(v)) return ref / 2;
      if (/%$/.test(tok)) return v / 100 * ref;
      return v;
    }
    return { x: one(parts[0], lw), y: one(parts[1] || parts[0], lh), str: str || "50% 50%" };
  }

  function measureBox(el, rootRect, frameW, frameH) {
    var rect = el.getBoundingClientRect();
    var cs = global.getComputedStyle(el);
    var mtx = parseMatrix(cs.transform);
    var rot = 0, sx = 1, sy = 1;
    if (mtx) {
      var det = mtx.a * mtx.d - mtx.b * mtx.c;
      var sxRaw = Math.sqrt(mtx.a * mtx.a + mtx.b * mtx.b);
      rot = Math.atan2(mtx.b, mtx.a) * 180 / Math.PI;
      sx = sxRaw || EPS_SCALE;
      sy = (det / (sxRaw || 1)) || EPS_SCALE;
    }
    var lw = el.offsetWidth, lh = el.offsetHeight;
    return {
      el: el,
      cx: rect.left + rect.width / 2 - rootRect.left,
      cy: rect.top + rect.height / 2 - rootRect.top,
      lw: lw, lh: lh,
      rot: rot, sx: sx, sy: sy,
      origin: parseOrigin(cs.transformOrigin, lw, lh),
      radius: parseRadius(cs, el),
      bg: parseColor(cs.backgroundColor),
      fg: parseColor(cs.color),
      bc: parseColor(cs.borderLeftColor),
      grad: /gradient/.test(cs.backgroundImage),
      shadow: parseShadow(cs.boxShadow),
      clip: parseInsetClip(cs.clipPath, frameW, frameH),
      childImg: measureChildImg(el)
    };
  }

  function styleSig(b) {
    return JSON.stringify([
      b.bg, b.fg, b.bc,
      (b.radius || []).map(function (r) { return Math.round(r * 10) / 10; }),
      b.shadow ? [b.shadow.inset, +b.shadow.x.toFixed(1), +b.shadow.y.toFixed(1),
        +b.shadow.blur.toFixed(1), +b.shadow.spread.toFixed(1), b.shadow.color] : null,
      b.grad
    ]);
  }

  /* ---------- composer: translate -> rotate -> scale, fixed order, pivot-correct ---------- */

  function rotScaleM(deg, sx, sy) {
    var r = deg * Math.PI / 180;
    var c = Math.cos(r), s = Math.sin(r);
    return { a: c * sx, b: s * sx, c: -s * sy, d: c * sy };
  }
  function mApply(M, vx, vy) {
    return { x: M.a * vx + M.c * vy, y: M.b * vx + M.d * vy };
  }
  function mSub(M1, M0) {
    return { a: M1.a - M0.a, b: M1.b - M0.b, c: M1.c - M0.c, d: M1.d - M0.d };
  }

  function makeComposer(A, B) {
    var dcx = B.cx - A.cx, dcy = B.cy - A.cy;
    var dRot = shortDeg(B.rot - A.rot);
    var sxFrom = A.sx, syFrom = A.sy;
    var sxTo = (B.lw * B.sx) / (A.lw || 1);
    var syTo = (B.lh * B.sy) / (A.lh || 1);
    if (Math.abs(sxTo) < EPS_SCALE) sxTo = EPS_SCALE;
    if (Math.abs(syTo) < EPS_SCALE) syTo = EPS_SCALE;
    var flipX = ((A.sx < 0) !== (B.sx < 0)) && Math.abs(A.sx) > EPS_SCALE && Math.abs(B.sx) > EPS_SCALE;
    var flipY = ((A.sy < 0) !== (B.sy < 0)) && Math.abs(A.sy) > EPS_SCALE && Math.abs(B.sy) > EPS_SCALE;

    var oAx = A.origin.x - A.lw / 2;
    var oAy = A.origin.y - A.lh / 2;
    var oBx = B.origin.x - B.lw / 2;
    var oBy = B.origin.y - B.lh / 2;
    var originMismatch =
      Math.abs(oAx / (A.lw || 1) - oBx / (B.lw || 1)) > 0.01 ||
      Math.abs(oAy / (A.lh || 1) - oBy / (B.lh || 1)) > 0.01;
    var MA = rotScaleM(A.rot, A.sx, A.sy);

    var sameSig = styleSig(A) === styleSig(B);
    var doRadius = !sameSig;
    var doBg = !A.grad && !B.grad;
    var doFg = !!(A.fg && B.fg) &&
      (A.fg.r !== B.fg.r || A.fg.g !== B.fg.g || A.fg.b !== B.fg.b || A.fg.a !== B.fg.a);
    var ZERO_SHADOW = { inset: false, x: 0, y: 0, blur: 0, spread: 0, color: null };
    var shA = A.shadow || (B.shadow ? ZERO_SHADOW : null);
    var shB = B.shadow || (A.shadow ? ZERO_SHADOW : null);
    var doSh = !sameSig && !!shA && !!shB && shA.inset === shB.inset;
    var ciA = A.childImg, ciB = B.childImg;
    var doObjPos = !!(ciA && ciB) &&
      ciA.x.unit === ciB.x.unit && ciA.y.unit === ciB.y.unit;

    return {
      snap: sameSig && !doFg,
      originStr: A.origin.str,
      originMismatch: originMismatch,
      objPosChild: doObjPos ? ciA.el : null,
      apply: function (el, pRaw) {
        var p = snapP(pRaw);
        var fx = flipX && p >= 0.5 ? -1 : 1;
        var fy = flipY && p >= 0.5 ? -1 : 1;
        var sxv = lerp(sxFrom, sxTo, p);
        var syv = lerp(syFrom, syTo, p);
        var rotv = A.rot + dRot * p;
        var Mw = rotScaleM(rotv, sxv * fx, syv * fy);
        var dM = mSub(Mw, MA);
        var off = mApply(dM, oAx, oAy);
        var tx = dcx * p + off.x;
        var ty = dcy * p + off.y;
        el.style.transform =
          "translate(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px)" +
          " rotate(" + rotv.toFixed(3) + "deg)" +
          " scale(" + sxv.toFixed(5) * fx + "," + syv.toFixed(5) * fy + ")";
        if (doRadius) {
          var r = A.radius.map(function (rv, i) { return lerp(rv, B.radius[i], p); });
          el.style.borderRadius = r.map(function (v) { return v.toFixed(2) + "px"; }).join(" ");
        }
        if (doBg) {
          var bgc = lerpColor(A.bg, B.bg, p);
          if (bgc) el.style.backgroundColor = bgc;
        }
        if (doFg) el.style.color = lerpColor(A.fg, B.fg, p);
        if (doSh) {
          var ss = shadowToString(lerpShadow(shA, shB, p));
          if (ss) el.style.boxShadow = ss;
        }
        if (doObjPos) {
          var ox = lerp(ciA.x.v, ciB.x.v, p);
          var oy = lerp(ciA.y.v, ciB.y.v, p);
          ciA.el.style.objectPosition = ox.toFixed(2) + ciA.x.unit + " " + oy.toFixed(2) + ciA.y.unit;
        }
      }
    };
  }

  /* ---------- kit ---------- */

  function Kit(opts) {
    opts = opts || {};
    this.rootSel = opts.root || "#root";
    this.tl = opts.tl || null;
    this.defaults = Object.assign({
      duration: 0.6,
      ease: "easeInOutCubic",
      handoff: "auto",
      maxFlyers: 30,
      exitWindow: 0.6,
      enterSpan: 0.5,
      worldFade: true,
      worldOutSpan: 0.85,
      worldInSpan: 0.5,
      exitStagger: 0.07,
      enterStagger: 0.08
    }, opts.defaults || {});
    this.seams = [];
    this.pendingEnters = [];
    this.report = { warnings: [], seams: [] };
    this._built = false;
    this.rootEl = null;
  }

  Kit.prototype.seam = function (spec) {
    if (!spec || !spec.from || !spec.to) fail("seam() requires { from, to } selectors like '#el-s1'");
    this.seams.push(Object.assign({ type: "morph" }, spec));
    return this;
  };

  Kit.prototype.enter = function (sel, localT, vars) {
    this.pendingEnters.push({ sel: sel, localT: localT, vars: vars || {} });
    return this;
  };

  Kit.prototype.build = function (tlOverride) {
    var self = this;
    var tl = tlOverride || this.tl;
    if (!tl) fail("no timeline — pass gsap.timeline({paused:true}) via create({tl}) or build(tl)");
    if (this._built) fail("build() already ran");
    return this._preload().then(function () { return self._buildSync(tl); });
  };

  Kit.prototype._preload = function () {
    var fontReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var imgs = Array.prototype.slice.call(document.images);
    var imgReady = Promise.all(imgs.map(function (img) {
      if (img.complete) return Promise.resolve();
      var p = img.decode ? img.decode() : new Promise(function (res) {
        img.addEventListener("load", res, { once: true });
        img.addEventListener("error", res, { once: true });
      });
      return p.catch(function () { });
    }));
    return Promise.all([fontReady, imgReady]);
  };

  Kit.prototype._resolveScenes = function () {
    var root = document.querySelector(this.rootSel);
    if (!root) fail("root '" + this.rootSel + "' not found");
    this.rootEl = root;
    var scenes = Array.prototype.slice.call(root.querySelectorAll(":scope > .clip"));
    if (!scenes.length) fail("no .clip scenes found under " + this.rootSel);
    var list = scenes.map(function (el) {
      var start = parseFloat(el.getAttribute("data-start"));
      var dur = parseFloat(el.getAttribute("data-duration"));
      if (isNaN(start)) fail("scene #" + (el.id || "?") + " missing data-start");
      if (isNaN(dur)) fail("scene #" + (el.id || "?") + " missing data-duration");
      return { el: el, id: el.id || "?", start: start, dur: dur, end: start + dur };
    });
    list.sort(function (a, b) { return a.start - b.start; });
    return list;
  };

  Kit.prototype._findScene = function (scenes, sel) {
    var hit = scenes.find(function (s) { return sel === "#" + s.id; });
    if (!hit) fail("seam scene '" + sel + "' not found — selector must match a .clip element id");
    return hit;
  };

  Kit.prototype._validateSeam = function (spec, scenes, placed) {
    var from = this._findScene(scenes, spec.from);
    var to = this._findScene(scenes, spec.to);
    var cut = from.end;
    if (Math.abs(to.start - cut) > 0.031)
      warn("seam " + from.id + "->" + to.id + ": scenes not back-to-back (from.end=" + cut.toFixed(2) +
        ", to.start=" + to.start.toFixed(2) + ") — overlap window may look odd", this.report);
    var D = spec.duration != null ? spec.duration : this.defaults.duration;
    if (!(D > 0)) fail("seam " + from.id + "->" + to.id + ": duration must be > 0");
    if (D > Math.min(from.dur, to.dur))
      fail("seam " + from.id + "->" + to.id + ": transition " + D.toFixed(2) +
        "s exceeds the shorter scene (" + Math.min(from.dur, to.dur).toFixed(2) +
        "s). Shorten the transition or lengthen the scenes.");
    var w0 = cut - D / 2, w1 = cut + D / 2;
    for (var i = 0; i < placed.length; i++) {
      var pw = placed[i];
      if (w0 < pw[1] - 1e-6 && pw[0] < w1 - 1e-6)
        fail("seam " + from.id + "->" + to.id + ": window [" + w0.toFixed(2) + "," + w1.toFixed(2) +
          "] overlaps previous seam [" + pw[0].toFixed(2) + "," + pw[1].toFixed(2) +
          "]. Adjacent transitions must be serial.");
    }
    placed.push([w0, w1]);
    return { from: from, to: to, cut: cut, D: D, w0: w0, w1: w1, spec: spec };
  };

  Kit.prototype._matchPairs = function (info) {
    var fromEls = Array.prototype.slice.call(info.from.el.querySelectorAll("[data-mf]"));
    var toEls = Array.prototype.slice.call(info.to.el.querySelectorAll("[data-mf]"));
    var byIdFrom = {}, byIdTo = {};
    fromEls.forEach(function (el) {
      var id = el.getAttribute("data-mf");
      (byIdFrom[id] = byIdFrom[id] || []).push(el);
    });
    toEls.forEach(function (el) {
      var id = el.getAttribute("data-mf");
      (byIdTo[id] = byIdTo[id] || []).push(el);
    });
    Object.keys(byIdFrom).forEach(function (id) {
      if (byIdFrom[id].length > 1)
        fail('duplicate data-mf="' + id + '" in scene ' + info.from.id + ": " +
          byIdFrom[id].map(function (e) { return "#" + (e.id || "anon"); }).join(", "));
    });
    Object.keys(byIdTo).forEach(function (id) {
      if (byIdTo[id].length > 1)
        fail('duplicate data-mf="' + id + '" in scene ' + info.to.id + ": " +
          byIdTo[id].map(function (e) { return "#" + (e.id || "anon"); }).join(", "));
    });

    var pairs = [], exits = [], enters = [];
    Object.keys(byIdTo).forEach(function (id) {
      if (byIdFrom[id]) pairs.push({ id: id, fromEl: byIdFrom[id][0], toEl: byIdTo[id][0], kind: "fly" });
      else enters.push(byIdTo[id][0]);
    });
    Object.keys(byIdFrom).forEach(function (id) {
      if (!byIdTo[id]) exits.push(byIdFrom[id][0]);
    });

    pairs.forEach(function (pair) {
      var tA = pair.fromEl.tagName.toLowerCase();
      var tB = pair.toEl.tagName.toLowerCase();
      var svgA = (pair.fromEl.namespaceURI || "").indexOf("svg") >= 0;
      var svgB = (pair.toEl.namespaceURI || "").indexOf("svg") >= 0;
      if (tA !== tB || svgA !== svgB) {
        pair.kind = "degraded";
        warn('id "' + pair.id + '": type mismatch ' + tA + " -> " + tB +
          "; degraded to crossfade (no geometry flight)", this.report);
      } else if (pair.fromEl.textContent.trim() !== pair.toEl.textContent.trim()) {
        pair.textDiff = true;
      }
    }, this);

    var flies = pairs.filter(function (p) { return p.kind === "fly"; });
    for (var i = 0; i < flies.length; i++) {
      for (var j = 0; j < flies.length; j++) {
        if (i !== j &&
          (flies[i].fromEl.contains(flies[j].fromEl) || flies[i].toEl.contains(flies[j].toEl)))
          fail('nested morph pairs: "' + flies[i].id + '" contains "' + flies[j].id +
            '". Morph the container only — children follow the parent transform.');
      }
    }
    var maxFlyers = info.spec.maxFlyers != null ? info.spec.maxFlyers : this.defaults.maxFlyers;
    if (flies.length > maxFlyers) {
      var sorted = flies.slice().sort(function (a, b) {
        return (b.fromEl.offsetWidth * b.fromEl.offsetHeight) -
          (a.fromEl.offsetWidth * a.fromEl.offsetHeight);
      });
      sorted.slice(maxFlyers).forEach(function (p) { p.kind = "degraded"; });
      warn(flies.length + " fly pairs exceed maxFlyers=" + maxFlyers +
        "; smallest " + (flies.length - maxFlyers) + " downgraded to crossfade", this.report);
    }
    return { pairs: pairs, exits: exits, enters: enters };
  };

  Kit.prototype._tweenListFor = function (el) {
    try { return global.gsap.getTweensOf(el) || []; } catch (e) { return []; }
  };

  Kit.prototype._auditWindow = function (els, w0, w1, role) {
    els.forEach(function (el) {
      var tweens = this._tweenListFor(el);
      for (var i = 0; i < tweens.length; i++) {
        var t = tweens[i];
        var st = typeof t.startTime === "number" ? t.startTime : 0;
        var en = st + (t.duration() || 0);
        if (st < w1 && en > w0) {
          warn(role + " #" + (el.id || "anon") + " has an authored tween active during window [" +
            w0.toFixed(2) + "," + w1.toFixed(2) + "] (starts " + st.toFixed(2) +
            "). Measured state may drift mid-flight.", this.report);
          return;
        }
        if (st >= w1) { el.__mfSelfManaged = true; return; }
      }
    }, this);
  };

  Kit.prototype._buildSync = function (tl) {
    var self = this;
    var gsap = global.gsap;
    var scenes = this._resolveScenes();
    var rootRect = this.rootEl.getBoundingClientRect();
    var frameW = rootRect.width, frameH = rootRect.height;

    var enterEls = this.pendingEnters.map(function (e) { return document.querySelector(e.sel); });

    var placed = [];
    var infos = this.seams.map(function (spec) {
      var info = self._validateSeam(spec, scenes, placed);
      info.type = spec.type || "morph";
      info.ease = resolveEase(spec.ease || self.defaults.ease);
      info.match = self._matchPairs(info);
      return info;
    });

    infos.forEach(function (info) {
      if (info.type !== "morph") return;
      info.match.pairs.forEach(function (pair) {
        [pair.fromEl, pair.toEl].forEach(function (el) {
          var mtx = parseMatrix(global.getComputedStyle(el).transform);
          if (mtx && (Math.abs(mtx.e) > 0.5 || Math.abs(mtx.f) > 0.5))
            fail("fly element #" + (el.id || "anon") +
              " has a static translate transform. Position flyers via layout (top/left/flex/grid), not transform:translate — the flight composes its own translation.");
        });
      });
      var targets = info.match.pairs.reduce(function (acc, p) { return acc.concat([p.fromEl, p.toEl]); }, [])
        .concat(info.match.exits, info.match.enters);
      self._auditWindow(targets, info.w0, info.w1, "morph-element");
    });

    infos.forEach(function (info) {
      var f = info.from.el, t = info.to.el;
      var fStart = parseFloat(f.getAttribute("data-start"));
      var tDur = parseFloat(t.getAttribute("data-duration")) || 0;
      f.setAttribute("data-duration", String(+(info.w1 - fStart).toFixed(4)));
      t.setAttribute("data-start", String(+info.w0.toFixed(4)));
      t.setAttribute("data-duration", String(+(tDur + info.D / 2).toFixed(4)));
      if (info.type === "morph") {
        f.style.zIndex = "40";
        t.style.zIndex = "20";
      } else {
        f.style.zIndex = "";
        t.style.zIndex = "";
      }
    });

    infos.forEach(function (info) {
      switch (info.type) {
        case "morph": self._injectMorph(tl, info, rootRect, frameW, frameH, enterEls); break;
        case "fade": self._injectFade(tl, info); break;
        case "slide": self._injectSlide(tl, info); break;
        case "zoom": self._injectZoom(tl, info, rootRect); break;
        case "wipe": self._injectWipe(tl, info); break;
        default: fail("unknown seam type '" + info.type + "' (supported: morph|fade|slide|zoom|wipe)");
      }
    });

    this._resolveEnters(tl, scenes, infos, enterEls);

    this.report.seams = infos.map(function (info) {
      return {
        type: info.type, from: info.from.id, to: info.to.id,
        window: [+info.w0.toFixed(3), +info.w1.toFixed(3)],
        pairs: info.match.pairs.map(function (p) { return { id: p.id, kind: p.kind }; }),
        exits: info.match.exits.map(function (e) { return "#" + (e.id || "anon"); }),
        enters: info.match.enters.map(function (e) { return "#" + (e.id || "anon"); })
      };
    });
    if (this.report.warnings.length) {
      console.warn("[morph-kit] build finished with " + this.report.warnings.length + " warning(s)");
    }
    return this.report;
  };

  Kit.prototype._sceneKids = function (sceneEl, exclude) {
    var inner = sceneEl.querySelector(":scope > .scene") || sceneEl;
    var exSet = new Set(exclude);
    return Array.prototype.slice.call(inner.children).filter(function (k) { return !exSet.has(k); });
  };

  Kit.prototype._stageGroundGuard = function () {
    var cs = global.getComputedStyle(this.rootEl);
    var bg = parseColor(cs.backgroundColor);
    var flagged = this.rootEl.querySelector("[data-stage-bg]");
    if ((!bg || bg.a < 0.999) && !flagged)
      warn("neither #root background nor a [data-stage-bg] child is opaque — risk of white flash at seam dips. Paint an opaque stage ground.", this.report);
  };

  Kit.prototype._killFromAtEnd = function (tl, info) {
    tl.set(info.from.el, { autoAlpha: 0 }, info.w1);
    tl.set(info.to.el, { autoAlpha: 1 }, info.w1);
  };

  /* ----- morph ----- */

  Kit.prototype._injectMorph = function (tl, info, rootRect, frameW, frameH, enterEls) {
    var self = this;
    var D = info.D, w0 = info.w0, w1 = info.w1;
    var flightDur = D * 0.88;
    var hT = w0 + flightDur;
    this._stageGroundGuard();

    info.match.pairs.forEach(function (pair) {
      var A = measureBox(pair.fromEl, rootRect, frameW, frameH);
      var B = measureBox(pair.toEl, rootRect, frameW, frameH);

      if (pair.kind !== "fly") {
        tl.set(pair.toEl, { autoAlpha: 0 }, 0);
        tl.to(pair.toEl, { autoAlpha: 1, duration: D * 0.3, ease: "power1.inOut" }, w1 - D * 0.3);
        tl.set(pair.fromEl, { autoAlpha: 0 }, w0 + D * 0.08);
        return;
      }

      var comp = makeComposer(A, B);
      pair.fromEl.style.transformOrigin = comp.originStr;
      if (comp.originMismatch)
        warn('id "' + pair.id + '": transform-origin differs between scenes ("' +
          A.origin.str + '" vs "' + B.origin.str + '"); flight uses the outgoing origin', self.report);
      var proxy = { p: 0 };
      tl.to(proxy, {
        p: 1, duration: flightDur, ease: info.ease,
        onUpdate: function () { comp.apply(pair.fromEl, proxy.p); }
      }, w0);
      tl.set(proxy, { p: 1, onUpdate: function () { comp.apply(pair.fromEl, 1); } }, hT);

      var mode = info.spec.handoff || self.defaults.handoff;
      if (mode === "auto") mode = (comp.snap && !pair.textDiff) ? "snap" : "crossfade";
      if (mode === "snap" && (!comp.snap || pair.textDiff))
        warn('id "' + pair.id + '": handoff "snap" forced but styles/text differ; consider "crossfade"', self.report);
      pair.handoffMode = mode;

      tl.set(pair.toEl, { autoAlpha: 0 }, 0);
      if (mode === "snap") {
        tl.set(pair.toEl, { autoAlpha: 1 }, hT);
        tl.set(pair.fromEl, { autoAlpha: 0 }, hT);
      } else {
        var crossDur = D * 0.12;
        tl.fromTo(pair.toEl, { autoAlpha: 0 },
          { autoAlpha: 1, duration: crossDur, ease: "power1.inOut", immediateRender: false }, hT);
        tl.to(pair.fromEl, { autoAlpha: 0, duration: crossDur, ease: "power1.inOut" }, hT);
      }
      tl.set(pair.fromEl, { clearProps: "transform,borderRadius,backgroundColor,color,boxShadow" }, w1 + 0.001);
      if (comp.objPosChild) tl.set(comp.objPosChild, { clearProps: "objectPosition" }, w1 + 0.001);
    }, this);

    var exits = info.match.exits;
    if (exits.length) {
      var exitSpan = D * this.defaults.exitWindow;
      var exitItemDur = Math.min(D * 0.45, exitSpan);
      var gapX = exits.length > 1
        ? Math.min(this.defaults.exitStagger, Math.max(0, (exitSpan - exitItemDur) / (exits.length - 1)))
        : 0;
      exits.forEach(function (el, i) {
        tl.to(el, { autoAlpha: 0, duration: exitItemDur, ease: info.ease }, w0 + i * gapX);
      });
    }

    var enters = info.match.enters;
    if (enters.length) {
      var enterSpan = D * this.defaults.enterSpan;
      var enterItemDur = Math.min(D * 0.45, enterSpan);
      var gapE = enters.length > 1
        ? Math.min(this.defaults.enterStagger, Math.max(0, (enterSpan - enterItemDur) / (enters.length - 1)))
        : 0;
      enters.forEach(function (el, i) {
        tl.set(el, { autoAlpha: 0 }, 0);
        tl.to(el, { autoAlpha: 1, duration: enterItemDur, ease: info.ease }, w1 - enterSpan + i * gapE);
      });
    }

    if (this.defaults.worldFade) {
      var flyFromEls = info.match.pairs.filter(function (p) { return p.kind === "fly"; })
        .map(function (p) { return p.fromEl; });
      var landEls = info.match.pairs.map(function (p) { return p.toEl; });
      var exFrom = info.match.pairs.map(function (p) { return p.fromEl; }).concat(info.match.exits);
      var exTo = info.match.pairs.map(function (p) { return p.toEl; }).concat(info.match.enters);
      var kidsA = this._sceneKids(info.from.el, exFrom.concat(enterEls));
      var kidsB = this._sceneKids(info.to.el, exTo.concat(enterEls));

      kidsA.forEach(function (kid) {
        var carriesFlyer = flyFromEls.some(function (f) { return kid !== f && kid.contains(f); });
        if (carriesFlyer) {
          tl.to(kid, { autoAlpha: 0, duration: D * 0.12, ease: "power1.in" }, hT);
          return;
        }
        var tweens = self._tweenListFor(kid);
        var busy = tweens.some(function (t) {
          var st = typeof t.startTime === "number" ? t.startTime : 0;
          var en = st + (t.duration() || 0);
          return st < w1 && en > w0;
        });
        if (busy) {
          warn("world-child(out) #" + (kid.id || "anon") +
            " is mid-animation at the seam; skipped world-fade — its exit is yours to author", self.report);
          return;
        }
        tl.to(kid, { autoAlpha: 0, duration: D * self.defaults.worldOutSpan, ease: info.ease }, w0);
      });

      kidsB.forEach(function (kid) {
        var carriesLand = landEls.some(function (l) { return kid !== l && kid.contains(l); });
        var managed = kid.__mfSelfManaged || self._tweenListFor(kid).some(function (t) {
          var st = typeof t.startTime === "number" ? t.startTime : Infinity;
          return st >= w1;
        });
        kid.__mfSelfManaged = false;
        if (managed) {
          warn("world-child(in) #" + (kid.id || "anon") +
            " manages its own entrance — make sure it starts hidden (.rv class) or it will pop in at the seam window", self.report);
          return;
        }
        tl.set(kid, { autoAlpha: 0 }, 0);
        if (carriesLand) {
          tl.to(kid, { autoAlpha: 1, duration: D * 0.12, ease: info.ease }, Math.max(w0, hT - D * 0.06));
        } else {
          tl.to(kid, { autoAlpha: 1, duration: D * self.defaults.worldInSpan, ease: info.ease }, w0);
        }
      });
    }

    this._killFromAtEnd(tl, info);
  };

  /* ----- fade ----- */

  Kit.prototype._injectFade = function (tl, info) {
    var D = info.D, w0 = info.w0;
    this._stageGroundGuard();
    tl.set(info.to.el, { autoAlpha: 0 }, 0);
    tl.to(info.from.el, { autoAlpha: 0, duration: D * 0.55, ease: "power1.inOut" }, w0);
    tl.to(info.to.el, { autoAlpha: 1, duration: D * 0.55, ease: "power1.inOut" }, w0 + D * 0.45);
    this._killFromAtEnd(tl, info);
  };

  /* ----- slide ----- */

  Kit.prototype._injectSlide = function (tl, info) {
    var D = info.D, w0 = info.w0, w1 = info.w1;
    var dir = info.spec.direction || "left";
    var V = { left: [-102, 0], right: [102, 0], up: [0, -102], down: [0, 102] }[dir];
    if (!V) fail("slide direction must be left|right|up|down");
    tl.set(info.to.el, { xPercent: V[0], yPercent: V[1] }, 0);
    tl.to(info.from.el, { xPercent: -V[0], yPercent: -V[1], duration: D, ease: "power3.inOut" }, w0);
    tl.to(info.to.el, { xPercent: 0, yPercent: 0, duration: D, ease: "power3.inOut" }, w0);
    tl.set(info.from.el, { autoAlpha: 0, xPercent: 0, yPercent: 0 }, w1);
    tl.set(info.to.el, { autoAlpha: 1 }, w1);
  };

  /* ----- zoom ----- */

  Kit.prototype._injectZoom = function (tl, info, rootRect) {
    var D = info.D, w0 = info.w0;
    var dir = info.spec.direction || "in";
    if (dir !== "in" && dir !== "out") fail("zoom direction must be 'in' or 'out'");
    var ox = 50, oy = 50;
    if (info.spec.focus) {
      var focusEl = document.querySelector(info.spec.focus);
      if (!focusEl) fail("zoom focus selector '" + info.spec.focus + "' not found");
      var r = focusEl.getBoundingClientRect();
      ox = (r.left + r.width / 2 - rootRect.left) / rootRect.width * 100;
      oy = (r.top + r.height / 2 - rootRect.top) / rootRect.height * 100;
    }
    var origin = ox.toFixed(2) + "% " + oy.toFixed(2) + "%";
    var F = info.from.el, T = info.to.el;
    this._stageGroundGuard();
    tl.set(F, { transformOrigin: origin }, 0);
    tl.set(T, { transformOrigin: origin }, 0);
    if (dir === "in") {
      tl.set(T, { autoAlpha: 0, scale: 0.78, filter: "blur(18px)" }, 0);
      tl.to(F, { scale: 1.18, filter: "blur(18px)", duration: D * 0.55, ease: "power3.in" }, w0);
      tl.to(F, { autoAlpha: 0, duration: D * 0.45, ease: "power1.in" }, w0 + D * 0.1);
      tl.fromTo(T, { autoAlpha: 0.15, scale: 0.78, filter: "blur(18px)" },
        { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: D, ease: "expo.out", immediateRender: false }, w0);
    } else {
      tl.set(T, { autoAlpha: 0, scale: 1.25, filter: "blur(18px)" }, 0);
      tl.to(F, { scale: 0.8, filter: "blur(18px)", duration: D * 0.55, ease: "power3.in" }, w0);
      tl.to(F, { autoAlpha: 0, duration: D * 0.45, ease: "power1.in" }, w0 + D * 0.1);
      tl.fromTo(T, { autoAlpha: 0.15, scale: 1.25, filter: "blur(18px)" },
        { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: D, ease: "expo.out", immediateRender: false }, w0);
    }
    this._killFromAtEnd(tl, info);
  };

  /* ----- wipe ----- */

  Kit.prototype._injectWipe = function (tl, info) {
    var D = info.D, w0 = info.w0, w1 = info.w1;
    var dir = info.spec.direction || "left";
    var closedMap = {
      left: "inset(0% 100% 0% 0%)",
      right: "inset(0% 0% 0% 100%)",
      up: "inset(100% 0% 0% 0%)",
      down: "inset(0% 0% 100% 0%)"
    };
    var closed = closedMap[dir];
    if (!closed) fail("wipe direction must be left|right|up|down");
    tl.set(info.to.el, { clipPath: closed, autoAlpha: 1 }, 0);
    tl.to(info.to.el, { clipPath: "inset(0% 0% 0% 0%)", duration: D, ease: "power3.inOut" }, w0);
    this._killFromAtEnd(tl, info);
    tl.set(info.to.el, { clearProps: "clipPath" }, w1 + 0.001);
  };

  /* ----- enter helper ----- */

  Kit.prototype._resolveEnters = function (tl, scenes, infos, enterEls) {
    var seamEndByScene = {};
    infos.forEach(function (info) {
      seamEndByScene[info.to.id] = Math.max(seamEndByScene[info.to.id] || 0, info.w1);
    });
    this.pendingEnters.forEach(function (ent, idx) {
      var el = enterEls[idx];
      if (!el) fail("enter(): selector '" + ent.sel + "' not found");
      var sceneEl = el.closest(".clip");
      var scene = scenes.find(function (s) { return s.el === sceneEl; });
      if (!scene) fail("enter(): '" + ent.sel + "' is not inside any .clip scene");
      var abs = scene.start + ent.localT;
      var pad = seamEndByScene[scene.id];
      if (pad != null && abs < pad) abs = pad + 0.02;
      var fromVars = { autoAlpha: 0 };
      var toVars = { autoAlpha: 1, duration: ent.vars.dur || 0.5, ease: ent.vars.ease || "power4.out", immediateRender: false };
      ["x", "y", "scale"].forEach(function (k) {
        if (ent.vars[k] != null) { fromVars[k] = ent.vars[k]; toVars[k] = k === "scale" ? 1 : 0; }
      });
      tl.set(el, { autoAlpha: 0 }, 0);
      tl.fromTo(el, fromVars, toVars, abs);
    }, this);
  };

  global.MorphKit = {
    version: "1.0.0",
    create: function (opts) { return new Kit(opts); }
  };
})(window);
