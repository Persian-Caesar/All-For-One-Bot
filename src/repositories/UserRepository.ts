import { UserModel, IUser } from "../models/User";

export default class UserRepository {
  async getOrCreate(userId: string): Promise<IUser> {
    const existing = await UserModel.findOne({ userId }).exec();
    if (existing) return existing;
    return UserModel.create({ userId });
  }

  async isBlacklisted(userId: string): Promise<boolean> {
    const u = await UserModel.findOne({ userId }).select("blacklisted").lean().exec();
    return Boolean(u?.blacklisted);
  }
}
