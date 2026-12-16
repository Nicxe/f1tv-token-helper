import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const load = createRequire(import.meta.url);
const { plugins } = load("../release.config.cjs") as {
  plugins: [string, Record<string, unknown>][];
};

describe("extension releases", () => {
  it("keeps the extension zip in a GitHub draft", () => {
    const github = plugins.find(
      ([name]) => name === "@semantic-release/github",
    );
    expect(github?.[1]).toMatchObject({
      draftRelease: true,
      assets: [{ path: "dist/f1tv-token-helper.zip" }],
    });
  });

  it("prevents semantic-release from loading the npm publisher", () => {
    expect(plugins.map(([name]) => name)).not.toContain(
      "@semantic-release/npm",
    );
    const disabled = load.resolve("../.github/npm-publish-disabled");
    for (const name of ["semantic-release", "@semantic-release/core"]) {
      const loadFromRelease = createRequire(load.resolve(name));
      expect(loadFromRelease.resolve("@semantic-release/npm")).toBe(disabled);
    }
    expect(() => load(disabled)).toThrow(/npm package publishing is disabled/);
  });
});
