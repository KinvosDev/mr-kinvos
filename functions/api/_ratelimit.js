/* Mr KINVOS — limiteur simple (janvier 2027) : « max » actions par clé dans la fenêtre « windowMs ».
   Table D1 mk_rate (créée toute seule). Si la base ne répond pas, on laisse passer (jamais de blocage par erreur).
   Retourne true quand la limite est atteinte (l'action doit alors être refusée). */
let ready = false;
export async function rateHit(db, key, max, windowMs) {
  try {
    if (!ready) {
      await db.batch([
        db.prepare('CREATE TABLE IF NOT EXISTS mk_rate (k TEXT NOT NULL, ts INTEGER NOT NULL)'),
        db.prepare('CREATE INDEX IF NOT EXISTS mk_rate_k ON mk_rate (k, ts)')
      ]);
      ready = true;
    }
    const now = Date.now();
    const row = await db.prepare('SELECT COUNT(*) AS n FROM mk_rate WHERE k = ? AND ts > ?').bind(key, now - windowMs).first();
    if (row && row.n >= max) return true;
    await db.prepare('INSERT INTO mk_rate (k, ts) VALUES (?, ?)').bind(key, now).run();
    if (Math.random() < 0.02) await db.prepare('DELETE FROM mk_rate WHERE ts < ?').bind(now - 86400000).run().catch(() => {});
    return false;
  } catch (e) { return false; }
}
