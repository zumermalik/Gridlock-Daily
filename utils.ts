// webroot/utils.ts

// 1. Seeded Random Number Generator (Linear Congruential Generator)
// This ensures that "Date String" -> "Same Random Layout" every time.
export class Seeder {
  private seed: number;

  constructor(seedStr: string) {
    let h = 0x811c9dc5;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    this.seed = h >>> 0;
  }

  // Returns a float between 0 and 1
  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  }
}

export type Point = { x: number; y: number };

// 2. Pathfinding Validation (BFS)
// Ensures we never generate an impossible level.
export function isSolvable(grid: number[][], size: number): boolean {
  const queue: Point[] = [{ x: 0, y: 0 }];
  const visited = new Set<string>();
  visited.add("0,0");

  const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];

  while (queue.length > 0) {
    const { x, y } = queue.shift()!;
    // If we reached the bottom-right corner
    if (x === size - 1 && y === size - 1) return true;

    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      // Check bounds and walls (1 = wall, 0 = path)
      if (nx >= 0 && nx < size && ny >= 0 && ny < size && grid[ny][nx] === 0) {
        const key = `${nx},${ny}`;
        if (!visited.has(key)) {
          visited.add(key);
          queue.push({ x: nx, y: ny });
        }
      }
    }
  }
  return false;
}

// 3. Level Generator
export function generateDailyLevel(dateStr: string, size: number = 8) {
  let attempt = 0;
  let grid: number[][] = [];
  
  // Try up to 200 times to find a solvable maze. Usually takes 1-2 tries.
  while (attempt < 200) {
    const seeder = new Seeder(dateStr + attempt);
    grid = Array(size).fill(0).map(() => Array(size).fill(0));

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // Safe zones: Start (0,0) and End (Max,Max) must be empty
        if ((x === 0 && y === 0) || (x === size - 1 && y === size - 1)) continue;
        
        // 32% chance of a wall
        if (seeder.next() < 0.32) {
          grid[y][x] = 1; 
        }
      }
    }

    if (isSolvable(grid, size)) {
      return { grid, attempt, seedId: dateStr };
    }
    attempt++;
  }
  
  // Fallback to empty grid if something goes wrong (Safety net)
  return { grid: Array(size).fill(0).map(() => Array(size).fill(0)), attempt: 0, seedId: dateStr };
}