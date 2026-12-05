import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../", import.meta.url));

export interface Preview {
  url: string;
  server: ChildProcess;
}

// Builds the site and serves dist/ with astro preview until the caller kills the server.
export async function startPreview(port: number): Promise<Preview> {
  const astro = `${ROOT}node_modules/.bin/astro`;
  const build = spawnSync(astro, ["build"], { cwd: ROOT, stdio: "inherit" });
  if (build.status !== 0) throw new Error("astro build failed");

  const url = `http://localhost:${port}/`;
  const server = spawn(
    astro,
    ["preview", "--port", String(port), "--ignore-lock"],
    {
      cwd: ROOT,
      stdio: "ignore",
    },
  );
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      if ((await fetch(url)).ok) return { url, server };
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  server.kill();
  throw new Error(`astro preview did not answer on ${url}`);
}
