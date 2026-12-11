import { Queue } from "bullmq";
import IORedis from "ioredis";

export const QUEUES = { inbound: "wa-inbound", outbound: "wa-outbound", campaign: "wa-campaign" };
export const connection = () => new IORedis(process.env.REDIS_URL || "redis://localhost:6379", { maxRetriesPerRequest: null });

const g = globalThis;
g.__wpq = g.__wpq || { conn: null, queues: {} };

export function getQueue(name) {
  g.__wpq.conn = g.__wpq.conn || connection();
  return (g.__wpq.queues[name] =
    g.__wpq.queues[name] ||
    new Queue(name, {
      connection: g.__wpq.conn,
      defaultJobOptions: { attempts: 3, backoff: { type: "exponential", delay: 2000 }, removeOnComplete: 1000, removeOnFail: 5000 },
    }));
}
