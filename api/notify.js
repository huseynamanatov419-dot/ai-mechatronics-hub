import { redis, vapid, webpush } from "./_store.js";
// Sends hub notices to subscribed devices. Safe to call any number of times: it only reads the notices
// published with the site, and each notice reaches each device once. A device gets only notices posted
// after it subscribed (no flood of old news), and a notice with "to" only reaches those people.
export default async function handler(req, res) {
  try {
    await vapid();
    const site = `https://${req.headers.host}`;
    const src = await (await fetch(`${site}/js/data/notices.js`, { cache: "no-store" })).text();
    const list = new Function(src + "; return HUB_NOTICES;")().filter(n => n && n.id && n.at > Date.now() - 14 * 864e5);
    const subs = (await redis.hgetall("hub:subs")) || {};
    let ok = 0, gone = 0;
    for (const [sid, s] of Object.entries(subs)) {
      for (const n of list) {
        if (n.at < (s.at || 0) - 60000) continue;
        if (n.to && !n.to.includes(s.name)) continue;
        if (!(await redis.sadd("hub:dlv", `${n.id}:${sid}`))) continue;      // already delivered
        try { await webpush.sendNotification(s.sub, JSON.stringify({ id: n.id, title: n.title, body: n.body, link: n.link || "" })); ok++; }
        catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { await redis.hdel("hub:subs", sid); gone++; break; } }
      }
    }
    res.status(200).json({ notices: list.length, devices: Object.keys(subs).length, delivered: ok, expired: gone });
  } catch (e) { res.status(500).json({ error: String(e.message || e).slice(0, 200) }); }
}
