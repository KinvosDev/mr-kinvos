/* Mr KINVOS — actions « g-… » de /api/chat-room : gestion des groupes (création, infos, membres, rôles, droits, invitations).
   Appelé par chat-room.js après l'authentification : renvoie une Response, ou null si l'action n'est pas une action de groupe. */
import { json } from './_shared.js';
import { checkMedia, cleanText, agoOf, previewOf, getBlock, blockMessage } from './_chatroom.js';
import {
  R, R_ALL, GROUP_MAX, ensureOfficial, loadGroup, groupCtx, groupCard, settingsOut, cleanName, cleanDescr, newToken, sysMsg,
  listMembers, pendingList, addMember, deleteGroup, memberCount, groupRoom, roomOfGroup, userByUid, displayName, ensureOwnerInGroups
} from './_groups.js';
import { ensureUid } from './_chatroom.js';

const SETTING_VALUES = { s_send: ['all', 'admins'], s_media: ['all', 'admins'], s_poll: ['all', 'admins'], s_add: ['all', 'admins'] };
const nameOf = (isOwner, user) => isOwner ? 'L’administrateur' : displayName(user);
const MAX_MINUTES = 525600;   // 1 an
const cleanMinutes = v => Math.max(0, Math.min(MAX_MINUTES, Math.round(Number(v) || 0)));   // 0 = sans limite
function untilText(until) {
  const d = new Date(until + 3600000), p = n => String(n).padStart(2, '0');   // heure du Bénin (UTC+1)
  return p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1) + ' à ' + p(d.getUTCHours()) + 'h' + p(d.getUTCMinutes());
}

