import clip, { type Polygon } from "polygon-clipping";
export function connectedGap(gap: Polygon, poly: Polygon, union = clip.union) {
  try {
    return union(gap, poly).length === 1;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith("Unable to complete output ring starting at ")
    )
      return null;
    throw error;
  }
}
