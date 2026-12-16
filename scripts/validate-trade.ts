import { trade, validateTrade } from "../src/data/trade.ts";
validateTrade(trade);
console.log("Validated trade routes", trade.routes.length);
