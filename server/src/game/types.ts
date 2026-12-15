export type EntityId = number;
export type MapId = string;

export interface Vector2 {
  x: number;
  y: number;
}

export interface SpawnPoint extends Vector2 {}

export interface WorldEntity {
  id: EntityId;
  kind: string;
  position: Vector2;
  velocity: Vector2;
  direction: "north" | "north-north-east" | "north-east" | "east-north-east" | "east" | "east-south-east" | "south-east" | "south-south-east" | "south" | "south-south-west" | "south-west" | "west-south-west" | "west" | "west-north-west" | "north-west" | "north-north-west";
  ownerId?: string;
  state: number;
  createdAt: number;
}

export interface GameMap {
  id: MapId;
  name: string;
  width: number;
  height: number;
  tileSize: number;
  tiles: Uint16Array;
  spawn: SpawnPoint;
  entities: Map<EntityId, WorldEntity>;
}

export interface EntitySnapshot {
  id: EntityId;
  kind: string;
  x: number;
  y: number;
  direction: WorldEntity["direction"];
  state: number;
}

export interface MapSnapshot {
  id: MapId;
  name: string;
  width: number;
  height: number;
  tileSize: number;
  entities: EntitySnapshot[];
}

export interface WorldSnapshot {
  tick: number;
  serverTime: number;
  maps: MapSnapshot[];
}
