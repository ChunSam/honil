export type CaptureFrame = { key: string; bytes: Uint8Array };
export function packFrames(frames: CaptureFrame[]) {
  if (!frames.length || frames.length > 16) throw Error("Frame count");
  const header = new TextEncoder().encode(
    JSON.stringify(frames.map(({ key, bytes }) => [key, bytes.length])) + "\n",
  );
  const packet = new Uint8Array(
    frames.reduce((n, f) => n + f.bytes.length, header.length),
  );
  packet.set(header);
  let pos = header.length;
  for (const { bytes } of frames) {
    packet.set(bytes, pos);
    pos += bytes.length;
  }
  return packet;
}
export function unpackFrames(packet: Uint8Array): CaptureFrame[] {
  const end = packet.indexOf(10);
  if (end < 1 || end > 2048) throw Error("Header");
  const header = JSON.parse(new TextDecoder().decode(packet.subarray(0, end)));
  if (!Array.isArray(header) || !header.length || header.length > 16)
    throw Error("Frame count");
  let pos = end + 1;
  const keys = new Set();
  const frames = header.map(([key, size]) => {
    if (
      typeof key !== "string" ||
      keys.has(key) ||
      !Number.isInteger(size) ||
      size < 2 ||
      size > 900000
    )
      throw Error("Invalid frame");
    keys.add(key);
    const bytes = packet.subarray(pos, pos + size);
    pos += size;
    return { key, bytes };
  });
  if (pos !== packet.length) throw Error("Frame length");
  return frames;
}
