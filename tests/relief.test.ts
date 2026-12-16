import { it, expect } from "vitest";
import { relief } from "../scripts/relief";
it("shades across tile edges and leaves voids and margins neutral", () => {
  const sample = (x: number, y: number) => x * 5 + y * 2;
  const map = relief(32, sample);
  expect(map[0]).toBe(128);
  expect(map[16 * 32 + 15]).toBe(map[16 * 32 + 16]);
  expect(map[16 * 32 + 15]).not.toBe(128);
  expect(relief(32, () => -32768)[16 * 32 + 16]).toBe(128);
});

import { createRelief } from "../src/globe/relief";
import { vi } from "vitest";
import { MeshBasicMaterial } from "three";
it("loads only on demand, releases texture, caches bytes and recovers from failure", async () => {
  const mat = new MeshBasicMaterial();
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(new Response(new Uint8Array(512 * 512)));
  vi.stubGlobal("fetch", fetch);
  try {
    const state = vi.fn(),
      r = createRelief(() => [mat], state, true);
    await r.set(false);
    expect(fetch).not.toHaveBeenCalled();
    await r.set(true);
    expect(state).toHaveBeenLastCalledWith("failed");
    await r.set(false);
    await r.set(true);
    expect(mat.customProgramCacheKey()).toBe("honil-relief-v1");
    const texture = r.texture()!;
    const dispose = vi.spyOn(texture, "dispose");
    await r.set(false);
    expect(dispose).toHaveBeenCalledOnce();
    await r.set(true);
    expect(fetch).toHaveBeenCalledTimes(2);
    const flat = createRelief(() => [], state, false);
    await flat.set(true);
    expect(state).toHaveBeenLastCalledWith("failed");
    expect(fetch).toHaveBeenCalledTimes(2);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("refreshes the sampler held by a cached shader after re-enabling relief", async () => {
  const { shade, reliefTexture } = await import("../src/globe/relief");
  const mat = new MeshBasicMaterial();
  const first = reliefTexture(new Uint8Array(512 ** 2));
  const second = reliefTexture(new Uint8Array(512 ** 2));
  shade(mat, first);
  const shader = {
    uniforms: {} as Record<string, { value: unknown }>,
    vertexShader: "",
    fragmentShader: "",
  };
  mat.onBeforeCompile(
    shader as Parameters<typeof mat.onBeforeCompile>[0],
    {} as Parameters<typeof mat.onBeforeCompile>[1],
  );
  shade(mat, null);
  shader.uniforms = {};
  mat.onBeforeCompile(
    shader as Parameters<typeof mat.onBeforeCompile>[0],
    {} as Parameters<typeof mat.onBeforeCompile>[1],
  );
  expect(shader.uniforms.reliefMap.value).toBeNull();
  shade(mat, second);
  expect(shader.uniforms.reliefMap.value).toBe(second);
});
