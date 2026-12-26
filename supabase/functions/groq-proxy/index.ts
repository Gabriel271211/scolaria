// Edge Function "groq-proxy"
// Transmet les requetes de ScolarIA vers l'API Groq en gardant la cle
// GROQ_API_KEY cote serveur (jamais exposee dans le code public).
// Supporte le streaming (SSE) ET les reponses JSON classiques.
//
// PROTECTIONS (octobre 2026). Avant, n'importe qui pouvait appeler ce proxy depuis
// n'importe ou et vider le quota Groq gratuit de TOUTE l'app (200 000 jetons/jour) :
//  - seuls les eleves CONNECTES a ScolarIA peuvent l'appeler : l'app envoie le jeton de
//    session de l'eleve (Authorization: Bearer <jeton>), verifie aupres de Supabase ;
//  - taille de la demande et max_tokens plafonnes, un seul choix de reponse ;
//  - seuls les outils utilises par l'app sont acceptes (function, browser_search) ;
//  - seuls les modeles de l'app sont acceptes (MODELES) ;
//  - limite par eleve et par jour, en jetons estimes (table ia_usage, voir supabase/sql/ia_usage.sql).
//    Tant que ce SQL n'a pas ete lance, ou si le compteur est en panne, l'IA marche sans limite.
// Secrets facultatifs : QUOTA_ELEVE (jetons par jour, 100000 par defaut, 0 = pas de limite),
// MODELES_EN_PLUS (noms separes par des virgules, si on change de modele dans js/ia.js).
// Secours : le secret AUTH_OBLIGATOIRE = 0 desactive la verification de connexion.
// Deploiement : dashboard Supabase > Edge Functions > groq-proxy > Code > coller ce fichier > Deploy
// (garder "Verify JWT" sur OFF : la verification est faite ici).

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "https://vefnkztjmodchvmspukh.supabase.co";
// Cle PUBLIQUE (la meme que dans l'app) : sert seulement a demander a Supabase qui est l'eleve.
const PUBLISHABLE_KEY = "sb_publishable_OVVDWsvA2-0dJuTdQREYVw_kSiTu7Ge";
const AUTH_OBLIGATOIRE = Deno.env.get("AUTH_OBLIGATOIRE") !== "0";
const MAX_BODY = 4_500_000; // une photo reduite (2000 px) fait au plus ~1,5 Mo en base64 ; limite Groq = 4 Mo
const MAX_TOKENS = 8000;    // la limite gratuite Groq est de 8 000 jetons par minute
const MODELES = new Set([
  "openai/gpt-oss-120b", // AI_TEXT_MODEL dans js/ia.js
  "qwen/qwen3.8-27b",    // AI_VISION_MODELS dans js/ia.js
  ...(Deno.env.get("MODELES_EN_PLUS") ?? "").split(",").map((m) => m.trim()).filter(Boolean),
]);
const QUOTA_ELEVE = Number(Deno.env.get("QUOTA_ELEVE") ?? 100_000); // moitie du quota Groq gratuit du jour
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""; // fournie par Supabase, jamais dans l'app
const OUTILS_OK = new Set(["function", "browser_search"]);

function erreur(status: number, message: string, code?: string) {
  return new Response(JSON.stringify({ error: { message, code } }), {
    status,
    headers: { ...CORS, "content-type": "application/json" },
  });
}

// Jetons deja verifies (5 min) : evite un appel a Supabase a chaque message
const valides = new Map<string, { id: string; exp: number }>();
// Renvoie l'identifiant de l'eleve, ou null s'il n'est pas connecte
async function eleveConnecte(req: Request): Promise<string | null> {
  const jeton = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!jeton || jeton.startsWith("sb_")) return null; // cle publique seule = pas un eleve connecte
  const connu = valides.get(jeton);
  if (connu && connu.exp > Date.now()) return connu.id;
  let id = "";
  try {
    const r = await fetch(SUPABASE_URL + "/auth/v1/user", {
      headers: { Authorization: "Bearer " + jeton, apikey: PUBLISHABLE_KEY },
    });
    if (!r.ok) return null;
    id = String((await r.json())?.id ?? "");
  } catch (_e) {
    return null;
  }
  if (!id) return null;
  if (valides.size > 1000) valides.clear();
  valides.set(jeton, { id, exp: Date.now() + 5 * 60_000 });
  return id;
}

