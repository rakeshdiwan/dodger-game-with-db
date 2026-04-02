import { Schema, model, type InferSchemaType } from 'mongoose';

const gameSessionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    score: { type: Number, required: true, min: 0 },
    duration: { type: Number, required: true, min: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export type GameSessionDocument = InferSchemaType<typeof gameSessionSchema> & { _id: string };

export const GameSession = model('GameSession', gameSessionSchema);
