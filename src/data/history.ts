import type { HistoryEvent } from "./events";
import { historyCamera } from "../globe/camera";
import type { Milestone } from "../../scripts/history/validate";
import profiles from "../../data-src/profiles.json";
import { profileFor } from "./profiles";
import { formatYear } from "../timeline/year";
export type { Milestone };

export function milestones(rows: Milestone[], id: string) {
  const profile = profileFor(id);
  return profile
    ? rows.filter(
        (r) =>
          r.reviewed === true &&
          r.polity === profile.id &&
          profile.sources.some((s) => s.url === r.source),
      )
    : [];
}
export function when(r: Milestone) {
  if (r.from === null || r.to === null) return "연도 미상";
  const date =
    formatYear(r.from) + (r.to === r.from ? "" : " ~ " + formatYear(r.to));
  return (
    date +
    (r.precision === "traditional"
      ? " (건국 전승)"
      : r.precision === "approximate"
        ? " 무렵"
        : "")
  );
}

export function findHistories(query: string) {
  const key = query.replace(/\s/g, "");
  return key
    ? profiles.filter(
        (p) =>
          p.name_ko.includes(key) ||
          (p.id === "Q28456" && "통일신라".includes(key)),
      )
    : [];
}
// The early Joseon supplements have a separate Jeju account with the same polity ID.
export function regionalAccount(row: { id: string; overlayId?: string }) {
  return (
    row.overlayId === "joseon-1392-jeju" || row.overlayId === "joseon-1449-jeju"
  );
}

export function historyFeature<
  T extends { properties: { id: string; group?: unknown; overlayId?: string } },
>(id: string, features: T[]) {
  const p = profileFor(id);
  if (!p) return;
  return (
    features.find(
      (f) =>
        !f.properties.group &&
        f.properties.id === id &&
        !regionalAccount(f.properties),
    ) ??
    features.find((f) => !f.properties.group && f.properties.id === id) ??
    features.find(
      (f) => !f.properties.group && profileFor(f.properties.id) === p,
    )
  );
}

import type { Theory } from "./theories";
type Relationship = {
  kind: "identity" | "succession" | "frontier";
  from: string;
  to: string;
  precision: "year" | "undated";
  year: number | null;
  evidence: string[];
  interpretations: Theory[];
  label: string;
};

// Only these reviewed links can be assembled. Never infer a border from a link.
export function relationships(
  rows: Milestone[],
  id: string,
  theories: Theory[],
) {
  const links: Relationship[] = [];
  const key = profileFor(id)?.id;
  const entry = (country: string, name: string, year: number) =>
    milestones(rows, country).find(
      (r) => r.id === name && r.from === year && r.precision === "year",
    );
  const silla = entry("Q28456", "unification", 676);
  if (key === "Q28456" && silla) {
    links.push({
      kind: "identity",
      from: key,
      to: "Q715257",
      precision: "undated",
      year: null,
      evidence: [silla.source],
      interpretations: [],
      label: "지도 이름 · 신라와 통일신라는 같은 연표를 사용합니다.",
    });
    const interpretations = theories.filter(
      (t) =>
        t.group === "silla-north" &&
        t.from <= 676 &&
        t.to >= 676 &&
        t.sources[0]?.url.startsWith("https://"),
    );
    if (new Set(interpretations.map((t) => t.id)).size >= 2)
      links.push({
        kind: "frontier",
        from: key,
        to: "silla-north",
        precision: "year",
        year: 676,
        evidence: [silla.source],
        interpretations,
        label: "676년 신라 북쪽 경계에 대한 학설",
      });
  }
  const end = entry("Q28208", "goryeo-end", 1392),
    start = entry("Q28179", "joseon-start", 1392);
  if (
    end &&
    start &&
    (key === end.polity || key === start.polity) &&
    end.event === "founding-of-joseon" &&
    start.event === end.event
  )
    links.push({
      kind: "succession",
      from: end.polity,
      to: start.polity,
      precision: "year",
      year: 1392,
      evidence: [end.source, start.source],
      interpretations: [],
      label: "1392년 왕조 교체 · 고려 → 조선",
    });
  return links;
}

export function milestoneCamera(entry: Milestone, events: HistoryEvent[]) {
  if (!entry.reviewed || entry.precision !== "year" || !entry.event)
    return null;
  const match = events.find(
    (e) => e.id === entry.event && e.year === entry.from,
  );
  return match?.sources.some((s) => s.url.startsWith("https://"))
    ? historyCamera(match)
    : null;
}

export function playbackYears(
  rows: Milestone[],
  entry: Milestone,
): [number, number] | undefined {
  const series = milestones(rows, entry.polity);
  const index = series.indexOf(entry);
  if (index < 0 || entry.from === null || entry.precision !== "year") return;
  const next = series[index + 1];
  if (
    next?.precision === "year" &&
    next.from !== null &&
    next.from > entry.from
  )
    return [entry.from, next.from];
}
