import mongoose, { Schema, type Model } from 'mongoose';

export interface IStoredFile {
  data: Buffer;
  contentType: string;
  filename: string;
  ownerId?: string;
  createdAt: Date;
}

const FileSchema = new Schema<IStoredFile>({
  data: { type: Buffer, required: true },
  contentType: { type: String, required: true },
  filename: { type: String, required: true },
  ownerId: { type: String, required: false },
  createdAt: { type: Date, default: Date.now },
});

const StoredFile: Model<IStoredFile> =
  mongoose.models.StoredFile || mongoose.model<IStoredFile>('StoredFile', FileSchema);

export default StoredFile;
