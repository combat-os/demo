const { createClient } = require('redis');
const env = require('../config/env.config');
const logger = require('../config/logger.config');

let client = null;

const getClient = async () => {
  if (client && client.isOpen) return client;

  client = createClient({
    url: env.REDIS_URL,
    socket: {
      reconnectStrategy: (retries) => Math.min(retries * 100, 3000),
    },
  });

  client.on('error', (err) => logger.error(`Redis error: ${err.message}`));
  client.on('connect', () => logger.info('Redis connected'));
  client.on('disconnect', () => logger.warn('Redis disconnected'));

  await client.connect();
  return client;
};

const set = async (key, value, ttlSeconds = 3600) => {
  const c = await getClient();
  const serialized = JSON.stringify(value);
  if (ttlSeconds) {
    await c.set(key, serialized, { EX: ttlSeconds });
  } else {
    await c.set(key, serialized);
  }
};

const get = async (key) => {
  const c = await getClient();
  const val = await c.get(key);
  return val ? JSON.parse(val) : null;
};

const del = async (key) => {
  const c = await getClient();
  await c.del(key);
};

const exists = async (key) => {
  const c = await getClient();
  return (await c.exists(key)) > 0;
};

const disconnect = async () => {
  if (client && client.isOpen) {
    await client.quit();
    client = null;
  }
};

module.exports = { set, get, del, exists, disconnect, getClient };
