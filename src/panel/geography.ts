import { landforms, mountainSource } from "../data/landforms";
import {
  riverNote,
  cityLabel,
  type Geography,
  type Location,
} from "../data/geography";
import type { Layers } from "../data/layers";
import type { Names } from "../data/names";
import { formatYear } from "../timeline/year";
export function setupGeographyDetail(
  data: () => Geography,
  year: () => number,
  mode: () => Layers["names"],
  names: Names,
) {
  const dialog = document.querySelector<HTMLDialogElement>(".geo-detail")!;
  dialog.onkeydown = (e) => {
    if (e.key === "Escape") e.stopPropagation();
  };
  dialog.querySelector("button")!.onclick = () => dialog.close();
  const body = dialog.querySelector("section")!;
  function paragraph(text: string) {
    const p = document.createElement("p");
    p.textContent = text;
    body.append(p);
  }
  function link(text: string, url: string) {
    const a = document.createElement("a");
    a.textContent = text + " ↗";
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    body.append(a);
  }
  return (item: Location) => {
    body.replaceChildren();
    const heading = dialog.querySelector("h2")!;
    const form = landforms.find((f) => f.id === item.id);
    if (form) {
      heading.textContent = form.symbol + " " + form.ko;
      paragraph(form.kind + " · " + form.region + " · 현대 지형 참고");
      paragraph(form.note);
      link("한국민족문화대백과사전", form.source);
      if (form.kind !== "고개") link("기상청 산악예보 지점", mountainSource);
      else
        link("문경새재 일대", "https://encykorea.aks.ac.kr/Article/E0019398");
      dialog.showModal();
      return;
    }
    const city = data().cities.find((c) => c.id === item.id);
    if (city) {
      const { title, name, roles } = cityLabel(
        city,
        data().dates,
        year(),
        mode(),
      );
      heading.textContent = title;
      paragraph(
        [
          formatYear(year()),
          city.region,
          ...roles.map((r) => (names[r.polity] ?? "백제") + " " + r.role),
        ].join(" · "),
      );
      paragraph(
        name
          ? "당시 " + name.ko + " · 현대 " + city.ko
          : "이 연도에는 현대 지명을 참고로 표시합니다.",
      );
      if (name) {
        paragraph(name.note);
        link("지명 근거", name.source);
      }
      for (const role of roles) {
        paragraph(role.note);
        link("수도 근거", role.source);
      }
      paragraph(city.note);
      link("현대 위치 출처", city.source);
    } else {
      heading.textContent = item.ko;
      paragraph(item.region + " · " + riverNote);
      link("Natural Earth · 원본 자료", item.source);
      const inlet = data().rivers.find((r) => r.id === item.id)?.estuary;
      if (inlet) {
        paragraph("현대 해안선을 기준으로 하구를 표시합니다.");
        if (inlet.links.length)
          paragraph(
            "하천 끝과 해안선 사이에는 지도 표시용 연결선을 추가했습니다.",
          );
        link("Natural Earth · 해안선", inlet.source);
      }
    }
    dialog.showModal();
  };
}
