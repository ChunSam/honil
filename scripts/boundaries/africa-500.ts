import { auditRegion } from "./regional.ts";
import { africaKey } from "./africa.ts";
await auditRegion(2, 6, [-30, -40, 62, 38], africaKey, "-replay");
