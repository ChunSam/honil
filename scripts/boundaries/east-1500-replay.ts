import { auditRegion } from "./regional.ts";
import { studyKeys } from "./batch-scope.ts";
import { regionalLedger } from "./regional-ledger.ts";
await auditRegion(4, 0, [96, 17, 153, 58], studyKeys[0], "-replay");
await regionalLedger("4-east-asia-replay");
