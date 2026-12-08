export type Slot = { x: number; y: number; w: number; h: number; i: number; card?: { x: number; y: number; w: number; h: number } };
export type Layout = { id: string; label: string; n: number; W: number; H: number; slots: Slot[] };
function mk(id: string, label: string, cols: number, rows: number, n: number, dup = false, card = false): Layout {
  const cw = 420, ch = 315, pad = 28, cap = 110, cellW = cw + (card ? 40 : 0), cellH = ch + (card ? 95 : 0);
  const W = cols * cellW + (cols + 1) * pad, H = rows * cellH + (rows + 1) * pad + cap, slots: Slot[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = pad + c * (cellW + pad), y = pad + r * (cellH + pad);
    slots.push({ x: x + (card ? 20 : 0), y: y + (card ? 20 : 0), w: cw, h: ch, i: dup ? r : r * cols + c, card: card ? { x, y, w: cellW, h: cellH } : undefined });
  }
  return { id, label, n, W, H, slots };
}
export const LAYOUTS: Layout[] = [
  mk("strip4", "Strip 4 foto", 1, 4, 4), mk("strip3", "Strip 3 foto", 1, 3, 3),
  mk("double4", "2 strip kembar (4 foto)", 2, 4, 4, true), mk("double3", "2 strip kembar (3 foto)", 2, 3, 3, true),
  mk("grid4", "Grid 4 persegi", 2, 2, 4), mk("polaroid", "Polaroid 4 foto", 2, 2, 4, false, true),
];
