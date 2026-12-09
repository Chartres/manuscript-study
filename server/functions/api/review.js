// GET /api/review?k=<piece>: the answers so far (anyone).
// POST /api/review {k, target, verdict, note, name} with header x-review-key: one answer (review-link holders only).
import { clean, event, publicView, keyOk, read, append, ping } from "../lib/review.js";

const SLUG = /^[a-z0-9][a-z0-9-]{0,59}$/;

export async function onRequestGet({ request, env }) {
  const k = new URL(request.url).searchParams.get("k") || "";
  if (!SLUG.test(k)) return new Response("unknown piece", { status: 400 });
  return Response.json((await read(env, k)).map(publicView), { headers: { "cache-control": "no-store" } });
}

export async function onRequestPost({ request, env }) {
  if (!(await keyOk(env, request.headers.get("x-review-key")))) return new Response("review link not valid", { status: 403 });
  if (!env.REVIEW) return new Response("review storage not set up", { status: 503 });
  let body; try { body = await request.json(); } catch { return new Response("bad json", { status: 400 }); }
  const f = clean(body);
  if (!f) return new Response("invalid", { status: 400 });
  const e = await append(env, event(f));
  if (!e) return new Response("full", { status: 507 });
  const what = { ok: "✓", wrong: "✗", unsure: "?" }[f.verdict];
  await ping(env, `${new URL(request.url).host} — ${f.name || "someone"}: ${f.k} ${f.target} ${what}${f.note ? " — " + f.note : ""}`);
  return Response.json(publicView(e));
}
