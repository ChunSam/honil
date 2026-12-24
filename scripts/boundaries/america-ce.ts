import { auditRegion } from "./regional.ts";
import { americaKey } from "./america.ts";
await auditRegion(1, 7, [-179, 6, -29, 72], americaKey);
