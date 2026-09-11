/**
 * rng.mjs — 确定性随机。整个 kit 里唯一的随机来源。
 *
 * 铁律：kit 内禁止 Math.random() / Date.now()（HyperFrames 确定性渲染要求）。
 * 所有随机都必须来自 makeRng(seed)，且 seed 可复现。
 *
 * 分形设计（重要）：用 `rng.derive(label)` 取子流，而不是在主流上多取一个数。
 * 这样给某个维度新增一次抽样，不会平移其余所有维度的结果——
 * 否则"改一处动效"会让整部片重新洗牌，无法做增量迭代。
 */

/** FNV-1a 32 位哈希：把任意字符串稳定映射成种子。 */
export function fnv1a32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** mulberry32：小、快、分布良好的 32 位 PRNG。 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 创建一个确定性随机流。
 * @param {string|number} seed
 */
export function makeRng(seed) {
  const s = typeof seed === "number" ? seed >>> 0 : fnv1a32(String(seed));
  const next = mulberry32(s);

  const api = {
    seed: s,

    /** [0,1) */
    float: () => next(),

    /** 连续区间 [a,b) */
    range: (a, b) => a + (b - a) * next(),

    /** 整数区间 [a,b] 闭区间 */
    int: (a, b) => Math.floor(a + (b - a + 1) * next()),

    /** 以概率 p 命中 */
    chance: (p) => next() < p,

    /** 等概率取一个 */
    pick: (arr) => arr[Math.floor(next() * arr.length)],

    /** 按权重取一个：weighted([['a',3],['b',1]]) */
    weighted: (pairs) => {
      const total = pairs.reduce((s, [, w]) => s + w, 0);
      let r = next() * total;
      for (const [value, w] of pairs) {
        r -= w;
        if (r <= 0) return value;
      }
      return pairs[pairs.length - 1][0];
    },

    /** 近似正态（Irwin–Hall，n=4），用于自然的幅度分布 */
    gauss: (mean = 0, sd = 1) => {
      const u = (next() + next() + next() + next() - 2) / 2;
      return mean + u * sd;
    },

    /** 从数组中不重复取 n 个 */
    sample: (arr, n) => {
      const copy = arr.slice();
      const out = [];
      while (out.length < n && copy.length) {
        out.push(copy.splice(Math.floor(next() * copy.length), 1)[0]);
      }
      return out;
    },

    /**
     * 派生独立子流。同 label 永远得到同一子流，
     * 与主流消耗了多少个数无关。
     */
    derive: (label) => makeRng(`${s}:${label}`),
  };

  return api;
}

/** 在两个值之间按 t∈[0,1] 线性插值。 */
export const lerp = (a, b, t) => a + (b - a) * t;

/** 把 x 夹到 [lo,hi]。 */
export const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

/** 保留 n 位小数（避免浮点噪声让输出不再字节一致）。 */
export const round = (x, n = 3) => {
  const f = 10 ** n;
  return Math.round(x * f) / f;
};
