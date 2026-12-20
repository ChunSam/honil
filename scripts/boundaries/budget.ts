import process from "node:process";
import { setTimeout as sleep } from "node:timers/promises";

// Cooperative pacing for local audits. Account for file I/O and existing waits.
export function restMs(cpuMs: number, elapsedMs: number) {
  return Math.max(0, Math.ceil(2 * cpuMs - elapsedMs));
}
export function shouldPace(args: readonly string[]) {
  return !args.includes("--full-speed") || args.includes("--quiet-audit");
}

export function auditBudget() {
  const enabled = shouldPace(process.argv);
  let cpu = process.cpuUsage(),
    start = performance.now();
  return async () => {
    if (!enabled || performance.now() - start < 50) return;
    const { user, system } = process.cpuUsage(cpu);
    const wait = restMs((user + system) / 1000, performance.now() - start);
    if (wait) await sleep(wait);
    cpu = process.cpuUsage();
    start = performance.now();
  };
}
