// The film, in order. Each sequence owns a time range of the recording and one file.
// A sequence file that fails to load is replaced by its blocking stub (so one broken file never stops the others rendering).
import { V } from '../lib.js'; import B from '../bible.js'; import { stub } from './stub.js';
const h = B.HAND;
const FALLBACK = {
  's01-decision': () => stub('s01-decision', 0, 13.58, [{ t: 0, p: h.start.p }, { t: 13.58, p: h.contact.p }], V(60, 14, 90)),
  's02-table': () => stub('s02-table', 13.58, 20, [{ t: 13.58, p: h.contact.p, apex: 60 }, { t: 20, p: h.counter.p }]),
  's03-kitchen': () => stub('s03-kitchen', 20, 46, [{ t: 20, p: h.counter.p }, { t: 33, p: V(634, 93.2, 200), apex: 5 }, { t: 33.6, p: V(668, 54.2, 200) }, { t: 43.1, p: h.spoon.p, apex: 120 }, { t: 46, p: h.console.p }]),
  's04-hall': () => stub('s04-hall', 46, 75.2, [{ t: 46, p: h.console.p, apex: 10 }, { t: 47, p: V(600, 4.2, 480) }, { t: 60, p: V(-88, 3.2, 470), apex: 100 }, { t: 62, p: B.rail(.3) }, { t: 68.5, p: B.stair(5.2, 100) }, { t: 75.2, p: h.den.p }], V(90, 45, 120)),
  's05-den': () => stub('s05-den', 75.2, 114.29, [{ t: 75.2, p: h.den.p }, { t: 90, p: V(-760, -416.8, 480) }, { t: 102, p: V(-110, -416.8, 480) }, { t: 114.29, p: h.launch.p }], V(-60, 60, 140)),
  's06-finale': () => stub('s06-finale', 114.29, 149.3, [{ t: 114.29, p: h.launch.p }, { t: 116.1, p: V(-150, 228, 480), apex: 0 }, { t: 118.77, p: V(190, 79.2, 200), apex: 60 }, { t: 147.6, p: h.end.p }, { t: 149.3, p: h.end.p }], V(-70, 40, 110)),
};
export const SEQS = [], FAILED = [];
for (const id of Object.keys(FALLBACK)) {
  try { const m = (await import(`./${id}.js`)).default; if (!m || typeof m.ball !== 'function' || typeof m.camera !== 'function') throw Error('bad module shape'); SEQS.push(m); }
  catch (e) { console.warn(`SEQUENCE ${id} FAILED TO LOAD, using stub: ${e.message}`); FAILED.push([id, e.message]); SEQS.push(FALLBACK[id]()); }
}
