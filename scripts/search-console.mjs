// Admova — contrôle hebdomadaire de l'indexation via l'API Google Search Console.
// Lancé par .github/workflows/search-console.yml. Node 24, aucune dépendance.
// Secret requis : GSC_SERVICE_ACCOUNT (contenu JSON de la clé du compte de service,
// ajouté comme utilisateur de la propriété admova.fr dans Search Console).
// Produit .gsc-rapport.md et .gsc-rapport.json, et la sortie GitHub « problemes ».

import fs from 'node:fs';
import crypto from 'node:crypto';

const raw = process.env.GSC_SERVICE_ACCOUNT;
if (!raw) { console.error('Secret GSC_SERVICE_ACCOUNT manquant.'); process.exit(1); }
const sa = JSON.parse(raw);

// ---------- jeton d'accès (JWT signé par la clé du compte de service) ----------
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const unsigned = b64({ alg: 'RS256', typ: 'JWT' }) + '.' + b64({
  iss: sa.client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly',
  aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
const sig = crypto.createSign('RSA-SHA256').update(unsigned).sign(sa.private_key).toString('base64url');
const tok = await fetch('https://oauth2.googleapis.com/token', { method: 'POST',
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: unsigned + '.' + sig }) });
if (!tok.ok) { console.error('Connexion Google refusée', tok.status, await tok.text()); process.exit(1); }
const { access_token } = await tok.json();
const api = async (url, body) => {
  const r = await fetch(url, { method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + access_token, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(url + ' → ' + r.status + ' ' + (await r.text()).slice(0, 300));
  return r.json();
};

// ---------- propriété Search Console ----------
const sites = (await api('https://www.googleapis.com/webmasters/v3/sites')).siteEntry || [];
const site = (sites.find(s => s.siteUrl === 'sc-domain:admova.fr') || sites.find(s => /admova\.fr/.test(s.siteUrl)) || {}).siteUrl;
if (!site) { console.error('Le compte de service n\'a accès à aucune propriété admova.fr. Propriétés vues :', sites.map(s => s.siteUrl)); process.exit(1); }
const S = encodeURIComponent(site);

// ---------- sitemaps ----------
const sitemaps = (await api(`https://www.googleapis.com/webmasters/v3/sites/${S}/sitemaps`)).sitemap || [];

// ---------- inspection de chaque adresse du sitemap ----------
const urls = [...fs.readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());
const res = [];
for (const u of urls) {
  try {
    const d = await api('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', { inspectionUrl: u, siteUrl: site, languageCode: 'fr-FR' });
    const ir = d.inspectionResult || {}, ix = ir.indexStatusResult || {}, rr = ir.richResultsResult;
    const rich = rr ? (rr.detectedItems || []).flatMap(t => (t.items || []).flatMap(i => (i.issues || []).map(x => `${t.richResultType} : ${x.issueMessage} (${x.severity})`))) : [];
    res.push({ url: u, verdict: ix.verdict, etat: ix.coverageState, robots: ix.robotsTxtState, indexation: ix.indexingState,
      recuperation: ix.pageFetchState, canonGoogle: ix.googleCanonical, canonPage: ix.userCanonical, exploration: ix.lastCrawlTime,
      richVerdict: rr && rr.verdict, rich });
  } catch (e) { res.push({ url: u, erreur: String(e.message || e) }); }
  await new Promise(r => setTimeout(r, 150));
}

// ---------- tri ----------
const connu = (v) => v && !/UNSPECIFIED$/.test(v); // « non précisé » = page pas encore explorée, pas une erreur
const probleme = (r) => r.erreur || r.verdict === 'FAIL' || (connu(r.recuperation) && r.recuperation !== 'SUCCESSFUL')
  || (connu(r.robots) && r.robots !== 'ALLOWED') || (connu(r.indexation) && r.indexation !== 'INDEXING_ALLOWED')
  || (r.canonGoogle && r.canonPage && r.canonGoogle !== r.canonPage) || r.richVerdict === 'FAIL' || r.rich.some(x => /ERROR/.test(x));
const pb = res.filter(probleme);
const attente = res.filter(r => !probleme(r) && r.verdict !== 'PASS');
const ok = res.filter(r => r.verdict === 'PASS' && !probleme(r));
const smPb = sitemaps.filter(s => +s.errors > 0 || +s.warnings > 0);

// ---------- performances de recherche (3 derniers mois) ----------
const jour = (d) => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);
const perf = async (dims, limit = 1000) => {
  try { return (await api(`https://www.googleapis.com/webmasters/v3/sites/${S}/searchAnalytics/query`, { startDate: jour(93), endDate: jour(3), dimensions: dims, rowLimit: limit })).rows || []; }
  catch (e) { console.error('Performances indisponibles :', String(e.message || e).slice(0, 200)); return []; }
};
const requetes = await perf(['query']);
const pagesPerf = await perf(['page']);
const reqPages = await perf(['query', 'page'], 5000);
const totalClics = requetes.reduce((a, r) => a + r.clicks, 0), totalImp = requetes.reduce((a, r) => a + r.impressions, 0);
const fmt = (r) => `| ${r.keys.join(' | ')} | ${r.clicks} | ${r.impressions} | ${(r.ctr * 100).toFixed(1)} % | ${r.position.toFixed(1)} |`;
const top = [...requetes].sort((a, b) => b.impressions - a.impressions).slice(0, 25);
const opport = requetes.filter(r => r.position >= 4 && r.position <= 20 && r.impressions >= 5).sort((a, b) => b.impressions - a.impressions).slice(0, 25);
const perfMd = ['## Performances Google (3 derniers mois)', '', `Clics : **${totalClics}** · Impressions : **${totalImp}**`, '',
  '### Requêtes les plus vues', '| Requête | Clics | Impressions | Taux de clic | Position |', '|---|---|---|---|---|', ...top.map(fmt), '',
  '### Opportunités (positions 4 à 20)', '| Requête | Clics | Impressions | Taux de clic | Position |', '|---|---|---|---|---|', ...(opport.length ? opport.map(fmt) : ['| — | | | | |']), '',
  '### Pages les plus vues', '| Page | Clics | Impressions | Taux de clic | Position |', '|---|---|---|---|---|', ...[...pagesPerf].sort((a, b) => b.impressions - a.impressions).slice(0, 15).map(fmt), ''].join('\n');

const ligne = (r) => `- ${r.url}\n  - ${r.erreur ? 'Erreur API : ' + r.erreur : [r.etat, connu(r.recuperation) && r.recuperation !== 'SUCCESSFUL' ? 'récupération : ' + r.recuperation : '', connu(r.robots) && r.robots !== 'ALLOWED' ? 'robots.txt : ' + r.robots : '', connu(r.indexation) && r.indexation !== 'INDEXING_ALLOWED' ? 'indexation : ' + r.indexation : '', r.canonGoogle && r.canonPage && r.canonGoogle !== r.canonPage ? `canonique choisie par Google : ${r.canonGoogle} (page : ${r.canonPage})` : '', ...(r.rich || [])].filter(Boolean).join(' · ')}${r.exploration ? ' · dernière exploration ' + r.exploration.slice(0, 10) : ''}`;
const md = [`# Rapport Search Console — ${new Date().toISOString().slice(0, 10)}`, '',
  `Propriété : \`${site}\` · ${urls.length} adresses du sitemap inspectées.`, '',
  `- Indexées sans problème : **${ok.length}**`, `- À corriger : **${pb.length}**`, `- Pas encore indexées (en attente, rien de cassé) : **${attente.length}**`, '',
  '## À corriger', pb.length ? pb.map(ligne).join('\n') : 'Rien.', '',
  '## Sitemaps', sitemaps.map(s => `- ${s.path} : ${s.errors || 0} erreur(s), ${s.warnings || 0} avertissement(s), dernier téléchargement ${String(s.lastDownloaded || '').slice(0, 10)}`).join('\n') || 'Aucun sitemap déclaré.', '',
  '## Pas encore indexées', attente.length ? attente.map(ligne).join('\n') : 'Aucune.', '', perfMd].join('\n');
fs.writeFileSync('.gsc-rapport.md', md);
fs.writeFileSync('.gsc-rapport.json', JSON.stringify({ site, date: new Date().toISOString(), sitemaps, resultats: res, requetes, pages: pagesPerf, requetesPages: reqPages }, null, 2));
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `problemes=${pb.length + smPb.length}\nattente=${attente.length}\n`);
console.log(md);
