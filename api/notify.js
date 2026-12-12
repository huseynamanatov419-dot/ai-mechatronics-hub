import { redis, vapid, webpush } from "./_store.js";
// Sends every hub notice that has not been sent yet. Safe to call any number of times:
// it only reads the notices published with the site, and each notice goes out once.
export default async function handler(req, res) {
  try {
    await vapid();
    const site = `https://${req.headers.host}`;
    const src = await (await fetch(`${site}/js/data/notices.js`, { cache: "no-store" })).text();
    const list = new Function(src + "; return HUB_NOTICES;")();
    const sent = new Set((await redis.smembers("hub:sent")) || []);
    const fresh = list.filter(n => n && n.id && !sent.has(n.id));
    if (!fresh.length) return res.status(200).json({ sent: 0 });
    const subs = (await redis.hgetall("hub:subs")) || {};
    let ok = 0, gone = 0;
    for (const n of fresh) {
      await redis.sadd("hub:sent", n.id);
      for (const [id, s] of Object.entries(subs)) {
        if (n.to && !n.to.includes(s.name)) continue;
        try { await webpush.sendNotification(s.sub, JSON.stringify({ id: n.id, title: n.title, body: n.body, link: n.link || "" })); ok++; }
        catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { await redis.hdel("hub:subs", id); gone++; } }
      }
    }
    res.status(200).json({ notices: fresh.map(n => n.id), delivered: ok, expired: gone });
  } catch (e) { res.status(500).json({ error: String(e.message || e).slice(0, 200) }); }
}
