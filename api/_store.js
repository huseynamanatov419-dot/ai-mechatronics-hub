// Shared helpers for the push API: Upstash Redis (connected through Vercel Storage) and VAPID keys kept in it.
import { Redis } from "@upstash/redis";
import webpush from "web-push";

export const redis = new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
});

/* VAPID keys are generated once on first use and stored in Redis, so no secret has to be pasted anywhere. */
export async function vapid() {
  let k = await redis.get("hub:vapid");
  if (!k) { k = webpush.generateVAPIDKeys(); await redis.set("hub:vapid", k, { nx: true }); k = await redis.get("hub:vapid"); }
  webpush.setVapidDetails("mailto:huseynamanatov419@gmail.com", k.publicKey, k.privateKey);
  return k;
}
export { webpush };
