// Produces a Vercel Build Output API tree (.vercel/output):
//   static/      the Vite SPA, served from Vercel's CDN
//   functions/   one Node function bundling the Hono API (tRPC, storage, jobs)
//   config.json  routes API paths to the function and everything else to the SPA
import * as esbuild from "esbuild";
import { build as viteBuild } from "vite";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";

const OUT = ".vercel/output";
const FUNC = `${OUT}/functions/api.func`;

await rm(OUT, { recursive: true, force: true });

await viteBuild();
await mkdir(`${OUT}/static`, { recursive: true });
await cp("dist/public", `${OUT}/static`, { recursive: true });
await rm(`${OUT}/static/.vite`, { recursive: true, force: true });

await esbuild.build({
  entryPoints: ["server/_core/vercel.ts"],
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node20",
  outfile: `${FUNC}/index.mjs`,
  external: ["pg-native"],
  banner: {
    js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);",
  },
  logLevel: "info",
});

const nodeMajor = process.versions.node.split(".")[0];
await writeFile(
  `${FUNC}/.vc-config.json`,
  JSON.stringify(
    {
      runtime: `nodejs${nodeMajor}.x`,
      handler: "index.mjs",
      launcherType: "Nodejs",
      shouldAddHelpers: false,
      supportsResponseStreaming: true,
    },
    null,
    2,
  ),
);
await writeFile(`${FUNC}/package.json`, JSON.stringify({ type: "module" }));

await writeFile(
  `${OUT}/config.json`,
  JSON.stringify(
    {
      version: 3,
      routes: [
        { src: "^/assets/(.*)$", headers: { "cache-control": "public, max-age=31536000, immutable" }, continue: true },
        { src: "^/(trpc|api|app-storage)(/.*)?$", dest: "/api" },
        { handle: "filesystem" },
        { src: "^/(.*)$", dest: "/index.html", headers: { "cache-control": "no-cache" } },
      ],
    },
    null,
    2,
  ),
);

console.log("[build-vercel] wrote", OUT);
