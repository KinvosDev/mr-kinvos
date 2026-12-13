import { requireAdmin, json } from './_shared.js';

// /api/admin-library : bibliothèque PDF (ressources, fiches prêtes, résumés), stockée dans R2.
// Envoi : multipart { token, type, classe, matiere, id, titre, file } ; liste / suppression : JSON { token, action, type|key }.
// Les clés sont celles déjà lues par get-resource-pdf.js et get-readyfiche-pdf.js ; résumés : resume-pdfs/{classe}/{matiere}/{titre}.pdf
const MAX_SIZE = 60 * 1024 * 1024;
const PREFIX = { resource: 'resource-pdfs/', readyfiche: 'readyfiche-pdfs/', resume: 'resume-pdfs/' };
const clean = v => String(v || '').trim().replace(/[\\/]+/g, '-').replace(/\.\.+/g, '.');

export async function onRequestPost(context) {
  const { request, env } = context;
  try {
    const ct = request.headers.get('content-type') || '';
    if (ct.includes('multipart/form-data')) {
      const f = await request.formData();
      if (!(await requireAdmin(env, f.get('token')))) return json({ error: 'Non autorisé' }, 401);
      const type = String(f.get('type') || ''), file = f.get('file');
      if (!PREFIX[type]) return json({ error: 'Type inconnu.' }, 400);
      if (!file || typeof file === 'string') return json({ error: 'Aucun fichier.' }, 400);
      if (file.size > MAX_SIZE) return json({ error: 'Fichier trop lourd (60 Mo max).' }, 413);
      const classe = clean(f.get('classe')), matiere = clean(f.get('matiere'));
      let key;
      if (type === 'resource') { const id = clean(f.get('id')); if (!id) return json({ error: 'Identifiant requis.' }, 400); key = `resource-pdfs/${id}.pdf`; }
      else if (type === 'readyfiche') { if (!classe || !matiere) return json({ error: 'Classe et matière requises.' }, 400); key = `readyfiche-pdfs/${classe}/${matiere}.pdf`; }
      else { const t = clean(f.get('titre')); if (!classe || !matiere || !t) return json({ error: 'Classe, matière et titre requis.' }, 400); key = `resume-pdfs/${classe}/${matiere}/${t}.pdf`; }
      await env.FPB_IMAGES.put(key, file.stream(), { httpMetadata: { contentType: 'application/pdf' } });
      return json({ ok: true, key });
    }
    const { token, action, type, key } = await request.json();
    if (!(await requireAdmin(env, token))) return json({ error: 'Non autorisé' }, 401);
    if (action === 'list') {
      if (!PREFIX[type]) return json({ error: 'Type inconnu.' }, 400);
      const items = []; let cursor;
      do {
        const r = await env.FPB_IMAGES.list({ prefix: PREFIX[type], cursor, limit: 500 });
        r.objects.filter(o => o.key.endsWith('.pdf')).forEach(o => items.push({ key: o.key, size: o.size, uploaded: o.uploaded }));
        cursor = r.truncated ? r.cursor : null;
      } while (cursor);
      return json({ ok: true, items });
    }
    if (action === 'delete') {
      if (!Object.values(PREFIX).some(p => String(key || '').startsWith(p))) return json({ error: 'Clé refusée.' }, 400);
      await env.FPB_IMAGES.delete(key);
      return json({ ok: true });
    }
    return json({ error: 'Action inconnue.' }, 400);
  } catch (err) {
    return json({ error: 'Erreur : ' + err.message }, 500);
  }
}
