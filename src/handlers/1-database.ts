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
      case "sql": {
        driver = new SqliteDriver();
        break;
      }
      case "mysql": {
        driver = new MySQLDriver(database.mysql);
        break;
      }
      case "json": {
        driver = new JSONDriver();
        break;
      }
      case "mongodb": {
        // Note: requires quickmongo package if used
        try {
          const { MongoDriver } = require("quickmongo");
          driver = new MongoDriver(database.mongoURL);
          await driver.connect();
        } catch {
          post("MongoDriver (quickmongo) not installed. Falling back to JSON.", "W");
          driver = new JSONDriver();
        }
        break;
      }
      default: {
        driver = new JSONDriver();
      }
    }

    const db = new QuickDB({ driver });
    await db.init();
    client.db = db;
    post(`Database Is Successfully Connected!! (Type: ${String(database.type || "json").toUpperCase()})`, "S");
  } catch (e) {
    post(`${clc.red(`Database Doesn't Connected!!`)}`, "E", "red", "redBright");
    error(e);
  }
}
