import fs from "node:fs";
import { format } from "prettier";
const raw =
  "https://github.com/Seshat-Global-History-Databank/cliopatria/blob/04b4e06bb4cce4f4834a057efbd23d4453619256/cliopatria.geojson.zip";
const settings = {
  Q252323: [
    "denia",
    "https://www.treccani.it/enciclopedia/mugiahid-al-amiri/",
    "1015년 사르데냐 원정과 현지 세력의 범위가 겹치는 곳은 현지 세력을 우선 표시합니다. 당시의 점령 범위와 기간은 불확실합니다.",
  ],
  Q12548: [
    "empire",
    "https://sourcebooks.web.fordham.edu/source/goldenbull.asp",
    "신성 로마 제국의 외곽과 다른 세력의 범위가 겹치는 곳은 개별 세력을 우선 표시합니다. 제국 내 지위와 실제 관할 경계는 불확실합니다.",
  ],
  Q70972: [
    "provence",
    "https://archives.vaucluse.fr/fileadmin/Minisites/Archives/00_AD_PDF_DOCX_XLS_PPT/A_accueil/a_lire/miscellanees_histoire.pdf#page=4",
    "프랑스 왕국과 오랑주·콩타 브네생의 원자료가 겹치는 곳은 두 지역을 우선 표시합니다. 세부 경계는 불확실합니다.",
  ],
};
const rules = JSON.parse(
  fs.readFileSync("coverage/boundaries/3-europe/trial.json"),
).map(({ start, end, row, trim, part, keep }) => {
  const [label, source, note_ko] = settings[trim];
  return {
    id: "contact-" + label + "-" + start,
    start,
    end,
    row,
    trim,
    part,
    keep: keep.map(([row, id, part]) => ({ row, id, part })),
    reviewed: false,
    confidence: 1,
    source,
    note_ko,
  };
});
fs.writeFileSync(
  "data-src/european-contacts.json",
  await format(JSON.stringify({ raw, rules }), { parser: "json" }),
  { flag: "wx" },
);
