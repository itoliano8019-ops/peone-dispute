import type { GameMap, MapId, SpawnPoint, WorldEntity } from "./types.js";

export interface CreateMapOptions {
  id: MapId;
  name: string;
  width: number;
  height: number;
  tileSize?: number;
  defaultTile?: number;
  spawn?: SpawnPoint;
}

export function createGameMap(options: CreateMapOptions): GameMap {
  const tileSize = options.tileSize ?? 32;

  if (!options.id.trim()) {
    throw new Error("Map id cannot be empty.");
  }
  if (!Number.isInteger(options.width) || options.width < 1) {
    throw new Error("Map width must be a positive integer.");
  }
  if (!Number.isInteger(options.height) || options.height < 1) {
    throw new Error("Map height must be a positive integer.");
  }
  if (!Number.isInteger(tileSize) || tileSize < 1) {
    throw new Error("Tile size must be a positive integer.");
  }

  const spawn = options.spawn ?? {
    x: Math.floor(options.width / 2),
    y: Math.floor(options.height / 2),
  };

  if (spawn.x < 0 || spawn.y < 0 || spawn.x >= options.width || spawn.y >= options.height) {
    throw new Error("Spawn point must be inside the map.");
  }

  const tiles = new Uint16Array(options.width * options.height);
  if (options.defaultTile) tiles.fill(options.defaultTile);

  return {
    id: options.id,
    name: options.name,
    width: options.width,
    height: options.height,
    tileSize,
    tiles,
    spawn: { ...spawn },
    entities: new Map<number, WorldEntity>(),
  };
}

export function getTile(map: GameMap, x: number, y: number): number | undefined {
  if (!Number.isInteger(x) || !Number.isInteger(y)) return undefined;
  if (x < 0 || y < 0 || x >= map.width || y >= map.height) return undefined;
  return map.tiles[y * map.width + x];
}

export function setTile(map: GameMap, x: number, y: number, tileId: number): void {
  if (!Number.isInteger(tileId) || tileId < 0 || tileId > 65_535) {
    throw new Error("Tile id must be an unsigned 16-bit integer.");
  }
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= map.width || y >= map.height) {
    throw new RangeError("Tile coordinates are outside the map.");
  }
  map.tiles[y * map.width + x] = tileId;
}
