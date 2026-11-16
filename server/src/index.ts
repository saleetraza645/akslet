import './loadEnv.js';
import { setServers } from 'node:dns';
import mongoose from 'mongoose';
import { app } from './app.js';

const mongoDnsServers = process.env.MONGODB_DNS_SERVERS?.split(',').map((server) => server.trim()).filter(Boolean);
if (mongoDnsServers?.length) setServers(mongoDnsServers);

const port = Number(process.env.PORT ?? process.env.API_PORT ?? 4000);
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`akslet API listening on http://0.0.0.0:${port}`);
});

if (process.env.MONGODB_URI) {
  let connectionUri = process.env.MONGODB_URI;
  const seedHosts = process.env.MONGODB_SEED_HOSTS?.split(',').map((host) => host.trim()).filter(Boolean);
  const replicaSet = process.env.MONGODB_REPLICA_SET;
  if (connectionUri.startsWith('mongodb+srv://') && seedHosts?.length && replicaSet) {
    const atlasUri = new URL(connectionUri);
    const options = new URLSearchParams(atlasUri.search);
    options.set('tls', 'true');
    options.set('authSource', 'admin');
    options.set('replicaSet', replicaSet);
    connectionUri = `mongodb://${atlasUri.username}:${atlasUri.password}@${seedHosts.join(',')}${atlasUri.pathname || '/akslet'}?${options.toString()}`;
  }

  mongoose.connect(connectionUri)
    .then(() => console.log('MongoDB connected.'))
    .catch((error: unknown) => console.error('MongoDB connection failed:', error));
} else {
  console.warn('MONGODB_URI is not configured; contact submissions are disabled.');
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    server.close(() => {
      void mongoose.disconnect().finally(() => process.exit(0));
    });
  });
}
