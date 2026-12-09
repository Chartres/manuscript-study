// The offer text: choir scores play on one piano, every request is free and queued, no cap of ten.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
for (const f of ["index.html", "llms.txt"]) {
  const t = readFileSync(new URL(`../site/${f}`, import.meta.url), "utf8");
  assert.ok(!/first ten/.test(t), `${f}: no cap of ten`);
  assert.ok(/in (the )?order (of arrival|they arrive)/.test(t), `${f}: queue stated`);
  assert.ok(/all the voices are played together on one piano/.test(t), `${f}: choir rule`);
  assert.ok(/up to three weeks/.test(t), `${f}: wait time`);
}
console.log("offer-text: ok");
