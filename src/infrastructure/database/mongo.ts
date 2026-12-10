import mongoose from "mongoose";
import config from "../../config";
import post from "../../utils/post";
import error from "../../utils/error";

export type DbState = "disconnected" | "connecting" | "connected" | "error";

let state: DbState = "disconnected";
let listenersAttached = false;

export function getDbState(): DbState {
  return state;
}

export function isDbReady(): boolean {
  return state === "connected" && mongoose.connection.readyState === 1;
}

/**
 * Connect to MongoDB with sensible production defaults.
 * Safe to call once during controlled startup.
 */
export async function connectMongo(): Promise<boolean> {
  if (!config.mongoUri) {
    post("mongo_uri is not set – database features disabled", "W");
    state = "error";
    return false;
  }

  if (state === "connected" || mongoose.connection.readyState === 1) {
    state = "connected";
    return true;
  }

  state = "connecting";

  try {
    mongoose.set("strictQuery", true);

    if (!listenersAttached) {
      mongoose.connection.on("connected", () => {
        state = "connected";
        post("MongoDB connected", "S");
      });
      mongoose.connection.on("disconnected", () => {
        state = "disconnected";
        post("MongoDB disconnected", "W");
      });
      mongoose.connection.on("reconnected", () => {
        state = "connected";
        post("MongoDB reconnected", "S");
      });
      mongoose.connection.on("error", (err) => {
        state = "error";
        post("MongoDB connection error", "E");
        error(err);
      });
      listenersAttached = true;
    }

    await mongoose.connect(config.mongoUri, {
      maxPoolSize: config.nodeEnv === "production" ? 20 : 5,
      serverSelectionTimeoutMS: 10_000,
      socketTimeoutMS: 45_000,
      connectTimeoutMS: 10_000
    });

    state = "connected";
    return true;
  } catch (e) {
    state = "error";
    post("Failed to connect to MongoDB", "E");
    error(e);
    return false;
  }
}

export async function disconnectMongo(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    state = "disconnected";
    post("MongoDB disconnected cleanly", "I");
  }
}

/** Lightweight health probe */
export async function pingMongo(): Promise<boolean> {
  try {
    if (!isDbReady()) return false;
    await mongoose.connection.db?.admin().ping();
    return true;
  } catch {
    return false;
  }
}
