// Page d'état d'Ergo Interactif : vérification lancée par GitHub Actions toutes les heures (toutes les 30 minutes une fois le service ouvert), de 8 h à 20 h (heure de Paris).
// Aucun prestataire en plus : GitHub (déjà utilisé) fait la vérification et publie la page. Rien de personnel n'est lu ni gardé :
// seulement « répond / ne répond pas » pour chaque service, par jour, 90 jours.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const SERVICES = [
  { id: 'site', nom: 'Site', detail: 'ergointeractif.fr',
    essais: ['https://ergointeractif.fr/'] },
  { id: 'connexion', nom: 'Connexion et comptes', detail: 'espace des ergothérapeutes',
    essais: ['https://app.ergointeractif.fr/api/sante?profond=1', 'https://app.ergointeractif.fr/api/sante'] },
  { id: 'seances', nom: 'Salle d’attente et séances', detail: 'arrivée des enfants, mise en relation',
    essais: ['https://signaling.ergointeractif.fr/sante?profond=1', 'https://signaling.ergointeractif.fr/sante'] },
];
const FICHIER = 'donnees.json', GARDER = 90;

// « en-GB » et non « fr-FR » : en français l'heure s'écrit « 17 h », que Number() ne sait pas lire (la plage n'était donc jamais appliquée).
const heureParis = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', hourCycle: 'h23' }).format(new Date()));
const force = process.argv.includes('--force');
if (!force && (heureParis < 8 || heureParis >= 20)) { console.log('Hors de la plage 8 h – 20 h (Paris) : rien à faire.'); process.exit(0); }

async function essayer(url) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 15000);
  try { const r = await fetch(url, { signal: ctl.signal, headers: { 'User-Agent': 'ergointeractif-etat' }, redirect: 'follow' }); return r.status; }
  catch (e) { return 0; } finally { clearTimeout(t); }
}
async function verifier(s) {
  for (const url of s.essais) {
    let code = await essayer(url);
    if (code === 0 || code >= 500) { await new Promise((r) => setTimeout(r, 5000)); code = await essayer(url); }   // une nouvelle tentative : un raté isolé n'est pas une panne
    if (code === 404) continue;   // adresse pas encore en ligne : on essaie la suivante
    return { ok: code >= 200 && code < 400, code, url };
  }
  return { ok: false, code: 404, url: s.essais[s.essais.length - 1] };
}

const d = existsSync(FICHIER) ? JSON.parse(readFileSync(FICHIER, 'utf8')) : { services: {} };
const jour = new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(new Date());   // AAAA-MM-JJ
const maintenant = new Date().toISOString();
let enPanne = [];
for (const s of SERVICES) {
  const r = await verifier(s);
  const e = d.services[s.id] || (d.services[s.id] = { jours: {} });
  e.nom = s.nom; e.detail = s.detail;
  const j = e.jours[jour] || (e.jours[jour] = { ok: 0, total: 0 });
  j.total += 1; if (r.ok) j.ok += 1;
  e.echecsDeSuite = r.ok ? 0 : (e.echecsDeSuite || 0) + 1;
  e.etat = r.ok ? 'ok' : (e.echecsDeSuite >= 2 ? 'panne' : 'perturbe');
  const jours = Object.keys(e.jours).sort(); while (jours.length > GARDER) delete e.jours[jours.shift()];
  console.log(s.nom + ' : ' + (r.ok ? 'OK' : 'ÉCHEC') + ' (' + r.code + ' ' + r.url + ')');
  if (!r.ok) enPanne.push(s.nom);
}
d.ordre = SERVICES.map((s) => s.id);
d.derniereVerification = maintenant;
writeFileSync(FICHIER, JSON.stringify(d, null, 1) + '\n');
// Un service qui ne répond pas fait échouer la vérification : GitHub envoie alors un e-mail (une alerte, sans prestataire en plus).
if (enPanne.length) { console.error('Ne répond pas : ' + enPanne.join(', ')); process.exitCode = 1; }
