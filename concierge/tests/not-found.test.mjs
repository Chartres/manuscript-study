// node concierge/tests/not-found.test.mjs
// Cloudflare Pages serves a top-level 404.html with status 404; without it, unknown paths
// return the home page with status 200 (a soft 404). concierge/site/ is the Pages output directory.
import assert from "node:assert";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../site/404.html", import.meta.url), "utf8");
assert.ok(html.includes("<title>Page not found — Manuscript study</title>"), "title");
assert.ok(html.includes("<h1>Page not found</h1>"), "heading");
assert.ok(html.includes("<p>There is nothing at this address.</p>"), "sentence");
assert.ok(html.includes('<a href="/">Back to the home page</a>'), "link home");
console.log("PASS not-found");