// Cout approximatif d'une demande, en jetons : ~4 caracteres par jeton, une photo ~1 500,
// une recherche internet ~15 000 (pages lues ; 5 par jour doivent passer), la reponse ~la moitie de max_tokens.
// deno-lint-ignore no-explicit-any
function coutEstime(payload: any): number {
  let cars = JSON.stringify(payload.tools ?? "").length, photos = 0;
  for (const m of payload.messages) {
    for (const p of Array.isArray(m?.content) ? m.content : [m?.content]) {
      if (p?.type === "image_url") photos++;
      else cars += (typeof p === "string" ? p : JSON.stringify(p ?? "")).length;
    }
  }
  const max = Math.max(Number(payload.max_tokens) || 0, Number(payload.max_completion_tokens) || 0) || MAX_TOKENS;
  const web = Array.isArray(payload.tools) && payload.tools.some((t: { type?: string }) => t.type === "browser_search");
  return Math.ceil(cars / 4 + photos * 1500 + max / 2 + (web ? 15_000 : 0));
}

// Ajoute le cout au compteur du jour. false = limite atteinte (rien n'est ajoute).
async function quotaOk(eleve: string, cout: number): Promise<boolean> {
  if (!(QUOTA_ELEVE > 0) || !SERVICE_KEY) return true;
  try {
    const r = await fetch(SUPABASE_URL + "/rest/v1/rpc/ia_compter", {
      method: "POST",
      headers: { apikey: SERVICE_KEY, Authorization: "Bearer " + SERVICE_KEY, "content-type": "application/json" },
      body: JSON.stringify({ p_eleve: eleve, p_cout: cout, p_max: QUOTA_ELEVE }),
    });
    if (r.ok) return (await r.json()) !== false;
    console.error("ia_compter : HTTP " + r.status + " (SQL ia_usage.sql pas encore lance ?)");
  } catch (e) {
    console.error("ia_compter :", e);
  }
  return true; // compteur en panne : on ne prive pas les eleves de l'IA
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS });
  }
  if (req.method !== "POST") return erreur(405, "Methode non autorisee");

  const key = Deno.env.get("GROQ_API_KEY");
  if (!key) return erreur(500, "GROQ_API_KEY manquante cote serveur (secret Supabase)");

  const eleve = await eleveConnecte(req);
  if (AUTH_OBLIGATOIRE && !eleve) {
    return erreur(401, "Connexion a ScolarIA necessaire");
  }

  let body = "";
  try {
    body = await req.text();
  } catch (_e) {
    return erreur(400, "Requete illisible");
  }
  if (body.length > MAX_BODY) return erreur(413, "Requete trop grosse");

  // deno-lint-ignore no-explicit-any
  let payload: any;
  try {
    payload = JSON.parse(body);
  } catch (_e) {
    return erreur(400, "Requete invalide");
  }
  if (!payload || typeof payload !== "object" || !Array.isArray(payload.messages)) {
    return erreur(400, "Requete invalide");
  }
  if (!MODELES.has(String(payload.model))) return erreur(400, "Modele non autorise");
  for (const champ of ["max_tokens", "max_completion_tokens"]) {
    if (typeof payload[champ] === "number" && payload[champ] > MAX_TOKENS) payload[champ] = MAX_TOKENS;
  }
  payload.n = 1;
  if (Array.isArray(payload.tools) && payload.tools.some((t: { type?: string }) => !t || !OUTILS_OK.has(String(t.type)))) {
    return erreur(400, "Outil non autorise");
  }

  if (eleve && !(await quotaOk(eleve, coutEstime(payload)))) {
    return erreur(429, "Limite du jour atteinte pour cet eleve (per day)", "quota_eleve");
  }

  const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + key,
    },
    body: JSON.stringify(payload),
  });

  // On renvoie tel quel le corps de Groq (flux SSE ou JSON) + en-tetes CORS.
  const headers = new Headers(CORS);
  const ct = groqRes.headers.get("content-type");
  if (ct) headers.set("content-type", ct);

  return new Response(groqRes.body, { status: groqRes.status, headers });
});
