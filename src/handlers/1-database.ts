import { QuickDB, JSONDriver, SqliteDriver, MySQLDriver } from "quick.db";
import clc from "cli-color";
import { BotClient } from "../types";
import config from "../config";
import post from "../utils/post";
import error from "../utils/error";

export default async function databaseHandler(client: BotClient): Promise<void> {
  try {
    const database = config.source.database;
    let driver: any;

    switch (database.type) {
      case "sql":
        driver = new SqliteDriver();
        break;
      case "mysql":
        driver = new MySQLDriver(database.mysql);
        break;
      case "json":
        driver = new JSONDriver();
        break;
      case "mongodb":
        try {
          const { MongoDriver } = require("quickmongo");
          driver = new MongoDriver(database.mongoURL);
          await driver.connect();
        } catch {
          post("MongoDriver not available, falling back to JSON", "W");
          driver = new JSONDriver();
        }
        break;
      default:
        driver = new JSONDriver();
    }

    const db = new QuickDB({ driver });
    await db.init();
    client.db = db;
    post(`Database connected successfully (Type: ${String(database.type || "json").toUpperCase()})`, "S");
  } catch (e) {
    post(`${clc.red("Database connection failed")}`, "E");
    error(e);
  }
}
