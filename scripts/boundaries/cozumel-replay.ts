import { auditRegion } from "./regional.ts";
import { americaKey } from "./america.ts";
import { regionalLedger } from "./regional-ledger.ts";
await auditRegion(3, 7, [-179, 6, -29, 72], americaKey, "-replay");
await regionalLedger("3-north-america-caribbean-replay");
