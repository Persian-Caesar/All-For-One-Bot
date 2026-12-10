import { QuickDB } from "quick.db";

export default class Database {
  constructor(public db: QuickDB) {}

  has(key: string) {
    return this.db.has(key);
  }

  get<T = any>(key: string): Promise<T | null> {
    return this.db.get(key);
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
