// Run: node --test "tests/*.test.mjs". No network.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { App } from "../js/app.js";
import { RECIPES } from "../js/recipes.js";
import { registerActions } from "../site-actions.js";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const read = (file) => readFile(path.join(ROOT, file), "utf8");
const actions = new Map();
registerActions({ register: (action) => actions.set(action.name, action) });

test("each recipe lists exactly the packages that its install command names", () => {
  for (const { id, install, packages } of RECIPES) {
    const names = install.replace(/^(?:npm|pip) install ?/, "").split(" ").filter(Boolean).map((name) => name.toLowerCase());
    assert.deepEqual(packages.map((item) => item.name), names, id);
    for (const item of packages) assert.equal(item.ecosystem, install.startsWith("pip") ? "pypi" : "npm", id);
  }
  assert.equal(new Set(RECIPES.map((recipe) => recipe.id)).size, RECIPES.length);
});

test("Import Duty has the same address everywhere, and it is the only partner", async () => {
  const page = await read("index.html");
  const address = /id="checker-link" href="([^"]+)"/.exec(page)[1];
  const manifest = JSON.parse(await read("agent-manifest.json"));
  const network = JSON.parse(await read("copybook.network.json"));
  assert.deepEqual(manifest.allowed_peers, [new URL(address).origin]);
  assert.equal(manifest.peer_policy.mode, "closed");
  const guide = network.tools.find((agent) => agent.name === "copybook_guide");
  assert.deepEqual(guide.tools.filter((tool) => typeof tool === "string" && tool.includes("://")), [`${address}import_duty`]);
  assert.deepEqual(network.link_labels, { [`${address}import_duty`]: "Import Duty" });
  for (const file of ["index.html", "copybook.hocon"]) {
    const addresses = new Set((await read(file)).match(/https?:\/\/[\w.:-]+\/(?=["i])/g).filter((found) => /import|127\.0\.0\.1/.test(found)));
    assert.deepEqual([...addresses], [address], file);
  }
});

test("the assistant can read and open recipes, and nothing it does is final", async () => {
  const manifest = JSON.parse(await read("agent-manifest.json"));
  assert.deepEqual([...actions.keys()].sort(), [...manifest.actions.agentTools].sort());
  assert.ok([...actions.values()].every((action) => action.effect !== "irreversible"));
  assert.equal(actions.get("open_recipe").execute({ id: "retry" }).ok, true);
  assert.equal(App.page.list().open, "retry");
  assert.deepEqual(actions.get("read_recipe").execute({ id: "none" }), { ok: false, reason: "There is no such recipe.", field: "id" });
});

test("the page writes no HTML from text and loads no outside script", async () => {
  for (const file of ["js/app.js", "js/recipes.js", "site.js", "site-actions.js"]) assert.doesNotMatch(await read(file), /innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(/, file);
  const page = await read("index.html");
  assert.ok(!/<script(?![^>]*\ssrc=)/.test(page) && !/<script[^>]+src="https?:/.test(page) && !/\son\w+=/.test(page));
});

const REFERENCE = path.join(ROOT, "../reference/agentic-web/skills/agentify-website/runtime");
test("runtime/ is the contest's runtime, unchanged", { skip: existsSync(REFERENCE) ? false : "the reference copy is not on this computer" }, async () => {
  const list = async (folder, inside = "") => (await Promise.all((await readdir(path.join(folder, inside), { withFileTypes: true })).map((entry) => (entry.isDirectory() ? list(folder, path.join(inside, entry.name)) : [path.join(inside, entry.name)])))).flat();
  for (const file of await list(REFERENCE)) assert.ok((await readFile(path.join(REFERENCE, file))).equals(await readFile(path.join(ROOT, "runtime", file))), file);
});

test("an unknown address gets its own page, and no site can put the page in a frame", async () => {
  // Without 404.html, Cloudflare answers any address with the full page, and without the header set for "/".
  const missing = await read("404.html");
  assert.ok(!/<script/.test(missing) && /default-src 'none'/.test(missing));
  assert.match(await read("_headers"), /^\/\n {2}Content-Security-Policy: frame-ancestors 'none'$/m);
});
