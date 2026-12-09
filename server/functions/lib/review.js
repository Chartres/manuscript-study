// The family review of a study (ported from the renyi site): relatives tap a bar and answer ✓ ✗ ?.
// One JSON array per piece in KV (binding REVIEW, key "log:<slug>"), read-modify-write.
// Who may write: whoever holds the study's review link (#review=<key>; the key is the Pages secret
// REVIEW_KEY). No accounts: the family passes the link around; anyone may read the answers.
// ponytail: last-write-wins on concurrent posts; fine for one family, one key per event if many write at once.
// ponytail: one shared key, no per-person sign-in; a leaked link is fixed by setting a new REVIEW_KEY.

const VERDICTS = ["ok", "wrong", "unsure"];
const MAX_LOG = 5000; // answers per piece; keeps the KV value small
const cap = (v, n) => String(v ?? "").trim().slice(0, n);

// A posted answer, checked. Returns null when it is not acceptable.
export function clean(body) {
  const k = cap(body.k, 60), target = cap(body.target, 20), verdict = cap(body.verdict, 10);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(k) || !/^(d\d+|b:\d+:\d+)$/.test(target) || !VERDICTS.includes(verdict)) return null;
  const note = cap(body.note, 1000), name = cap(body.name, 60);
  if (verdict === "wrong" && !note) return null; // ✗ says what is wrong
  return { k, target, verdict, note, name };
}

export const event = (f) => ({ id: crypto.randomUUID().slice(0, 8), ...f, at: new Date().toISOString() });

// What the page shows: the answer, the name the person gave, and when.
export const publicView = (e) => ({ id: e.id, target: e.target, verdict: e.verdict, note: e.note, name: e.name, at: e.at });

const sha = async (s) => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))));
// The review link's key matches REVIEW_KEY (compared as hashes, so the time taken says nothing about the key).
// A key shorter than 16 characters counts as no key: the review is off.
export async function keyOk(env, key) {
  const want = String(env.REVIEW_KEY || "");
  if (want.length < 16 || !key) return false;
  return (await sha(want)) === (await sha(String(key)));
}

export async function read(env, k) {
  if (!env.REVIEW) return [];
  return JSON.parse((await env.REVIEW.get(`log:${k}`)) || "[]");
}

export async function append(env, e) {
  const log = await read(env, e.k);
  if (log.length >= MAX_LOG) return null;
  log.push(e);
  await env.REVIEW.put(`log:${e.k}`, JSON.stringify(log));
  return e;
}

// Optional note to whoever made the study, through Pavol's msg door (msg.dravec.org) when the
// project has the secret MSG_TOKEN; other hosts leave it unset and read the answers from GET.
// Relatives' text is outside text: it goes as one plain info message, never as a link.
export async function ping(env, text) {
  if (!env.MSG_TOKEN) return false;
  try {
    const res = await fetch("https://msg.dravec.org/", {
      method: "POST",
      headers: { authorization: `Bearer ${env.MSG_TOKEN}`, "content-type": "application/json" },
      body: JSON.stringify({ v: 1, from: "manuscript.review", kind: "info", severity: "normal", text: String(text).slice(0, 2000) }),
    });
    return res.status === 202;
  } catch {
    return false;
  }
}
