import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
const dir = await mkdtemp(join(tmpdir(), "people-intelligence-"));
try {
  await build({
    stdin: {
      contents: "import './tests/settings-search.test.ts'; import './tests/oauth-release.test.ts'; import './tests/intelligence.test.ts'; import './tests/theme-candidates.test.ts'; import './tests/graph-view.test.ts'; import './tests/granola-links.test.ts'; import './tests/brief.test.ts'; import './tests/granola-people.test.ts'; import './tests/thread-metrics.test.ts';",
      resolveDir: process.cwd(),
    },
    outfile: join(dir, "test.cjs"),
    alias: { electron: "./tests/electron-stub.ts", obsidian: "./tests/obsidian-stub.ts" },
    bundle: true,
    external: ["electron"],
    platform: "node",
    format: "cjs",
  });
  const result = spawnSync(
    process.execPath,
    ["--test", join(dir, "test.cjs")],
    { stdio: "inherit" },
  );
  process.exitCode = result.status ?? 1;
} finally {
  await rm(dir, { recursive: true, force: true });
}
