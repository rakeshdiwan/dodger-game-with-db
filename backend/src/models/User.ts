import { Schema, model, type InferSchemaType } from 'mongoose';

const userSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, index: true },
    lastPlayedAt: { type: Date },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export type UserDocument = InferSchemaType<typeof userSchema> & { _id: string };

export const User = model('User', userSchema);
