import mongoose from 'mongoose';
import app from './app';
import { env } from './config/env';

const bootstrap = async (): Promise<void> => {
  await mongoose.connect(env.MONGODB_URI);
  app.listen(env.PORT, () => {
    console.log(`Backend listening on port ${env.PORT}`);
  });
};

bootstrap().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
