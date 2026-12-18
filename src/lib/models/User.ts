import mongoose, { Schema, type Model } from 'mongoose';
import type { UserLink, UserOptions } from '@/src/types/user';

export interface IUser {
  username: string;
  password: string;
  name?: string;
  links?: UserLink[];
  description?: string;
  image?: string;
  background?: string;
  options?: Partial<UserOptions>[];
}

const UserSchema = new Schema<IUser>({
  username: { type: String, required: true },
  password: { type: String, required: true },
  name: { type: String, required: false },
  links: { type: [Schema.Types.Mixed], required: false },
  description: { type: String, required: false },
  image: { type: String, required: false },
  background: { type: String, required: false },
  options: { type: [Schema.Types.Mixed], required: false },
});

UserSchema.set('toJSON', {
  transform: (_document, returnedObject) => {
    const obj = returnedObject as unknown as Record<string, unknown>;
    obj.id = obj._id;
    delete obj._id;
    delete obj.__v;
    delete obj.password;
  },
});

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
