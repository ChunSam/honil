import { auditRegion } from "./regional.ts";
import { europeKey } from "./europe.ts";

await auditRegion(2, 5, [-16, 30, 52, 76], europeKey, "-replay");
