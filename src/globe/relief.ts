import {
  DataTexture,
  LinearFilter,
  RedFormat,
  type MeshBasicMaterial,
} from "three";

export function reliefTexture(bytes: Uint8Array) {
  if (bytes.length !== 512 * 512) throw Error("Invalid relief size");
  const t = new DataTexture(bytes, 512, 512, RedFormat);
  t.magFilter = LinearFilter;
  t.minFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
}

// Three can reuse an earlier compiled program after a layer toggle.
const uniforms = new WeakMap<
  MeshBasicMaterial,
  { value: DataTexture | null }
>();
export function shade(mat: MeshBasicMaterial, texture: DataTexture | null) {
  const uniform = uniforms.get(mat) ?? { value: null };
  uniform.value = texture;
  uniforms.set(mat, uniform);
  mat.customProgramCacheKey = () => (texture ? "honil-relief-v1" : "flat");
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.reliefMap = uniform;
    if (!texture) return;
    shader.vertexShader =
      "varying vec3 reliefPos;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nreliefPos=position;",
      );
    shader.fragmentShader =
      "varying vec3 reliefPos;\nuniform sampler2D reliefMap;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
 vec3 p=normalize(reliefPos);
 if(p.y>0.58 && p.y<0.62 && p.x>0.6 && p.z<0.0) {
 vec2 area=vec2(degrees(atan(p.x,p.z))-127.0,38.0-degrees(asin(p.y)))*0.5;
 float h=texture2D(reliefMap,area).r - 128.0/255.0;
 diffuseColor.rgb*=1.0+1.25*h;
 }`,
      );
  };
  mat.needsUpdate = true;
}

export function createRelief(
  materials: () => MeshBasicMaterial[],
  status: (value: "off" | "loading" | "ready" | "failed") => void,
  supported: boolean,
) {
  let bytes: Uint8Array | undefined;
  let active: DataTexture | null = null;
  let request: AbortController | undefined;
  async function set(on: boolean) {
    if (!on) {
      request?.abort();
      request = undefined;
      if (active) {
        for (const mat of materials()) shade(mat, null);
        active.dispose();
        active = null;
      }
      status("off");
      return;
    }
    if (!supported) return status("failed");
    if (active || request) return;
    const controller = new AbortController();
    request = controller;
    status("loading");
    try {
      if (!bytes) {
        const response = await fetch(
          import.meta.env.BASE_URL + "data/relief-v1.bin",
          { signal: controller.signal },
        );
        if (!response.ok) throw Error("Terrain unavailable");
        const data = new Uint8Array(await response.arrayBuffer());
        if (controller.signal.aborted) return;
        active = reliefTexture(data);
        bytes = data;
      } else active = reliefTexture(bytes);
      for (const mat of materials()) shade(mat, active);
      status("ready");
    } catch {
      if (!controller.signal.aborted) status("failed");
    } finally {
      if (request === controller) request = undefined;
    }
  }
  return { set, texture: () => active };
}
