import "dotenv/config";

import Fastify from "fastify";
import cors from "@fastify/cors";
import { MongoClient } from "mongodb";
import { Server as SocketIOServer } from "socket.io";

const host = process.env.HOST ?? "127.0.0.1";
const port = Number.parseInt(process.env.PORT ?? "3000", 10);
const clientOrigin = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";
const mongoUri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017";
const databaseName = process.env.MONGODB_DATABASE ?? "peone_dispute";

if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error("PORT must be a valid TCP port.");
}

const app = Fastify({
  logger: { level: process.env.NODE_ENV === "production" ? "info" : "debug" },
});

const mongo = new MongoClient(mongoUri, {
  serverSelectionTimeoutMS: 5_000,
  connectTimeoutMS: 5_000,
});

let databaseReady = false;

await app.register(cors, { origin: clientOrigin, credentials: true });

app.get("/health", async (_request, reply) => {
  return reply.code(databaseReady ? 200 : 503).send({
    status: databaseReady ? "ok" : "degraded",
    service: "peone-dispute-server",
    database: databaseReady ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/meta", async () => ({
  name: "Peone Dispute",
  version: "0.1.0",
  realtime: "socket.io",
}));

const io = new SocketIOServer(app.server, {
  cors: { origin: clientOrigin, credentials: true },
});

io.on("connection", (socket) => {
  app.log.info({ socketId: socket.id }, "Client connected");
  socket.emit("server:welcome", {
    message: "Welcome to Peone Dispute.",
    serverTime: new Date().toISOString(),
  });
  socket.on("disconnect", (reason) => {
    app.log.info({ socketId: socket.id, reason }, "Client disconnected");
  });
});

try {
  await mongo.connect();
  await mongo.db(databaseName).command({ ping: 1 });
  databaseReady = true;
  app.log.info({ databaseName }, "MongoDB connection established");
} catch (error) {
  databaseReady = false;
  app.log.error({ err: error }, "MongoDB unavailable; starting in degraded mode");
}

const shutdown = async (signal: string) => {
  app.log.info({ signal }, "Shutting down Peone Dispute");
  io.close();
  await app.close();
  try {
    await mongo.close();
  } catch (error) {
    app.log.error({ err: error }, "Error while closing MongoDB");
  }
  process.exit(0);
};

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));

try {
  await app.listen({ host, port });
  app.log.info({ host, port }, "Peone Dispute API is listening");
} catch (error) {
  app.log.error({ err: error }, "Failed to start HTTP server");
  await mongo.close();
  process.exit(1);
}
