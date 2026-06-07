import { createClient, type RedisClientType } from "redis";

import { REDIS_URL } from "@/CONFIG";

let client: RedisClientType | null = null;

export const connectRedis = async(): Promise<RedisClientType> => {
  if (client) {
    return client;
  }

  const nextClient = createClient({ url: REDIS_URL });

  nextClient.on("error", error => {
    console.error("Redis error", error);
  });

  await nextClient.connect();
  client = nextClient;

  return nextClient;
};

export const pingRedis = async(): Promise<boolean> => {
  try {
    const redis = await connectRedis();
    const result = await redis.ping();

    return result === "PONG";
  }
  catch {
    return false;
  }
};

export const disconnectRedis = async(): Promise<void> => {
  if (!client) {
    return;
  }

  await client.quit();
  client = null;
};
