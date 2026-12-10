import { QuickDB } from "quick.db";

export default class Database {
  db: QuickDB;

  constructor(db: QuickDB) {
    this.db = db;
  }

  async has(name: string): Promise<boolean> {
    return this.db.has(name);
  }

  async get<T = any>(name: string): Promise<T | false> {
    if (await this.db.has(name)) {
      return this.db.get(name);
    }
    return false;
  }

  async set<T>(name: string, input: T) {
    return this.db.set(name, input);
  }

  async push<T>(name: string, input: T | T[]) {
    return this.db.push(name, input);
  }

  async pull<T>(name: string, input: T | T[]) {
    return this.db.pull(name, input);
  }

  async add(name: string, input: number) {
    return this.db.add(name, input);
  }

  async sub(name: string, input: number) {
    return this.db.sub(name, input);
  }

  async delete(name: string) {
    return this.db.delete(name);
  }

  async deleteAll() {
    return this.db.deleteAll();
  }

  async all() {
    return this.db.all();
  }
}