export async function handleGroupAction(a) {
  const { db, body, phone, user, isOwner, ownerPhone, myUid, vis } = a;
  const action = String(body.action || '');
  if (!/^g-/.test(action)) return null;
  const fail = (error, status = 400, extra) => json({ ok: false, error, ...(extra || {}) }, status);

  /* ----- Créer un groupe : le propriétaire seulement ----- */
  if (action === 'g-create') {
    if (!isOwner) return fail('Seul l’administrateur peut créer un groupe.', 403);
    const name = cleanName(body.name);
    if (!name) return fail('Donne un nom au groupe.');
    const vs = body.vis === 'private' ? 'private' : 'public';
    let photo = '';
    if (body.photo) { photo = String(body.photo); if (!(await checkMedia(db, photo, phone, 'image'))) return fail('Photo introuvable. Réessaie.'); }
    const now = Date.now();
    const r = await db.prepare('INSERT INTO mk_groups (name, descr, photo, vis, approval, created, creator) VALUES (?,?,?,?,?,?,?)')
      .bind(name, cleanDescr(body.descr), photo, vs, body.approval ? 1 : 0, now, phone).run();
    const gid = r.meta && r.meta.last_row_id;
    await db.prepare("INSERT INTO mk_gmembers (gid, phone, st, role, rights, ts) VALUES (?,?, 'in','admin',?,?)").bind(gid, phone, R_ALL, now).run();
    await ensureOwnerInGroups(db, phone);   // l'administrateur est dans tous les groupes
    const g = await loadGroup(db, gid);
    await sysMsg(db, g, 'Groupe « ' + g.name + ' » créé par l’administrateur.');
    return json({ ok: true, group: groupCard(g, 1) });
  }

  /* ----- Chercher un groupe public (ou aperçu d'un groupe par lien d'invitation) ----- */
  if (action === 'g-search') {
    const q = String(body.q || '').trim().toLowerCase().replace(/[%_\\]/g, ' ').slice(0, 60);
    const like = '%' + q + '%';
    const rows = (await db.prepare("SELECT * FROM mk_groups WHERE official = 0 AND vis = 'public' AND lower(name) LIKE ? ORDER BY created DESC LIMIT 30").bind(like).all()).results || [];
    const mine = new Map(((await db.prepare('SELECT gid, st FROM mk_gmembers WHERE phone = ?').bind(phone).all()).results || []).map(r => [r.gid, r.st]));
    const results = [];
    for (const g of rows) results.push({ ...groupCard(g, await memberCount(db, g)), state: mine.get(g.id) || '' });
    return json({ ok: true, results });
  }
  if (action === 'g-preview') {
    const token = String(body.token || '').replace(/[^0-9a-f]/g, '').slice(0, 40);
    if (token.length < 16) return fail('Lien d’invitation invalide.', 404);
    const g = await db.prepare('SELECT * FROM mk_groups WHERE invite = ? AND official = 0').bind(token).first();
    if (!g) return fail('Ce lien d’invitation n’est plus valide.', 404);
    const c = await groupCtx(db, g, phone, isOwner);
    return json({ ok: true, group: groupCard(g, await memberCount(db, g)), state: c.joined ? 'in' : (c.left ? 'left' : (c.pending ? 'pending' : '')), approval: !!g.approval });
  }

  /* ----- Rejoindre : groupe public (par identifiant) ou n'importe quel groupe avec son lien ----- */
  if (action === 'g-join') {
    let g = null;
    const token = String(body.token || '').replace(/[^0-9a-f]/g, '').slice(0, 40);
    if (token) g = await db.prepare('SELECT * FROM mk_groups WHERE invite = ? AND official = 0').bind(token).first();
    else { g = await loadGroup(db, body.gid); if (g && (g.official || g.vis !== 'public')) g = null; }
    if (!g) return fail('Groupe introuvable ou lien invalide.', 404);
    const c = await groupCtx(db, g, phone, isOwner);
    if (c.joined) return json({ ok: true, state: 'in', room: roomOfGroup(g) });
    if (c.pending) return json({ ok: true, state: 'pending' });
    if (c.left && !isOwner) return fail('Tu as quitté ce groupe. Un administrateur doit t’y ajouter de nouveau.', 403);
    if (g.approval && !isOwner) {
      await addMember(db, g, phone, 'pending');
      return json({ ok: true, state: 'pending' });
    }
    const res = await addMember(db, g, phone, 'in');
    if (res === 'full') return fail('Ce groupe est complet (' + GROUP_MAX + ' membres).', 409);
    await sysMsg(db, g, nameOf(isOwner, user) + ' a rejoint le groupe.');
    return json({ ok: true, state: 'in', room: roomOfGroup(g) });
  }

  /* À partir d'ici : un groupe précis (gid) */
  const g = body.gid === 'official' ? await ensureOfficial(db) : await loadGroup(db, body.gid);
  if (!g) return fail('Ce groupe n’existe plus.', 404);
  const c = await groupCtx(db, g, phone, isOwner);
  const room = roomOfGroup(g);

  if (action === 'g-info') {
    if (!c.access && !(g.vis === 'public')) return fail('Groupe privé.', 403);
    const out = { ok: true, group: groupCard(g, await memberCount(db, g)), settings: settingsOut(g), me: { joined: c.joined, admin: c.admin, owner: c.owner, rights: c.rights, can: c.can, state: c.joined ? 'in' : (c.left ? 'left' : (c.pending ? 'pending' : '')) } };
    if (c.access) {
      const cnt = async (kinds) => { const r = await db.prepare('SELECT COUNT(*) AS n FROM mk_msgs WHERE room = ? AND deleted = 0 AND kind IN (' + kinds.map(() => '?').join(',') + ')').bind(room, ...kinds).first(); return r ? r.n : 0; };
      out.counts = { images: await cnt(['image']), files: await cnt(['file']) };
      if (c.can.link) out.invite = g.invite || '';
      if (c.can.approve) out.pendingCount = ((await db.prepare("SELECT COUNT(*) AS n FROM mk_gmembers WHERE gid = ? AND st = 'pending'").bind(g.id).first()) || {}).n || 0;
    }
    return json(out);
  }

  /* Tout ce qui suit demande d'être dans le groupe (ou propriétaire) */
  if (!c.access) return fail(c.blocked ? blockMessage(c.blockedUntil) : 'Tu n’es pas dans ce groupe.', 403);

  /* ----- Suspendre / rétablir un groupe (administrateur seulement) : lecture seule pour les membres, durée au choix ----- */
  if (action === 'g-suspend') {
    if (!isOwner) return fail('Seul l’administrateur peut suspendre un groupe.', 403);
    if (body.on) {
      const mins = cleanMinutes(body.minutes), now = Date.now(), until = mins > 0 ? now + mins * 60000 : 0;
      await db.prepare('UPDATE mk_groups SET susp_ts = ?, susp_until = ? WHERE id = ?').bind(now, until, g.id).run();
      await sysMsg(db, g, until ? 'Groupe suspendu par l’administrateur jusqu’au ' + untilText(until) + ' : lecture seule.' : 'Groupe suspendu par l’administrateur : lecture seule.');
    } else {
      await db.prepare('UPDATE mk_groups SET susp_ts = 0, susp_until = 0 WHERE id = ?').bind(g.id).run();
      await sysMsg(db, g, 'Le groupe n’est plus suspendu : tout le monde peut écrire.');
    }
    const g2 = await loadGroup(db, g.id);
    return json({ ok: true, group: groupCard(g2, await memberCount(db, g2)) });
  }

  if (action === 'g-members') {
    const members = await listMembers(db, g, phone, ownerPhone, vis, agoOf);
    const out = { ok: true, members, total: members.length, me: { admin: c.admin, owner: c.owner, can: c.can } };
    if (c.can.approve) out.pending = await pendingList(db, g);
    if (g.official && isOwner) {   // comptes retirés ou bloqués (sans limite ou pour une durée) : l'administrateur peut les rétablir
      const rm = (await db.prepare('SELECT u.prenom AS prenom, u.nom AS nom, u.mk_id AS mk_id, u.phone AS phone, x.until AS until FROM mk_mutes x JOIN users u ON u.phone = x.phone WHERE x.until = 0 OR x.until > ? ORDER BY x.ts DESC LIMIT 100').bind(Date.now()).all()).results || [];
      out.removed = [];
      for (const r of rm) out.removed.push({ name: displayName(r), id: r.mk_id || await ensureUid(db, r.phone), until: Number(r.until) || 0 });
    } else if (!g.official && c.can.remove) {
      const rm = (await db.prepare("SELECT u.prenom AS prenom, u.nom AS nom, u.mk_id AS mk_id, u.phone AS phone, gm.blk AS until FROM mk_gmembers gm JOIN users u ON u.phone = gm.phone WHERE gm.gid = ? AND gm.st = 'in' AND gm.blk > ? ORDER BY gm.ts DESC LIMIT 100").bind(g.id, Date.now()).all()).results || [];
      out.removed = [];
      for (const r of rm) out.removed.push({ name: displayName(r), id: r.mk_id || await ensureUid(db, r.phone), until: Number(r.until) || 0 });
    }
    out.suspended = c.suspended ? (c.suspUntil || -1) : 0;
    return json(out);
  }

  if (action === 'g-media') {
    const rows = (await db.prepare("SELECT id, kind, text, media, ts, name FROM mk_msgs WHERE room = ? AND deleted = 0 AND kind IN ('image','file') ORDER BY id DESC LIMIT 60").bind(room).all()).results || [];
    const texts = (await db.prepare("SELECT id, text, ts, name FROM mk_msgs WHERE room = ? AND deleted = 0 AND kind = 'text' AND text LIKE '%http%' ORDER BY id DESC LIMIT 60").bind(room).all()).results || [];
    const links = [];
    for (const t of texts) { const m = String(t.text).match(/https?:\/\/[^\s<]+/g) || []; m.forEach(u => links.push({ id: t.id, url: u.slice(0, 300), ts: t.ts, name: t.name })); }
    return json({ ok: true, images: rows.filter(r => r.kind === 'image'), files: rows.filter(r => r.kind === 'file'), links: links.slice(0, 60) });
  }

  if (action === 'g-update') {
    const set = [], vals = [], notes = [];
    const infoTouched = ['name', 'descr', 'photo', 'vis', 'approval'].some(k => body[k] !== undefined);
    if (infoTouched && !c.can.info) return fail('Seul l’administrateur peut modifier les infos du groupe.', 403);
    if (body.name !== undefined) { const n = cleanName(body.name); if (!n) return fail('Le nom ne peut pas être vide.'); if (n !== g.name) { set.push('name = ?'); vals.push(n); notes.push('L’administrateur a changé le nom du groupe en « ' + n + ' ».'); } }
    if (body.descr !== undefined) { const d = cleanDescr(body.descr); if (d !== (g.descr || '')) { set.push('descr = ?'); vals.push(d); notes.push('L’administrateur a modifié la description du groupe.'); } }
    if (body.photo !== undefined) {
      const p = String(body.photo || '');
      if (p && !(await checkMedia(db, p, phone, 'image'))) return fail('Photo introuvable. Réessaie.');
      if (p !== (g.photo || '')) { set.push('photo = ?'); vals.push(p); notes.push(p ? 'L’administrateur a changé la photo du groupe.' : 'L’administrateur a supprimé la photo du groupe.'); }
    }
    if (body.vis !== undefined && !g.official) { const v = body.vis === 'private' ? 'private' : 'public'; if (v !== g.vis) { set.push('vis = ?'); vals.push(v); } }
    if (body.approval !== undefined && !g.official) { const v = body.approval ? 1 : 0; if (v !== (g.approval ? 1 : 0)) { set.push('approval = ?'); vals.push(v); } }
    let setTouched = false;
    for (const k of Object.keys(SETTING_VALUES)) {
      if (body[k] === undefined) continue;
      if (!c.can.settings) return fail('Tu n’as pas le droit de régler les droits des membres.', 403);
      if (!SETTING_VALUES[k].includes(body[k])) return fail('Réglage invalide.');
      if (body[k] !== g[k]) { set.push(k + ' = ?'); vals.push(body[k]); setTouched = true; }
    }
    if (setTouched) notes.push(nameOf(isOwner, user) + ' a modifié les droits des membres du groupe.');
    if (set.length) await db.prepare('UPDATE mk_groups SET ' + set.join(', ') + ' WHERE id = ?').bind(...vals, g.id).run();
    for (const n of notes) await sysMsg(db, g, n);
    const g2 = await loadGroup(db, g.id);
    return json({ ok: true, group: groupCard(g2, await memberCount(db, g2)), settings: settingsOut(g2) });
  }

  if (action === 'g-add') {
    if (g.official) return fail('Tous les enseignants sont déjà dans le groupe officiel.');
    if (!c.can.add) return fail('Tu n’as pas le droit d’ajouter des membres.', 403);
    const uids = (Array.isArray(body.uids) ? body.uids : [body.uid]).map(x => String(x || '')).filter(Boolean).slice(0, 50);
    if (!uids.length) return fail('Choisis au moins un enseignant.');
    const added = [], skipped = [];
    for (const uid of uids) {
      const u = await userByUid(db, uid);
      if (!u || !u.active) { skipped.push(uid); continue; }
      const res = await addMember(db, g, u.phone, 'in');
      if (res === 'in') added.push(displayName(u)); else if (res === 'full') return json({ ok: false, error: 'Groupe complet (' + GROUP_MAX + ' membres).', added }, 409);
    }
    if (added.length) await sysMsg(db, g, nameOf(isOwner, user) + ' a ajouté ' + added.slice(0, 4).join(', ') + (added.length > 4 ? ' et ' + (added.length - 4) + ' autre' + (added.length - 4 > 1 ? 's' : '') : '') + '.');
    return json({ ok: true, added: added.length, skipped: skipped.length });
  }

  /* Groupe officiel : tout compte actif y est inscrit d'office, donc « retirer » = suspendre l'accès sans limite (même mécanisme que la suspension du tableau de bord). */
  if (action === 'g-remove' && g.official) {
    if (!isOwner) return fail('Seul l’administrateur peut retirer quelqu’un du groupe officiel.', 403);
    const u = await userByUid(db, body.uid);
    if (!u) return fail('Enseignant introuvable.', 404);
    if (u.phone === ownerPhone) return fail('On ne peut pas retirer l’administrateur.', 403);
    const mins = cleanMinutes(body.minutes), nowR = Date.now(), untilR = mins > 0 ? nowR + mins * 60000 : 0;   // minutes absentes ou 0 : sans limite
    await db.prepare('INSERT INTO mk_mutes (phone, ts, until) VALUES (?,?,?) ON CONFLICT(phone) DO UPDATE SET ts = excluded.ts, until = excluded.until').bind(u.phone, nowR, untilR).run();
    await sysMsg(db, g, untilR ? 'L’administrateur a bloqué ' + displayName(u) + ' dans le groupe jusqu’au ' + untilText(untilR) + '.' : 'L’administrateur a retiré ' + displayName(u) + ' du groupe.');
    return json({ ok: true, until: untilR });
  }
  if (action === 'g-restore') {
    const u = await userByUid(db, body.uid);
    if (!u) return fail('Enseignant introuvable.', 404);
    if (g.official) {
      if (!isOwner) return fail('Réservé à l’administrateur.', 403);
      await db.prepare('DELETE FROM mk_mutes WHERE phone = ?').bind(u.phone).run();
    } else {
      if (!c.can.remove) return fail('Tu n’as pas le droit de rétablir des membres.', 403);
      await db.prepare('UPDATE mk_gmembers SET blk = 0 WHERE gid = ? AND phone = ?').bind(g.id, u.phone).run();
    }
    return json({ ok: true });
  }
  if (action === 'g-remove') {
    if (!c.can.remove) return fail('Tu n’as pas le droit de retirer des membres.', 403);
    const u = await userByUid(db, body.uid);
    if (!u) return fail('Enseignant introuvable.', 404);
    if (u.phone === ownerPhone) return fail('On ne peut pas retirer l’administrateur.', 403);
    const t = await db.prepare("SELECT role FROM mk_gmembers WHERE gid = ? AND phone = ? AND st = 'in'").bind(g.id, u.phone).first();
    if (!t) return fail('Cet enseignant n’est pas dans le groupe.', 404);
    if (t.role === 'admin' && !isOwner) return fail('Seul l’administrateur peut retirer un admin du groupe.', 403);
    const minsB = cleanMinutes(body.minutes);
    if (minsB > 0) {   // blocage temporaire : le membre reste dans le groupe mais n'y a plus accès jusqu'à la date indiquée
      const untilB = Date.now() + minsB * 60000;
      await db.prepare('UPDATE mk_gmembers SET blk = ? WHERE gid = ? AND phone = ?').bind(untilB, g.id, u.phone).run();
      await sysMsg(db, g, nameOf(isOwner, user) + ' a bloqué ' + displayName(u) + ' dans le groupe jusqu’au ' + untilText(untilB) + '.');
      return json({ ok: true, until: untilB });
    }
    await db.prepare("UPDATE mk_gmembers SET st = 'left', role = 'member', rights = 0, blk = 0 WHERE gid = ? AND phone = ?").bind(g.id, u.phone).run();
    await sysMsg(db, g, nameOf(isOwner, user) + ' a retiré ' + displayName(u) + ' du groupe.');
    return json({ ok: true });
  }

  if (action === 'g-role') {
    if (!isOwner) return fail('Seul l’administrateur nomme les admins du groupe.', 403);
    const u = await userByUid(db, body.uid);
    if (!u || u.phone === ownerPhone) return fail('Enseignant introuvable.', 404);
    const inGroup = g.official
      ? await db.prepare('SELECT 1 AS x FROM mk_members WHERE phone = ?').bind(u.phone).first()
      : await db.prepare("SELECT 1 AS x FROM mk_gmembers WHERE gid = ? AND phone = ? AND st = 'in'").bind(g.id, u.phone).first();
    if (!inGroup) return fail('Cet enseignant n’est pas dans le groupe.', 404);
    const wantAdmin = body.role === 'admin';
    const rights = wantAdmin ? (Math.trunc(Number(body.rights)) & R_ALL) : 0;
    const before = await db.prepare('SELECT role FROM mk_gmembers WHERE gid = ? AND phone = ?').bind(g.id, u.phone).first();
    await db.prepare("INSERT INTO mk_gmembers (gid, phone, st, role, rights, ts) VALUES (?,?, 'in', ?, ?, ?) ON CONFLICT(gid, phone) DO UPDATE SET role = excluded.role, rights = excluded.rights")
      .bind(g.id, u.phone, wantAdmin ? 'admin' : 'member', rights, Date.now()).run();
    const wasAdmin = !!before && before.role === 'admin';
    if (wantAdmin && !wasAdmin) await sysMsg(db, g, displayName(u) + ' est maintenant admin du groupe.');
    else if (!wantAdmin && wasAdmin) await sysMsg(db, g, displayName(u) + ' n’est plus admin du groupe.');
    return json({ ok: true, role: wantAdmin ? 'admin' : 'member', rights });
  }

  if (action === 'g-approve') {
    if (!c.can.approve) return fail('Tu n’as pas le droit de valider les demandes.', 403);
    const u = await userByUid(db, body.uid);
    if (!u) return fail('Enseignant introuvable.', 404);
    const p = await db.prepare("SELECT 1 AS x FROM mk_gmembers WHERE gid = ? AND phone = ? AND st = 'pending'").bind(g.id, u.phone).first();
    if (!p) return fail('Cette demande n’existe plus.', 404);
    if (!body.yes) { await db.prepare("DELETE FROM mk_gmembers WHERE gid = ? AND phone = ? AND st = 'pending'").bind(g.id, u.phone).run(); return json({ ok: true }); }
    const res = await addMember(db, g, u.phone, 'in');
    if (res === 'full') return fail('Groupe complet (' + GROUP_MAX + ' membres).', 409);
    await sysMsg(db, g, displayName(u) + ' a rejoint le groupe.');
    return json({ ok: true });
  }

  if (action === 'g-invite') {
    if (!c.can.link) return fail('Tu n’as pas le droit de gérer le lien d’invitation.', 403);
    let tok = g.invite || '';
    if (!tok || body.reset) {
      tok = newToken();
      await db.prepare('UPDATE mk_groups SET invite = ? WHERE id = ?').bind(tok, g.id).run();
    }
    if (body.revoke) { await db.prepare("UPDATE mk_groups SET invite = '' WHERE id = ?").bind(g.id).run(); tok = ''; }
    return json({ ok: true, token: tok });
  }

  if (action === 'g-leave') {
    if (g.official) return fail('Le groupe officiel ne se quitte pas.', 403);
    if (isOwner) return fail('L’administrateur reste dans tous les groupes.', 403);
    if (!c.joined) return json({ ok: true });
    await db.prepare("UPDATE mk_gmembers SET st = 'left', role = 'member', rights = 0 WHERE gid = ? AND phone = ?").bind(g.id, phone).run();
    await sysMsg(db, g, nameOf(isOwner, user) + ' a quitté le groupe.');
    return json({ ok: true });
  }

  if (action === 'g-delete') {
    if (!isOwner || g.official) return fail('Seul l’administrateur peut supprimer un groupe (hors groupe officiel).', 403);
    await deleteGroup(db, g);
    return json({ ok: true });
  }

  return json({ ok: false, reason: 'action' }, 400);
}
