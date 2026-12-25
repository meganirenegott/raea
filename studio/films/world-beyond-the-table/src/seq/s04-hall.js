import { V } from '../lib.js'; import B from '../bible.js'; import { stub } from './stub.js';
const h = B.HAND;
export default stub('s04-hall', 46, 75.2, [{ t: 46, p: h.console.p, apex: 10 }, { t: 47, p: V(700, 4.2, 480) }, { t: 60, p: V(-88, 3.2, 470), apex: 100 }, { t: 62, p: B.stair(.3, 60).add(V(0, 97, 0)) }, { t: 68.5, p: B.stair(5.2, 100) }, { t: 75.2, p: h.den.p }], V(90, 45, 120));
