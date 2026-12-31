/**
 * The scenes are written on a 105-step score. This decides how the film walks through that score in real seconds:
 * change a pair here and the whole film slows down or lingers, with no jumps in speed. tools/sound.py reads the same table.
 */
import score from "./data/score.json";

export const FPS = 60;
export const SECONDS = score[score.length - 1][0];
export const FRAMES = SECONDS * FPS;

const X = score.map((p) => p[0]), Y = score.map((p) => p[1]);
const D = X.slice(1).map((x, i) => (Y[i + 1] - Y[i]) / (x - X[i]));
// monotone cubic (Fritsch and Butland): smooth and never runs backwards
const M = X.map((_, i) => (i === 0 ? D[0] : i === X.length - 1 ? D[i - 1] * 0.6 : (2 * D[i - 1] * D[i]) / (D[i - 1] + D[i])));

/** seconds to a position in the score */
export const scoreAt = (t: number) => {
  const s = Math.min(SECONDS, Math.max(0, t));
  let i = 0;
  while (i < X.length - 2 && s > X[i + 1]) i++;
  const h = X[i + 1] - X[i], u = (s - X[i]) / h;
  return (1 + 2 * u) * (1 - u) ** 2 * Y[i] + u * (1 - u) ** 2 * h * M[i] + u * u * (3 - 2 * u) * Y[i + 1] + u * u * (u - 1) * h * M[i + 1];
};
