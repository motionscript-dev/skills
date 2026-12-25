const N = 1024, wrap = (v: number, n: number) => ((v % n) + n) % n;
const clamp = (v: number) => Math.min(1, Math.max(0, v)), ease = (t: number) => t * t * (3 - 2 * t);
const rand = (x: number, y: number, k: number) => {
  const h = Math.imul(Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263) ^ Math.imul(k, 1274126177), 1103515245);
  return (Math.imul(h ^ (h >>> 15), 2246822519) >>> 0) / 2 ** 32;
};
const soft = (u: number, v: number, n: number, k: number) => {
  const i = Math.floor(u * n), j = Math.floor(v * n), s = ease(u * n - i), t = ease(v * n - j);
  const at = (a: number, b: number) => rand(wrap(i + a, n), wrap(j + b, n), k);
  return (at(0, 0) * (1 - s) + at(1, 0) * s) * (1 - t) + (at(0, 1) * (1 - s) + at(1, 1) * s) * t;
};
const crack = (u: number, v: number, across: number, up: number, gap: number, k: number) => {
  const x = u * across, y = v * up, far = [9, 9];
  for (let j = Math.floor(y) - 1; j <= y + 1; j++) for (let i = Math.floor(x) - 1; i <= x + 1; i++) {
    const a = wrap(i, across), b = wrap(j, up);
    far.push(Math.hypot(i + rand(a, b, k) - x, j + rand(a, b, k + 7) - y));
  }
  far.sort((a, b) => a - b);
  return ease(clamp(1 - (far[1]! - far[0]!) / gap));
};
/** Each kind: cells across, cells up, how wide, how deep. `size`: metres to a tile. `dark`: how much darker they are. */
export function cracks(kinds: [number, number, number, number][], size: number, dark = 0.1) {
  const high = Array.from({ length: N * N }, (_, o) => {
    const u = (o % N) / N, v = Math.floor(o / N) / N;
    const a = u + 0.05 * (soft(u, v, 9, 21) - 0.5), b = v + 0.05 * (soft(u, v, 9, 23) - 0.5);
    return 1 - 0.12 * soft(u, v, 90, 40) - Math.min(1, kinds.reduce((sum, [across, up, gap, deep], k) =>
      sum + deep * crack(a, b, across, up, gap, k) * clamp((soft(u, v, 6 + 2 * k, 31 + k) - 0.3) * 2.2), 0));
  });
  const picture = (pixel: (h: number, at: (x: number, y: number) => number, o: number) => number[]) => ({ width: N, height: N, data: new Uint8Array(high.flatMap((h, o) =>
    [...pixel(h, (x, y) => high[wrap(Math.floor(o / N) + y, N) * N + wrap((o % N) + x, N)]!, o), 255])) });
  return { size, projection: "object" as const, color: picture((h, _, o) => [0, 0, 0].fill((200 + 55 * soft((o % N) / N, Math.floor(o / N) / N, 5, 50)) * (1 - dark * (1 - h)))), occlusion: picture((h) => [0, 0, 0].fill(140 + 115 * h)), normal: picture((_, at) => {
    const x = (at(-1, 0) - at(1, 0)) * 9, y = (at(0, 1) - at(0, -1)) * 9;
    return [x, y, 1].map((n) => (n / Math.hypot(x, y, 1)) * 127 + 128);
  }) };
}
