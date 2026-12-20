// The camera can have the requested geographic position one tick before
// the orbit controls point it at the globe centre.
export function assertCameraAxis(position: number[], forward: number[]) {
  const length = Math.hypot(...position);
  if (
    !length ||
    forward.length !== 3 ||
    !position.every((x, i) => Math.abs(x / length + forward[i]) < 1e-9)
  )
    throw Error("Off-axis camera");
}
