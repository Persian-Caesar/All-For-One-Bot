import { QuickDB } from "quick.db";

/**
 * Thin typed wrapper around QuickDB.
 * All methods are async-safe and return predictable values.
 */
export default class Database {
  constructor(public readonly db: QuickDB) {}

  has(key: string): Promise<boolean> {
    return this.db.has(key);
  }

  async get<T = unknown>(key: string): Promise<T | null> {
    const value = await this.db.get(key);
    return (value as T) ?? null;
  }

  set<T>(key: string, value: T) {
    return this.db.set(key, value);
  }

  delete(key: string) {
    return this.db.delete(key);
  }

  add(key: string, amount: number) {
    return this.db.add(key, amount);
  }

  sub(key: string, amount: number) {
    return this.db.sub(key, amount);
  }

  push<T>(key: string, value: T) {
    return this.db.push(key, value);
  }

  pull<T>(key: string, value: T) {
    return this.db.pull(key, value);
  }

  all() {
    return this.db.all();
  }
}
