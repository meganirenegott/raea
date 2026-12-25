// placeholder cat (replaced by the articulated rig)
import { THREE, group, ball } from './lib.js';
export function createCat(ctx) { const root = group(null, 150, 76, 196); ball(root, ctx.M.black, 0, 14, 0, 14, 1, 1.6); ball(root, ctx.M.black, 16, 24, 0, 9); return { root, setPose() {} }; }
