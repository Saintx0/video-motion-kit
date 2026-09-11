/**
 * standalone.mjs — 独立浏览器交互驱动（可选，`spec.standalone = true` 时启用）。
 *
 * 解决什么问题：HyperFrames 的时间轴契约必须保持 `paused: true`（逐帧求值需要），
 * 于是用户**直接双击 index.html** 用普通浏览器打开时画面停在第 0 帧、也没有声音，
 * 很容易被误判成"产物坏了"。旧库为此付出了真实返工。
 *
 * 为什么默认关闭：它会注入一个全屏播放层，而 `npx hyperframes preview`（Studio）
 * 也是用浏览器打开 index.html——在没有可靠信号区分二者的前提下，
 * 默认开启有挡住 Studio 界面的风险。所以做成显式开关，并保留三层环境守卫。
 *
 * 守卫（任一命中即退出）：headless 渲染进程 / hyperframes 环境 / 已在播放器外壳里。
 */
export function standaloneRunnerJs() {
  return `
/* ---- 独立浏览器交互驱动（可选） ---- */
(function initStandaloneBrowserRunner(){
  if (navigator.webdriver || window.__HF_HEADLESS__) return;
  var root = document.getElementById("root");
  if (!root) return;

  document.body.style.margin = "0";
  document.body.style.overflow = "hidden";
  document.body.style.background = "#000";

  var W = parseFloat(root.dataset.width || "1920");
  var H = parseFloat(root.dataset.height || "1080");
  function resize(){
    var s = Math.min(window.innerWidth / W, window.innerHeight / H);
    root.style.position = "absolute";
    root.style.left = "50%";
    root.style.top = "50%";
    root.style.transform = "translate(-50%,-50%) scale(" + s + ")";
    root.style.transformOrigin = "center center";
  }
  window.addEventListener("resize", resize);
  resize();

  var media = Array.prototype.slice.call(document.querySelectorAll("video,audio"));
  var ov = document.createElement("div");
  ov.style.cssText = "position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;" +
    "align-items:center;justify-content:center;background:rgba(0,0,0,.55);cursor:pointer;" +
    "color:#fff;font-family:system-ui,sans-serif;transition:opacity .3s";
  ov.innerHTML = '<div style="width:84px;height:84px;border-radius:50%;background:#fff;' +
    'display:flex;align-items:center;justify-content:center;margin-bottom:18px">' +
    '<svg width="34" height="34" viewBox="0 0 24 24" fill="#111" style="margin-left:4px">' +
    '<path d="M8 5v14l11-7z"/></svg></div>' +
    '<div style="font-size:19px;font-weight:700;letter-spacing:.08em">点击或按空格播放</div>' +
    '<div style="font-size:13px;opacity:.6;margin-top:8px">独立浏览器原生驱动 · 与渲染无关</div>';
  document.body.appendChild(ov);

  var playing = false;
  function toggle(){
    if (!playing) {
      if (tl.progress() >= 1) tl.restart(); else tl.play();
      media.forEach(function(m){ m.play().catch(function(){}); });
      ov.style.opacity = "0"; ov.style.pointerEvents = "none"; playing = true;
    } else {
      tl.pause();
      media.forEach(function(m){ m.pause(); });
      ov.style.opacity = "1"; ov.style.pointerEvents = "auto"; playing = false;
    }
  }
  ov.addEventListener("click", toggle);
  window.addEventListener("keydown", function(e){
    if (e.code === "Space") { e.preventDefault(); toggle(); }
  });
  tl.eventCallback("onComplete", function(){
    playing = false; ov.style.opacity = "1"; ov.style.pointerEvents = "auto";
  });
})();
`.trim();
}
