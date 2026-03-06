import { Redis } from "@upstash/redis";

export const redis = Redis.fromEnv();

export function dropKey(id: string) {
  return `keydrop:drop:${id}`;
}
