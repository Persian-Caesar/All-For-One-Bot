import { QuickDB } from "quick.db";
import config from "../config";
import error from "./error";
import post from "./post";

export default async function loadDatabase() {
  try {
    let driver: any;

    switch (config.source.database.type) {
      case "sql": {
        const { SqliteDriver } = await import("quick.db");
        driver = new SqliteDriver("./");
        break;
      }
      case "mysql": {
        const { MySQLDriver } = await import("quick.db");
        driver = new MySQLDriver(config.source.database.mysql);
        break;
      }
      case "json": {
        const { JSONDriver } = await import("quick.db");
        driver = new JSONDriver();
        break;
      }
      case "mongodb": {
        try {
          const { MongoDriver } = await import("quickmongo");
          driver = new MongoDriver(config.source.database.mongoURL);
          await driver.connect();
        } catch {
          post("MongoDriver not available – falling back to JSON", "W");
          const { JSONDriver } = await import("quick.db");
          driver = new JSONDriver();
        }
        break;
      }
      default: {
        const { JSONDriver } = await import("quick.db");
        driver = new JSONDriver();
      }
    }

    const db = new QuickDB({ driver });
    await db.init();
    post(
      `Database connected successfully (Type: ${config.source.database.type.toUpperCase()})`,
      "S"
    );
    return db;
  } catch (e: any) {
    post("Database connection failed", "E");
    error(e);
    return null;
  }
}
