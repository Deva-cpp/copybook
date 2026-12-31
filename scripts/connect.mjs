// Points Copybook at another copy of Import Duty, in every file that names it.
// Run: node scripts/connect.mjs https://importduty.pages.dev/     (or http://127.0.0.1:8090/ to test at home)
// Then build the agent network again, as the README says.
import { readFile, writeFile } from "node:fs/promises";

const wanted = process.argv[2];
const isRight = URL.canParse(wanted ?? "") && wanted.endsWith("/") && (wanted.startsWith("https://") || /^http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\//.test(wanted));
if (!isRight) {
  console.error("Give the address of Import Duty's folder, with https and a slash at the end, such as https://importduty.pages.dev/");
  process.exit(1);
}
const file = (name) => new URL(`../${name}`, import.meta.url);
const page = await readFile(file("index.html"), "utf8");
const old = /id="checker-link" href="([^"]+)"/.exec(page)[1];

await writeFile(file("index.html"), page.replaceAll(old, wanted));
await writeFile(file("copybook.hocon"), (await readFile(file("copybook.hocon"), "utf8")).replaceAll(old, wanted));
const manifest = JSON.parse(await readFile(file("agent-manifest.json"), "utf8"));
manifest.allowed_peers = [new URL(wanted).origin];
await writeFile(file("agent-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Copybook now asks ${wanted}import_duty (before: ${old}import_duty). Build the network next.`);
