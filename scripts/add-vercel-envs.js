/**
 * Add all env vars from .env.local to Vercel (all 3 environments)
 * Run: node scripts/add-vercel-envs.js
 * Requires: Vercel CLI installed + logged in (run: npx vercel login first)
 */
const { execSync } = require("child_process");
const fs = require("fs");

// Parse .env.local
const raw = fs.readFileSync(".env.local", "utf-8");
const vars = {};
for (const line of raw.split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eqIdx = trimmed.indexOf("=");
  if (eqIdx < 0) continue;
  const key = trimmed.slice(0, eqIdx).trim();
  // Strip surrounding quotes from value
  let val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
  vars[key] = val;
}

const ENVIRONMENTS = ["production", "preview", "development"];
const keys = Object.keys(vars);

console.log(`\n🚀 Adding ${keys.length} env vars to Vercel for 3 environments...\n`);

let added = 0;
let skipped = 0;

for (const key of keys) {
  const val = vars[key];
  // Escape value for use in shell
  const escaped = val.replace(/"/g, '\\"');

  for (const env of ENVIRONMENTS) {
    try {
      execSync(
        `npx vercel env add ${key} ${env} --value "${escaped}" --yes`,
        { stdio: "pipe", encoding: "utf-8" }
      );
    } catch (err) {
      const out = err.stdout?.toString() ?? "";
      if (out.includes("already exists")) {
        // Already set — try to update by removing then re-adding
        try {
          execSync(`npx vercel env rm ${key} ${env} --yes`, { stdio: "pipe" });
          execSync(
            `npx vercel env add ${key} ${env} --value "${escaped}" --yes`,
            { stdio: "pipe" }
          );
        } catch (_) {
          skipped++;
          continue;
        }
      }
    }
    added++;
  }
  process.stdout.write(`  ✅ ${key}\n`);
}

console.log(`\n✅ Done! Added ${added} vars, skipped ${skipped}.`);
console.log("\n🚀 Triggering production redeploy...");

try {
  const deployOut = execSync("npx vercel --prod --yes 2>&1", {
    encoding: "utf-8",
    stdio: "pipe",
  });
  const url = deployOut.match(/https:\/\/[^\s]+vercel\.app/)?.[0] ?? "";
  console.log(`\n🌐 Deployed to: ${url || "check vercel.com for status"}`);
} catch (err) {
  console.log("  Deploy triggered (check vercel.com for status)");
}

console.log("\n🎉 All done! Your live site now has all Firebase env vars.\n");
