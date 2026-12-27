/**
 * The horse clip as frames (the backdrop cut away), and how a single progress value, 0 to 1
 * through the section, maps onto them. Scroll, drag and the numbers all move that one value.
 */

export const FRAME_WIDTH = 1280;
export const FRAME_HEIGHT = 720;
export const FRAME_COUNT = 240;
export const frameUrl = (i: number) => `/assets/philosophy/horse/${String(i).padStart(3, '0')}.webp`;

type Keys = [number, number][];

/* The clip creeps while a statement is being read and moves quickly between them. */
const FRAME_KEYS: Keys = [[0, 0], [0.17, 40], [0.27, 64], [0.42, 92], [0.5, 116], [0.66, 136], [0.76, 176], [1, 239]];
/* 0 to 3: which of the four stops we are at, fractions while turning between two. */
const STOP_KEYS: Keys = [[0, 0], [0.17, 0], [0.27, 1], [0.42, 1], [0.5, 2], [0.66, 2], [0.76, 3], [1, 3]];

const along = (keys: Keys, p: number) => {
  let j = 1;
  while (j < keys.length - 1 && p > keys[j][0]) j++;
  const [a, from] = keys[j - 1];
  const [b, to] = keys[j];
  return from + (to - from) * Math.max(0, Math.min(1, (p - a) / (b - a)));
};

export const frameAt = (p: number) => Math.round(along(FRAME_KEYS, p));
export const stopAt = (p: number) => along(STOP_KEYS, p);
