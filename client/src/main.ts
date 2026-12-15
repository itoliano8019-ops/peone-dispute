import "./style.css";
import { Application, Container, Graphics } from "pixi.js";
import { io } from "socket.io-client";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
const connectionDot = document.querySelector<HTMLSpanElement>("#connection-dot");
const connectionLabel = document.querySelector<HTMLSpanElement>("#connection-label");
const serverStatus = document.querySelector<HTMLSpanElement>("#server-status");
const gameView = document.querySelector<HTMLDivElement>("#game-view");

function setConnection(connected: boolean, label: string): void {
  connectionDot?.classList.toggle("online", connected);
  connectionDot?.classList.toggle("offline", !connected);
  if (connectionLabel) connectionLabel.textContent = label;
}

async function checkServer(): Promise<void> {
  try {
    const response = await fetch(`${API_URL}/health`);
    const data = (await response.json()) as { database?: string };
    if (serverStatus) {
      serverStatus.textContent = response.ok
        ? "На связи · база данных подключена"
        : `Сервер запущен · база данных не подключена (${data.database ?? "unknown"})`;
    }
  } catch {
    if (serverStatus) serverStatus.textContent = "Сервер пока недоступен";
  }
}

async function createWorldPreview(): Promise<void> {
  if (!gameView) return;
  const app = new Application();
  await app.init({
    resizeTo: gameView,
    background: "#171512",
    antialias: false,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    autoDensity: true,
  });
  gameView.replaceChildren(app.canvas);

  const world = new Container();
  app.stage.addChild(world);
  const ground = new Graphics();
  const stones = new Graphics();
  const ruins = new Graphics();

  const draw = (): void => {
    const width = Math.max(gameView.clientWidth, 1);
    const height = Math.max(gameView.clientHeight, 1);
    ground.clear(); stones.clear(); ruins.clear();
    ground.rect(0, 0, width, height).fill("#201d18");

    const tile = 32;
    for (let y = 0; y < height; y += tile) {
      for (let x = 0; x < width; x += tile) {
        const shade = ((x / tile + y / tile) % 3) === 0 ? "#29251e" : "#242119";
        ground.rect(x + 1, y + 1, tile - 2, tile - 2).fill(shade);
      }
    }
    for (let i = 0; i < 34; i += 1) {
      const x = (i * 73 + 29) % width;
      const y = (i * 47 + 17) % height;
      stones.rect(x, y, 3 + (i % 4), 2 + (i % 3)).fill(i % 2 ? "#514536" : "#66543c");
    }

    const cx = width * .52;
    const cy = height * .55;
    ruins.poly([cx - 155,cy + 45,cx - 115,cy - 95,cx - 78,cy - 95,cx - 60,cy + 45]).fill("#39352e");
    ruins.poly([cx + 60,cy + 45,cx + 76,cy - 65,cx + 119,cy - 65,cx + 158,cy + 45]).fill("#454036");
    ruins.rect(cx - 83,cy + 17,166,56).fill("#302c25");
    ruins.rect(cx - 12,cy + 30,24,43).fill("#171512");
    for (let i = 0; i < 7; i += 1) {
      ruins.rect(cx - 145 + i * 43,cy + 48,28,8).fill("#51483a");
    }
    world.removeChildren();
    world.addChild(ground, stones, ruins);
  };

  draw();
  app.renderer.on("resize", draw);
}

const socket = io(API_URL, { reconnection: true, reconnectionDelay: 1_000 });
socket.on("connect", () => setConnection(true, "СВЯЗЬ УСТАНОВЛЕНА"));
socket.on("disconnect", () => setConnection(false, "НЕТ СВЯЗИ"));
socket.on("connect_error", () => setConnection(false, "ОЖИДАНИЕ СЕРВЕРА"));
socket.on("server:welcome", (payload: { message: string }) => console.info(payload.message));
socket.on("world:snapshot", (snapshot: { tick: number; maps: Array<{ name: string }> }) => {
  const mapName = snapshot.maps[0]?.name ?? "unknown map";
  console.info(`World snapshot #${snapshot.tick}: ${mapName}`);
});

void checkServer();
window.setInterval(() => void checkServer(), 10_000);
void createWorldPreview().catch((error: unknown) => console.error("PixiJS initialization failed:", error));


// Pixel Horse-style directional input. The server validates and simulates all movement.
const pressed = new Set<string>();
const movementKeys = new Set(["w", "a", "s", "d", "arrowup", "arrowleft", "arrowdown", "arrowright"]);

function sendMovement(): void {
  const up = pressed.has("w") || pressed.has("arrowup");
  const down = pressed.has("s") || pressed.has("arrowdown");
  const left = pressed.has("a") || pressed.has("arrowleft");
  const right = pressed.has("d") || pressed.has("arrowright");
  const x = Number(right) - Number(left);
  const y = Number(down) - Number(up);
  if (x === 0 && y === 0) {
    socket.emit("player:move", { direction: 0, gait: "stop" });
    return;
  }
  const directionByVector: Record<string, number> = {
    "0,-1": 0, "1,-1": 2, "1,0": 4, "1,1": 6,
    "0,1": 8, "-1,1": 10, "-1,0": 12, "-1,-1": 14,
  };
  socket.emit("player:move", {
    direction: directionByVector[`${x},${y}`],
    gait: pressed.has("shift") ? "trot" : "walk",
  });
}

window.addEventListener("keydown", (event: KeyboardEvent) => {
  const key = event.key.toLowerCase();
  if (!movementKeys.has(key) && key !== "shift") return;
  if (movementKeys.has(key)) event.preventDefault();
  pressed.add(key);
  sendMovement();
});

window.addEventListener("keyup", (event: KeyboardEvent) => {
  const key = event.key.toLowerCase();
  if (!movementKeys.has(key) && key !== "shift") return;
  pressed.delete(key);
  sendMovement();
});

window.addEventListener("blur", () => {
  pressed.clear();
  sendMovement();
});
