# East Asia 500–999 · B06 Zhoushan preview only

[Baseline](pre-east-500/2-east-asia.json) · [61 owners](pre-east-500/2-east-asia-coast.csv) · [Exact proposals](zhoushan-medieval-draft.json) · [Common preview](zhoushan-medieval.png)

The scan covers 105 states, 136,771 references, 1,350 parts, 27,100 shore edges and 964 windows. Retain 20,891 exposures and 2,292 overlapping edge observations including repeats. Further B06 research and overlap review pending. This request covers only component 1050. Modern Natural Earth geometry approximates the island. Gold in the left panel indicates 88.383419 km² of uncovered land. The right shows the proposed fill. The before and after intersections match across all eight first states.

Use [Dinghai yearbook](https://zsdag.zhoushan.gov.cn/attach/0/10dh-2/%E5%AE%9A%E6%B5%B7%E5%B9%B4%E9%89%B42017%282%29.pdf#page=125), [Zhoushan yearbook](https://zjjcmspublic.oss-cn-hangzhou-zwynet-d01-a.internet.cloud.zj.gov.cn/jcms_files/jcms1/web2476/site/attach/0/4nj-1-2/%E8%88%9F%E5%B1%B1%E5%B9%B4%E9%89%B4%EF%BC%882022%EF%BC%89.pdf#page=68) and [dynasty chronology](https://www.metmuseum.org/de/toah/ht/06/eac.html). Local administrative continuity and original partial coverage support a confidence 2 display approximation. The chronology cannot establish precise coastlines or annual control. Only whole source intervals within the selected regimes are eligible. Hold 501–509, 546–560, 587–591, 617–625, 900–910 and 970–979 for transitions. Split Tang at 676 because row 2431 changes part from 2 to 3 after merging. The age boundary at 500 is independent from the prior Qi decision.

- qi-500-zhoushan, Southern Qi 500
- liang-510-zhoushan, Liang 510–545
- chen-561-zhoushan, Chen 561–586
- sui-592-zhoushan, Sui 592–616
- tang-626-zhoushan, Tang 626–675
- tang-676-zhoushan, Tang 676–899
- wuyue-911-zhoushan, Wuyue 911–969
- song-980-zhoushan, Song 980–999

Run east-500.ts, regional-ledger.ts --batch=2,0, east-500-scan.mjs then format the draft. Run east-ce-check.ts --medieval --preview and zhoushan-medieval-preview.mjs. 97 applications passed both endpoints, direct union, unchanged siblings, no other owner intersection, no self-crossing, zero residual missing area. Build check excluded eight drafts. 822 tests, typecheck, lint, format and validations passed with six prior warnings. Development browser at zoom 0.08 checked 500 before and after, 675 and 676 including a longitude shift at 676, 900 exclusion and 980 with Song selection and source link. Remaining direct views await approval. Recheck all windows after promotion.
