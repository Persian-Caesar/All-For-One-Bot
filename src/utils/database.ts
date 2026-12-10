import { QuickDB } from "quick.db";
import config from "../config";
import post from "./post";
import error from "./error";

/**
 * Initialize and return a QuickDB instance based on config.
 * Failures are logged; returns null so startup can decide whether to continue.
 */
export default async function loadDatabase(): Promise<QuickDB | null> {
  try {
    let driver: any;
    const type = config.source.database.type;

    switch (type) {
      case "sql": {
        const { SqliteDriver } = await import("quick.db");
        driver = new SqliteDriver("./data");
        break;
      }
      case "mysql": {
        const { MySQLDriver } = await import("quick.db");
        driver = new MySQLDriver(config.source.database.mysql);
        break;
      }
      case "mongodb": {
        try {
          // optional dependency
          const { MongoDriver } = await import("quickmongo");
          driver = new MongoDriver(config.source.database.mongoURL);
          await driver.connect();
        } catch {
          post("MongoDriver unavailable – falling back to JSON", "W");
          const { JSONDriver } = await import("quick.db");
          driver = new JSONDriver();
        }
        break;
      }
      case "json":
      default: {
        const { JSONDriver } = await import("quick.db");
        driver = new JSONDriver();
        break;
      }
    }

    const db = new QuickDB({ driver });
    await db.init();
    post(`Database ready (${type.toUpperCase()})`, "S");
    return db;
  } catch (e) {
    post("Database connection failed", "E");
    error(e);
    return null;
  }
}
