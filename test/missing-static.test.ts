import { expect } from "expect";
import path from "node:path";
import denoAdapter from "../src/index.ts";

Deno.test("Adapter - builds when the static directory is missing", async () => {
  const originalCwd = Deno.cwd();
  const tempDir = await Deno.makeTempDir();
  try {
    Deno.chdir(tempDir);
    // deno-lint-ignore no-explicit-any
    const builder: any = {
      config: {
        kit: {
          paths: { base: "" },
          files: { assets: path.join(tempDir, "missing-static") },
        },
      },
      log: { minor: () => {} },
      rimraf: () => {},
      writeClient: () => {},
      writePrerendered: () => {},
      writeServer: () => {},
      prerendered: { pages: new Map() },
      routes: [],
      copy: () => {},
    };

    await denoAdapter().adapt(builder);

    const deploy = JSON.parse(
      await Deno.readTextFile(
        path.join(tempDir, ".deno-deploy", "deploy.json"),
      ),
    );
    expect(deploy.staticFiles).toContainEqual({
      source: "/_app/immutable/:file*",
      destination: ".deno-deploy/static/_app/immutable/:file*",
    });
  } finally {
    Deno.chdir(originalCwd);
    await Deno.remove(tempDir, { recursive: true });
  }
});
