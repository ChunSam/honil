import { auditRegion } from "./regional.ts";
import { africaKey } from "./africa.ts";
import { regionalLedger } from "./regional-ledger.ts";
await auditRegion(3, 6, [-30, -40, 62, 38], africaKey, "-atlantic");
await regionalLedger("3-africa-atlantic");
