// node tests/review.test.mjs — the family review on a study site: who may write, what is kept, what the public sees.
import assert from "node:assert";
import { clean, event, publicView, keyOk } from "../server/functions/lib/review.js";
import { onRequestGet, onRequestPost } from "../server/functions/api/review.js";

// answers: a piece slug, a doubt id (d<n>) or a bar (b:<line>:<bar>), ✓ ✗ ?
assert.ok(clean({ k: "olga-walzer", target: "d3", verdict: "ok" }));
assert.ok(clean({ k: "valcik", target: "b:2:1", verdict: "unsure" }));
assert.equal(clean({ k: "valcik", target: "x", verdict: "ok" }), null);
assert.equal(clean({ k: "../x", target: "d1", verdict: "ok" }), null);
assert.equal(clean({ k: "valcik", target: "d1", verdict: "maybe" }), null);
// ✗ needs a word on what is wrong
assert.equal(clean({ k: "hymna", target: "d3", verdict: "wrong" }), null);
assert.equal(clean({ k: "hymna", target: "d3", verdict: "wrong", note: "  " }), null);
assert.equal(clean({ k: "hymna", target: "d3", verdict: "wrong", note: "should be C sharp" }).note, "should be C sharp");
// lengths are capped
assert.equal(clean({ k: "hymna", target: "d3", verdict: "ok", note: "x".repeat(5000), name: "y".repeat(500) }).note.length, 1000);
// the event carries who (as they named themselves) and when; the public view has nothing else
const e = event(clean({ k: "hymna", target: "d3", verdict: "ok", name: "Teta Mária" }));
assert.equal(e.name, "Teta Mária"); assert.ok(e.at && e.id);
assert.deepEqual(Object.keys(publicView({ ...e, ip: "1.2.3.4" })).sort(), ["at", "id", "name", "note", "target", "verdict"]);

// the key: off when unset or short; otherwise it must match
assert.equal(await keyOk({}, "anything"), false);
assert.equal(await keyOk({ REVIEW_KEY: "short" }, "short"), false);
const env0 = { REVIEW_KEY: "k".repeat(24) };
assert.equal(await keyOk(env0, "k".repeat(24)), true);
assert.equal(await keyOk(env0, "k".repeat(23)), false);
assert.equal(await keyOk(env0, null), false);

// the endpoints, with an in-memory KV
const kv = new Map();
const env = { ...env0, REVIEW: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => void kv.set(k, v) } };
const post = (body, key) => onRequestPost({ env, request: new Request("https://s.example/api/review", {
  method: "POST", headers: { "content-type": "application/json", ...(key ? { "x-review-key": key } : {}) }, body: JSON.stringify(body) }) });
const get = (k) => onRequestGet({ env, request: new Request(`https://s.example/api/review?k=${k}`) });
const good = { k: "hymna", target: "d0", verdict: "ok", name: "Eva" };

assert.equal((await post(good)).status, 403);                 // no key: a stranger cannot write
assert.equal((await post(good, "wrong-key-wrong-key-xx")).status, 403);
assert.equal(kv.size, 0);
assert.equal((await post({ ...good, verdict: "wrong" }, env0.REVIEW_KEY)).status, 400);
const r = await post(good, env0.REVIEW_KEY);
assert.equal(r.status, 200);
assert.equal((await r.json()).name, "Eva");
const list = await (await get("hymna")).json();                // anyone may read the answers
assert.equal(list.length, 1); assert.equal(list[0].verdict, "ok");
assert.equal((await get("../etc")).status, 400);
// a site without the KV binding: reading gives nothing, writing says the review is off
assert.deepEqual(await (await onRequestGet({ env: {}, request: new Request("https://s.example/api/review?k=hymna") })).json(), []);
assert.equal((await onRequestPost({ env: env0, request: new Request("https://s.example/api/review", { method: "POST", headers: { "x-review-key": env0.REVIEW_KEY }, body: JSON.stringify(good) }) })).status, 503);
console.log("review: ok");
