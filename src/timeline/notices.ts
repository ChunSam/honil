import { formatYear } from "./year";
import type { PlayState } from "./playback";
export function playNotice(state: PlayState, target: number, current: number) {
  if (state === "error")
    return (
      formatYear(target) +
      " 지도를 불러오지 못했어요. 연결을 확인한 뒤 재시도하세요."
    );
  if (state === "completed") return formatYear(current) + " 재생 완료";
  if (state === "paused") return formatYear(current) + " 일시정지";
  return "";
}
