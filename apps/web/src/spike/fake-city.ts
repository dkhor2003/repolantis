import { createRandom } from "./random";

export type FakeBuilding = {
  id: number;
  name: string;
  x: number;
  z: number;
  width: number;
  height: number;
  depth: number;
  color: string;
};

const PALETTE = ["#f1e05a", "#3178c6", "#e34c26", "#563d7c", "#dea584", "#00add8", "#b07219"];
const LOT = 1.2; // distance between neighboring lots
const BLOCK = 4; // lots per block side, a wider street separates blocks
const STREET = 1.0;

// Lays out 'count' buildings on a grid of blocks, deterministically from a 'seed'
export function createFakeCity(count: number, seed: number): FakeBuilding[] {
  const random = createRandom(seed);
  const columns = Math.ceil(Math.sqrt(count));
  const span = columns * LOT + Math.floor(columns / BLOCK) * STREET;

  const buildings: FakeBuilding[] = [];
  for (let id = 0; id < count; id++) {
    const column = id % columns;
    const row = Math.floor(id / columns);
    const x = column * LOT + Math.floor(column / BLOCK) * STREET - span / 2;
    const z = row * LOT + Math.floor(row / BLOCK) * STREET - span / 2;

    // Most files are small and a few are huge, so heights follow a skewed curve.
    const height = 0.3 + random() ** 3 * 12;
    buildings.push({
      id,
      name: `file-${id}.ts`,
      x,
      z,
      width: 0.6 + random() * 0.4,
      depth: 0.6 + random() * 0.4,
      height,
      color: PALETTE[Math.floor(random() * PALETTE.length)] ?? "#888888",
    });
  }
  return buildings;
}
