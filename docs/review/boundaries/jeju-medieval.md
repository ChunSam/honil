# B06 East Asia 500–999 · Jeju preview

[Exact drafts](jeju-medieval-draft.json) · [Shared preview](jeju-medieval.png). Component 3747 on the pinned Natural Earth coast. Gold on the left shows missing land after existing display fitting. The right fills 15.14546 km² on the main island only. No new dependencies or owner reassignment.

- tamna-500-jeju · 500–681 · Q28057 · confidence 2
- silla-748-jeju · 748–935 · Q715257 · confidence 1
- tamna-936-jeju · 936–999 · Q28057 · confidence 2

[AKS Tamna](https://encykorea.aks.ac.kr/Article/E0058815), [Samguk Sagi commentary](https://db.history.go.kr/ancient/level.do?levelId=sg_006r_0020_0250) and [local chronology](https://encykorea.aks.ac.kr/Article/E0012140) distinguish local organisation, tributary relations and formal incorporation. Preserve the source colour including Unified Silla without implying direct government. All dates are display bounds. Hold all 16 empty states from 682 through 747 pending a separate decision about attribution. No precision claim for the historic shoreline.

Run jeju-scan.mjs and format the draft. Run east-ce-check.ts --jeju --preview and jeju-medieval-preview.mjs. 89 applications passed, zero uncovered area, no overlap, no other component changes. First state intersections identical across the three recipes. Dev browser at 0.08 checked 500, 682 exclusion, 748 rotated to 127.25 and 936. Production check excluded all three drafts. 824 tests and checks passed.
