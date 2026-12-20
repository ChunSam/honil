import { auditRegion } from "./regional.ts";
import { westKey } from "./west.ts";
import { regionalLedger } from "./regional-ledger.ts";
await auditRegion(3, 4, [20, 6, 66, 49], westKey, "-aegean");
await regionalLedger("3-west-asia-aegean");
