/**
 * index.mjs — kit 的公共 API。运行时的唯一入口。
 *
 * 用法（库）：
 *   import { planFilm, buildComposition, verify, loadPacks, loadLedger } from "video-motion-kit/kit";
 */

export { makeRng, fnv1a32, round, clamp, lerp } from "./core/rng.mjs";
export { oklch, contrast, luminance, ensureContrast, ensureContrastMulti, auditPairs, hueDistance } from "./core/color.mjs";
export { GENOME_KEYS, normalizeGenome, mutateGenome, genomeDistance, describeGenome, kineticPersonality } from "./core/genome.mjs";
export { ASPECTS, TYPE_FLOORS, COMPOSITION_ID, ROOT_ID, checkContract, sid } from "./core/contract.mjs";
export { palette, tokenCss } from "./core/tokens.mjs";
export { fontFaceCss, fontRoles, typeScale } from "./core/type.mjs";
export { baseCss } from "./core/layers.mjs";
export { renderDocument, sceneClip, esc } from "./core/emit.mjs";

export { camera, CAMERA_TYPES } from "./motion/camera.mjs";
export { entrance, waterfall, maskRise, blurIn, ENTRANCE_KINDS } from "./motion/entrance.mjs";
export { countUp, emphasize, ruleDraw } from "./motion/emphasis.mjs";
export { ambient, AMBIENT_KINDS } from "./motion/ambient.mjs";
export { seam, seamOverlap, SEAM_KINDS } from "./seams/index.mjs";

export { LAYOUTS, LAYOUT_IDS, safeArea, rich, normalizeContent } from "./layouts/index.mjs";
export { FORMS, FORM_IDS, allowedLayouts, validateForm, inferForm } from "./forms/index.mjs";

export { loadPacks, scoreFamilies, FAMILIES, STYLES_DIR } from "./planner/styles.mjs";
export { loadLedger, record, recent, ledgerPath, seedEntries } from "./planner/ledger.mjs";
export { filmVector, diffDimensions, worstDistance, jaccard, overlap } from "./planner/distance.mjs";
export { planFilm, estimateDuration, RHYTHMS, CARRIERS } from "./planner/plan.mjs";

export { buildComposition } from "./build.mjs";
export { verify } from "./verify/invariants.mjs";
