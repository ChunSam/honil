import { auditRegion } from "./regional.ts";
import { africaKey } from "./africa.ts";
import { europeKey } from "./europe.ts";
import { regionalLedger } from "./regional-ledger.ts";
await auditRegion(3, 6, [-30, -40, 62, 38], africaKey, "-replay");
await regionalLedger("3-africa-replay");
await auditRegion(3, 5, [-16, 30, 52, 76], europeKey, "-replay");
await regionalLedger("3-europe-replay");
