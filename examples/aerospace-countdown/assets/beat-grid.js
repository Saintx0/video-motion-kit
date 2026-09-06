/* beat-grid.js —— composition 内拍线 API（audio-first 工作流，v0.6.0）
 *
 * 与 assets/morph-kit.js 同级的生产件：复制进项目 assets/ 即用。
 * 一切输出由参数确定性推导（无 Date.now/Math.random），符合确定性渲染铁律。
 *
 * 用法：
 *   <script src="assets/beat-grid.js"></script>
 *   const beats = BeatGrid.times(96, 32, 0.2);        // 全部拍点（1/1 音符）
 *   const bars   = BeatGrid.bars(96, 32, 0.2);        // 小节线（强拍，接缝首选）
 *   const seam   = BeatGrid.snap(12.34, 96, 0.2);     // 把任意时刻吸附到最近拍点
 *
 * 典型场景（G1 排分镜时）：
 *   1. 先定 BGM 与 BPM → beat-grid.mjs 出拍线表贴进分镜表头；
 *   2. 每条接缝的时间轴位置写成 BeatGrid.snap(设计时刻, BPM, offset)；
 *   3. 快速节拍段（砸场）可用 BeatGrid.times 的 1/2 密度做词块瀑布对拍。
 */
window.BeatGrid = (() => {
  const r3 = (x) => +x.toFixed(3);
  const times = (bpm, dur, offset = 0, div = 1) => {
    const step = (60 / bpm) / div;
    const out = [];
    for (let t = offset; t <= dur + 1e-9; t += step) out.push(r3(t));
    return out;
  };
  const bars = (bpm, dur, offset = 0, beatsPerBar = 4) => {
    const step = (60 / bpm) * beatsPerBar;
    const out = [];
    for (let t = offset; t <= dur + 1e-9; t += step) out.push(r3(t));
    return out;
  };
  const snap = (t, bpm, offset = 0, div = 1) => {
    const step = (60 / bpm) / div;
    return r3(offset + Math.round((t - offset) / step) * step);
  };
  return { times, bars, snap };
})();
