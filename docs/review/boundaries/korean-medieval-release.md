# B06 East Asia 500–999 · four Korean coasts in production

After preview f1034f96 the user approved [all twelve entries](korean-medieval.md). Only their reviewed flags changed. The production date test failed before promotion and passed afterward. CI now runs east-ce-check.ts for --geoje, --namhae, --jindo and --ganghwa. Each target passed 35 applications with zero residual gap. Tests (834), typecheck, lint, formatting and validators passed with six earlier unsupportedShare warnings. After build:data and build the bundle check found 171 approved corrections and no drafts. The preceding offshore comparison still passed.

Production browser at 0.08 compared Geoje 756/757 and 982/983, Namhae 891/892, Jindo 946/947 and Ganghwa 993/994 and 995/996. Picked the south tip of Geoje in 757, Namhae in 891, Jindo in 947 and Ganghwa in 994, with the intended owner and all four source links. Rotated Ganghwa in 994 and offset Geoje in 891. Direct checks of other views await B09. The blank islands on the [separate overlays](pre-korean/goryeo-research.md) are outside these approved partial fixes.

Run east-500.ts, regional-ledger.ts --batch=2,0, east-500-contacts.mjs, east-500-windows.mjs and east-500-diff.ts --korean against [the baseline](pre-korean/2-east-asia.json).

Of 101,220 window observations, 140 target gaps closed, lowering partial exposures from 20,338 to 20,198. In 70 neighboring observations on land indices 2978 and 5868, re-clipping changed numerical metrics by less than 1e-11. Run korean-neighbors.mjs to verify the symmetric difference intersects neither mask across all 35 states. It found zero changed area. The remaining 101,010 result objects matched exactly. Maximum other shore run drift was 1.05e-12 or less. The earlier Japan comparison also passed.
