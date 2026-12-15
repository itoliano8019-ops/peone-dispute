import { createGameMap } from "./map.js";
import type { GameMap, MapId, WorldEntity, WorldSnapshot } from "./types.js";
import { directionName, movementVelocity, type MovementIntent } from "./movement.js";

const DEFAULT_TICK_RATE = 10;
const MAX_CATCH_UP_STEPS = 5;

export class GameWorld {
  private readonly maps = new Map<MapId, GameMap>();
  private nextEntityId = 1;
  private accumulatorMs = 0;
  private tickNumber = 0;

  public addMap(map: GameMap): void {
    if (this.maps.has(map.id)) {
      throw new Error(`Map "${map.id}" already exists.`);
    }
    this.maps.set(map.id, map);
  }

  public createMap(options: Parameters<typeof createGameMap>[0]): GameMap {
    const map = createGameMap(options);
    this.addMap(map);
    return map;
  }

  public getMap(id: MapId): GameMap | undefined {
    return this.maps.get(id);
  }

  public listMaps(): GameMap[] {
    return [...this.maps.values()];
  }

  public addEntity(mapId: MapId, entity: Omit<WorldEntity, "id" | "createdAt">, now = Date.now()): WorldEntity {
    const map = this.maps.get(mapId);
    if (!map) throw new Error(`Unknown map "${mapId}".`);

    const created: WorldEntity = {
      ...entity,
      id: this.nextEntityId++,
      position: { ...entity.position },
      velocity: { ...entity.velocity },
      createdAt: now,
    };

    map.entities.set(created.id, created);
    return created;
  }

  public setMovement(entityId: number, intent: MovementIntent): boolean {
    for (const map of this.maps.values()) {
      const entity = map.entities.get(entityId);
      if (entity) {
        entity.velocity = movementVelocity(intent);
        if (intent.gait !== "stop") entity.direction = directionName(intent.direction);
        return true;
      }
    }
    return false;
  }

  public findEntity(entityId: number): WorldEntity | undefined {
    for (const map of this.maps.values()) {
      const entity = map.entities.get(entityId);
      if (entity) return entity;
    }
    return undefined;
  }

  public removeEntity(mapId: MapId, entityId: number): boolean {
    return this.maps.get(mapId)?.entities.delete(entityId) ?? false;
  }

  public update(deltaMs: number, now = Date.now(), tickRate = DEFAULT_TICK_RATE): number {
    if (!Number.isFinite(deltaMs) || deltaMs < 0) {
      throw new Error("deltaMs must be a non-negative finite number.");
    }
    if (!Number.isInteger(tickRate) || tickRate < 1 || tickRate > 60) {
      throw new Error("tickRate must be an integer between 1 and 60.");
    }

    const stepMs = 1000 / tickRate;
    this.accumulatorMs += Math.min(deltaMs, stepMs * MAX_CATCH_UP_STEPS);

    let steps = 0;
    while (this.accumulatorMs >= stepMs && steps < MAX_CATCH_UP_STEPS) {
      this.simulate(stepMs / 1000, now);
      this.accumulatorMs -= stepMs;
      this.tickNumber += 1;
      steps += 1;
    }

    return steps;
  }

  public snapshot(now = Date.now()): WorldSnapshot {
    return {
      tick: this.tickNumber,
      serverTime: now,
      maps: [...this.maps.values()].map((map) => ({
        id: map.id,
        name: map.name,
        width: map.width,
        height: map.height,
        tileSize: map.tileSize,
        entities: [...map.entities.values()].map((entity) => ({
          id: entity.id,
          kind: entity.kind,
          x: entity.position.x,
          y: entity.position.y,
          direction: entity.direction,
          state: entity.state,
        })),
      })),
    };
  }

  private simulate(deltaSeconds: number, _now: number): void {
    for (const map of this.maps.values()) {
      for (const entity of map.entities.values()) {
        entity.position.x += entity.velocity.x * deltaSeconds;
        entity.position.y += entity.velocity.y * deltaSeconds;

        entity.position.x = Math.max(0, Math.min(map.width, entity.position.x));
        entity.position.y = Math.max(0, Math.min(map.height, entity.position.y));
      }
    }
  }
}
