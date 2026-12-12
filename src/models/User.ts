import { Schema, model, Document } from "mongoose";

export interface IUser extends Document {
  userId: string;
  /** Global (not per-guild) flags */
  blacklisted: boolean;
  locale?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    blacklisted: { type: Boolean, default: false },
    locale: { type: String, default: null }
  },
  { timestamps: true }
);

export const UserModel = model<IUser>("User", UserSchema);
