import mongoose, { Schema, type Model } from 'mongoose';

export interface IStoredImage {
  data: Buffer;
  contentType: string;
  filename?: string;
  ownerId?: string;
  createdAt: Date;
}

const ImageSchema = new Schema<IStoredImage>({
  data: { type: Buffer, required: true },
  contentType: { type: String, required: true },
  filename: { type: String, required: false },
  ownerId: { type: String, required: false },
  createdAt: { type: Date, default: Date.now },
});

const StoredImage: Model<IStoredImage> =
  mongoose.models.StoredImage || mongoose.model<IStoredImage>('StoredImage', ImageSchema);

export default StoredImage;
