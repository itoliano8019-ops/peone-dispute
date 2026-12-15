/**
 * Movement model ported from Pixel Horse's common/movementUtils.ts.
 * Keeps its 16-direction movement grid and walk/trot speeds (2/4 tiles per second).
 * The server remains authoritative: clients send intent, never trusted coordinates.
 */
export const WALK_SPEED = 2;
export const TROT_SPEED = 4;

const DIRECTIONS = [
  { x: 0, y: -1 }, { x: 0.5, y: -1 }, { x: 1, y: -1 }, { x: 1, y: -0.5 },
  { x: 1, y: 0 }, { x: 1, y: 0.5 }, { x: 1, y: 1 }, { x: 0.5, y: 1 },
  { x: 0, y: 1 }, { x: -0.5, y: 1 }, { x: -1, y: 1 }, { x: -1, y: 0.5 },
  { x: -1, y: 0 }, { x: -1, y: -0.5 }, { x: -1, y: -1 }, { x: -0.5, y: -1 },
] as const;

export type Gait = "stop" | "walk" | "trot";

export interface MovementIntent {
  direction: number;
  gait: Gait;
}

export function directionVector(direction: number): { x: number; y: number } {
  if (!Number.isInteger(direction) || direction < 0 || direction >= DIRECTIONS.length) {
    throw new RangeError("Direction must be an integer from 0 to 15.");
  }
  return DIRECTIONS[direction];
}

export function movementVelocity(intent: MovementIntent): { x: number; y: number } {
  if (intent.gait === "stop") return { x: 0, y: 0 };
  const vector = directionVector(intent.direction);
  const speed = intent.gait === "trot" ? TROT_SPEED : WALK_SPEED;
  // Pixel Horse applies the direction vector directly; diagonal movement is intentionally preserved.
  return { x: vector.x * speed, y: vector.y * speed };
}

export function directionName(direction: number):
  "north" | "north-north-east" | "north-east" | "east-north-east" | "east" |
  "east-south-east" | "south-east" | "south-south-east" | "south" |
  "south-south-west" | "south-west" | "west-south-west" | "west" |
  "west-north-west" | "north-west" | "north-north-west" {
  const names = [
    "north", "north-north-east", "north-east", "east-north-east", "east",
    "east-south-east", "south-east", "south-south-east", "south",
    "south-south-west", "south-west", "west-south-west", "west",
    "west-north-west", "north-west", "north-north-west",
  ] as const;
  if (!Number.isInteger(direction) || direction < 0 || direction >= names.length) {
    throw new RangeError("Direction must be an integer from 0 to 15.");
  }
  return names[direction];
}
