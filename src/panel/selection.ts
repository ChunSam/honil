import { profileFor } from "../data/profiles";
import { displayName, type Names } from "../data/names";
import type { PolityFeature } from "../data/loader";
import { formatYear } from "../timeline/year";

type Row = PolityFeature["properties"];

export function selectionInEpoch(selected: Row | null, rows: Row[]) {
  if (!selected) return null;
  const matches = rows.filter(
    (row) => row.id === selected.id && !!row.group === !!selected.group,
  );

  const same = matches.find(
    (row) =>
      row.name === selected.name &&
      row.from === selected.from &&
      row.to === selected.to,
  );
  return {
    row:
      same ??
      matches.find((r) => r.name === selected.name) ??
      matches[0] ??
      selected,
    present: matches.length > 0,
  };
}

export function spanText(row: Row) {
  const gap =
    row.id === "Q28208" && row.polityFrom === 922 && row.polityTo === 1394
      ? " (1260년 ~ 1362년에는 고려가 별도로 표시되지 않습니다.)"
      : "";
  return {
    lifespan: `${profileFor(row.id) ? "지도 자료 범위" : "존속 기간"}: ${formatYear(row.polityFrom)} ~ ${formatYear(row.polityTo)}${gap}`,
    border: `이 경계: ${formatYear(row.from)} ~ ${formatYear(row.to)}`,
  };
}

export function confidenceText(level: number) {
  return ["", "추정", "보통", "확실"][level];
}

export function sourceUrl(value: string) {
  if (!URL.canParse(value)) return;
  const url = new URL(value);
  if (url.protocol === "https:" || url.protocol === "http:") return url.href;
}

export function membershipText(name: string) {
  return name.endsWith("시대")
    ? name + "에 속해요."
    : "기본 지도에서는 ‘" + name + "’으로 함께 묶여 있어요.";
}

export function overlapNotes(row: Row, names: Names) {
  return (row.overlaps ?? []).map(({ id, name, relabel }) => {
    const label = relabel ? name : displayName(id, name, names);
    if (row.source !== "overlay")
      return `이 지도는 겹치는 부분을 혼일이 따로 그린 경계(${label})로 보여 줘요.`;
    const final = (label.charCodeAt(label.length - 1) - 0xac00) % 28;
    const particle = final > 0 && final !== 8 ? "으로" : "로";
    return `기본 지도(Cliopatria)에서는 이 지역 일부를 ${label}${particle} 그려요.`;
  });
}
