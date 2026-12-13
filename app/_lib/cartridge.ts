// A wire is a pair of sockets, clockwise from north. The left plug feeds
// the top row. The other plug is on the right of the bottom row.
export const startBoard = [5, 10, 6, 3, 5, 9, 9, 10, 5];
export const rotate = (tile: number) => ((tile << 1) & 15) | (tile >> 3);
export const dirs = [1, 2, 4, 8] as const;
export function connected(board: readonly number[]) {
  const lit: number[] = [];
  let i = 0,
    entry = 8;
  while (i >= 0 && i < 9 && !lit.includes(i) && board[i] & entry) {
    lit.push(i);
    const exit = board[i] ^ entry;
    if (i === 8 && exit === 2) return { lit, solved: true };
    if ((exit === 8 && i % 3 === 0) || (exit === 2 && i % 3 === 2)) break;
    i += exit === 1 ? -3 : exit === 4 ? 3 : exit === 8 ? -1 : 1;
    entry = rotate(rotate(exit));
  }
  return { lit, solved: false };
}
export const map = [
  "#############",
  "#...#....#..#",
  "#.#.#.##.#.##",
  "#.#....#....>",
  "#.#.##.###..#",
  "#T..#....T#.#",
  "#############",
];
export const startRun = { x: 1, y: 1, tapes: 0 };
export type Run = typeof startRun;
export function step(run: Run, dx: number, dy: number) {
  const x = run.x + dx,
    y = run.y + dy;
  const tile = map[y]?.[x];
  if (!tile || tile === "#" || Math.abs(dx) + Math.abs(dy) !== 1) return run;
  return { x, y, tapes: run.tapes | (tile === "T" ? (x === 1 ? 1 : 2) : 0) };
}
export const tapeCount = (tapes: number) => (tapes & 1) + ((tapes >> 1) & 1);
export const endings = [
  ["回到第九格", "按下归位键，片名末尾亮起一个小红点。它往左挪了一个像素，给你留了个位置。"],
  ["出走", "你剪断了回线。它搭上末班车，第一次看见屏幕外的日落。窗玻璃上映出了两张脸。"],
  [
    "合奏",
    "两盘磁带同时转起来。一盘是你按键的声音，另一盘是猫的呼噜声。它们刚好合拍。天亮了，谁也没回到格子里。",
  ],
] as const;
