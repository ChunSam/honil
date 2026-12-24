// Yield between groups of four frames even on slower machines.
export const frameDelay = (elapsed: number) => Math.max(50, 150 - elapsed);

export async function runCapture(
  batch: (register: (dispose: () => void) => void) => Promise<boolean>,
  restart?: () => void,
) {
  for (;;) {
    let dispose: (() => void) | undefined;
    try {
      if (
        !(await batch((fn) => {
          dispose = fn;
        }))
      )
        return;
    } finally {
      dispose?.();
    }
    if (restart) return restart();
  }
}
