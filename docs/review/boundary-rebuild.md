# 혼일 1.0 출시 전 전 시대·전 국가 경계 재작업 계획

**상태 — B01~B05 승인, 기원전 동아시아·동남아시아·남아시아·중앙북아시아·서아시아·유럽·아프리카·북미·카리브 B06~B09 보류 이월 승인, 남미·오세아니아·태평양·극지·원격 도서 자료 공백 이월 승인, 서기 1~499년 북미·카리브까지 B06~B09 보류 이월 승인, 남미 자료 공백 이월 승인, 오세아니아·태평양 자료 공백 이월 승인, 극지·원격 도서 자료 공백 이월 승인, 500~999년 동아시아 B06~B09 보류 이월 승인, 동남아시아 B06~B09 보류 이월 승인, 남아시아 B06~B09 보류 이월 승인, 중앙북아시아 B06~B09 보류 이월 승인, 서아시아 B06~B09 보류 이월 승인, 유럽 B06~B09 보류 이월 승인, 아프리카 B06~B09 보류 이월 승인, 북미·카리브 B06~B09 보류 이월 승인, 남미 B06~B09 보류 이월 승인, 오세아니아·태평양 자료 공백 이월 승인, 극지·원격 도서 자료 공백 이월 승인, 1000~1499년 동아시아 B06~B09 이월 승인, 동남아시아 B06~B09 이월 승인, 남아시아 B06 이월 승인, 남아시아 B06~B09 이월 승인, 중앙북아시아 B06~B09 이월 승인, 서아시아 B06~B09 이월 승인, 유럽 B06~B09 이월 승인, 아프리카 B06~B09 이월 승인, 북미·카리브 B06~B09 이월 승인, 남미 B06~B09 이월 승인, 오세아니아·태평양 B06~B09 해당 없음 승인, 극지·원격 도서 B06~B09 이월 승인, 1500~1799년 동아시아 B08까지 이월 승인. 2026-12-20 계획 개정 후 R1~R4와 B10~B12 기술 승인(2026-12-23, 커밋 b3a0570). 2026-12-24 사용자가 독일 조각 `nazi-germany-raster-1936`과 배포를 승인**
[전체 계획](../PLAN.md) · [이전 좌표·겹침·렌더링 검사](full-borders.md) · [출시 후보 기준](readiness.md)

## 2026-12-20 개정 — 남은 작업의 진행 방식

사용자 승인으로 남은 작업 방식을 바꾼다. 이 절이 아래 본문보다 우선한다. 이미 승인된 묶음은 다시 열지 않는다.

**이유.** 500~1499년 22개 묶음에 활동 시간 약 35시간이 들었다(산출물 저장 시각으로 추정, 45분 넘는 공백은 45분으로 계산). B06 42%, B07 2%, B08 15%, B09 41%였다. 같은 방식이면 남은 43개 묶음에 70~77시간과 별도 리뷰 173회가 더 필요하다. 이 기간 B09 기록에서 찾은 지도 결함은 500~999년 동아시아의 고려 점선 1건이다.

1. **순서.** R1 1800~1913년, R2 1946~2024년, R3 1914~1945년, R4 1500~1799년 순이다. R1은 1818년 지중해와 세토내해 제보 화면부터 시작한다. R4에서 동아시아는 승인된 B06~B08 결과를 재사용하고 새 B09 기준만 적용한다.
2. **한 시대를 한 번에.** 11개 지역의 해안·내륙·섬을 함께 자동 검사해 결함 목록 하나를 만든다. 지역별 보고서와 지역별 승인은 만들지 않는다.
3. **수정 기준.** 최대 확대(고도 0.08, 1366×800, 기기 배율 1)에서 폭 3픽셀 이상 보이는 빈 띠, 겹침, 바다 침범과 잘못된 귀속을 고친다. 잘못된 나라가 선택되는 섬과 제보 화면의 결함은 크기와 관계없이 다룬다. 기준 미만은 건수와 최대 크기만 남긴다. (2026-12-21 사용자 결정) 여러 나라에 닿은 빈 띠와 한 나라에 닿은 두께 12~40 km 빈 땅은 귀속 근거가 없으면 칠하지 않고 건수·위치를 "알려진 한계"로 공개한다. (2027-01-01 작업 9-12에서 바꿈) 여러 나라 사이의 폭 12 km 미만 빈 땅과 한 나라와 바다 사이의 폭 20 km 미만 빈 땅은 나누어 칠한다. 기록은 [coasts.md](coasts.md)에 있다.
4. **좌표 검사는 전수 유지.** 겹침, 닫히지 않은 고리, 소유자 변경, 누락 참조를 모든 상태에서 검사한다.
5. **촬영 범위.** 바뀐 나라마다 전체 화면 1장과 바뀐 곳의 전후 화면, 고정 회귀 화면, 시대별 무작위 표본 200곳을 찍는다. 표본은 고정 난수로 뽑아 목록을 남긴다. 그리기 공통 코드를 바꾸거나 표본에서 새 결함이 나오면 해당 유형을 쓰는 모든 나라로 넓힌다.
6. **리뷰.** R1~R4마다 새 독립 리뷰 세션 1회, B10~B12를 묶은 최종 리뷰 1회로 한다. 수정 요청이 나오면 재심한다. 승인 전에는 다음 시대로 넘어가지 않는다.
7. **근거 부족.** 근거 없는 내륙 국경과 귀속은 임의로 고치지 않고 "알려진 한계"로 공개한다. 보류만으로 1.0을 막지 않는다. 재구축 실적에도 넣지 않는다.

출처, 신뢰도, 초안과 배포 자료 분리 규칙은 그대로다. R1이 끝나면 실제 시간과 놓친 결함을 기록하고 남은 시간을 다시 계산한다. 표본 검사로 작은 틈이나 드문 화면 오류를 놓칠 수 있으며 최종 보고서에 이 한계를 밝힌다.

- [x] **R1** 1800~1913년 전 지역 — 2026-12-21 세 번째 독립 재심에서 기술 승인, 같은 날 사용자가 섬 묶음 33개를 승인(`reviewed: true`). 보고서는 `docs/review/boundaries/r1/report.md`.
  - **실제 시간.** 2026-12-20 13:05~2026-12-21 14:51, 벽시계 약 26시간. 커밋 간격에 45분 상한 규칙을 적용하면 약 8시간이지만, 커밋 사이에 25~55분짜리 빌드(해안 맞춤 24분, 우회 26분, 보충 조각 55분, 기간 틈 검사 20분)가 여러 번 돌아 실제 활동은 15~20시간으로 본다. 독립 리뷰는 최초 1회와 재심 3회였다.
  - **처음 놓친 결함.** (1) 보충 조각의 고리 방향이 거꾸로라 지구 거의 전체가 한 색으로 칠해졌다. 면적 검사는 통과했고 화면에서만 보였다. (2) 타일 모서리에서 잘린 땅을 좁은 띠로 오인해 이라크·캐나다 서부·사헬·아라비아 내륙에 조각을 붙였다. (3) 보고서 편집 중 링크와 제목을 깨뜨렸다. (4) 사용자 승인 범위를 넘는 항목을 "알려진 한계"로 적었다가 사용자 결정으로 되돌렸다.
  - **재계산.** 해안 맞춤·우회·보충 조각·기간 틈 검사 도구가 이제 있으므로 시대당 빌드 약 2시간에 수정과 리뷰를 더한다. R2 약 1일, R3 약 0.5~1일, R4 약 1.5~2일(동아시아 재사용), 최종 리뷰 0.5일로 남은 합계 약 4~5일이다. 리뷰 전에 넓은 화면 촬영과 고리 방향 검사를 먼저 돌려 (1)·(2) 유형을 줄인다.
- [x] **R2** 1946~2024년 전 지역 — 2026-12-21 첫 독립 리뷰에서 기술 승인(커밋 6cfdd8a). 2026-12-21 사용자 승인. 걸린 시간 약 5시간(빌드 2시간 포함).
- [x] **R3** 1914~1945년 전 지역 — 2026-12-22 독립 재심에서 기술 승인(커밋 64992ba). 첫 리뷰가 1944년 낙소스섬이 비는 결함을 찾아 고쳤다. 1936~1944년 독일 조각 처리안은 이 수정으로 내용이 바뀌어 2026-12-24 최종 확인 때 사용자가 다시 승인했다. 2026-12-22 사용자가 이후 작업은 중간 승인 없이 끝까지 진행하고 최종 확인만 하겠다고 했다. 보고서는 `docs/review/boundaries/r3/report.md`.
- [x] **R4** 1500~1799년 전 지역 — 2026-12-23 세 번째 독립 리뷰에서 기술 승인(커밋 7226c97). 사용자는 최종 확인 때 본다. 보고서는 `docs/review/boundaries/r4/report.md`.
  - **실제 시간.** R3 승인 커밋(2026-12-22 14:25)부터 승인(2026-12-23 18:46 무렵)까지 벽시계 약 28시간. 독립 리뷰는 최초 1회와 재심 2회였다.
  - **처음 놓친 결함.** (1) 해안 맞춤이 원본에서 빈 섬까지 칠했는데 보고서는 비어 있다고 적었다. 네 시대 모두 해당했고 주인이 다른 섬 22개를 보류했다. (2) 일부 본토의 해안 맞춤이 통째로 실패해 회색으로 남았고, 한 나라 안에 검은 선이 생겼다. (3) 1757년 동인도회사 영역이 벵골 안으로 자랐다. (4) 칼라모스섬이 1820~1823년과 1828~1863년에 다른 나라 색이었다. (5) 승인된 B06 보류와 달리 홋카이도 영역이 안쪽으로 자랐다.

## 무엇을 완료로 볼 것인가

기원전 3000년부터 2024년까지 지도에 등장하는 모든 나라·세력의 외곽과 내부 경계를 시대별 근거에 맞춰 다시 구성한다. 해안에서는 국가 색이 정밀 육지 모양을 따라가야 한다. 내륙에서는 해당 시대의 경계를 뒷받침하는 지형과 사료를 사용한다. 국경에 실제로 직선이 쓰인 구간은 근거와 함께 유지한다.

각 구간의 결과를 **재구축**, **근거 대조 후 유지**, **근거 부족**, **귀속 논쟁**, **미검사**, **실패**로 구분한다. 재구축과 근거 대조 후 유지에만 완료 실적을 부여한다. 근거 대조 후 유지에는 기존 선이 적합한 이유와 대조 자료가 필요하다. 점 추가, 곡선 처리, 원본 좌표 일치, 테스트 통과만으로 재구축 판정을 내리지 않는다. 추정선과 학설별 표현은 각 근거와 표시 방법이 검토된 뒤에만 해당 표현의 검증을 마감한다. 역사적 불확실성은 계속 명시한다.

## 전수 목록과 분할 방법

이전 측정치는 선택 연도 5,024개, 기본 시기 506개, 기본·대안 학설 조합 535개, 기간 내 원본 행 12,867개, 원본 식별자 1,526개다. 병합 후 표시 식별자 1,524개와 표시 사례 45,760건은 별도 집계다. B01에서 다시 계산하고 차이를 개별 설명한다. 자료가 바뀌면 전체 목록과 영향을 받는 승인을 갱신한다.

- **기본 단위**는 원본 행 또는 오버레이 ID, 유효 시작·종료 연도, 학설 조합, 영토 구성요소, 경계 구간의 조합이다. 완전히 가려진 행도 사유와 대체 대상을 기록한다. 국명이나 현대 국가 코드만으로 합치지 않는다.
- **시대 묶음**은 기원전 3000~1년, 1~499년, 500~999년, 1000~1499년, 1500~1799년, 1800~1913년, 1914~1945년, 1946~2024년 순이다. 연도 0은 제외한다. 각 묶음 안에서 원본·사료·귀속·학설의 실제 변경일마다 다시 나눈다.
- **지역 묶음**은 동아시아, 동남아시아, 남아시아, 중앙·북아시아, 서아시아, 유럽, 아프리카, 북·중미와 카리브해, 남미, 오세아니아와 태평양, 극지·기타 원격 도서로 나눈다. 위치 기준으로 배정하고 대륙 횡단 영토와 해외 영토는 구성요소별로 연결한다. 공동 국경은 책임 묶음 하나를 정하고 양쪽 국가 목록에서 같은 구간을 참조한다.
- **작업 순서**는 1500~1799년 동아시아 B08까지 아래를 따랐고 이후는 위 개정의 R1~R4를 따른다. 기존 순서는 시대 우선, 그 안에서 위 지역 순이다. 자료가 없는 조합도 원본 대조 결과를 남긴다. 큰 묶음은 인접한 국가군으로 쪼개고 ID와 포함 대상을 작업 전에 고정한다. B06→B07→B08→B09를 한 묶음씩 반복한다. B05의 예시 지역도 해당 순서에서 다시 검사한다.
- **누락 검사**는 예상 목록과 실제 결과를 양방향으로 대조한다. 미배정·중복 책임·끊긴 참조·검사 누락은 각각 0건이어야 한다. 길이, 건수, 국가 수, 면적을 별도로 집계하고 작은 도서와 월경지도 각각 한 건으로 센다.

## 모든 단계에 적용하는 승인 절차

> 2026-12-20부터 아래의 "단계"와 "묶음"은 R1~R4와 최종 리뷰를 뜻한다. 시대 안에서 B06~B09마다 따로 승인받지 않는다.

> 2026-12-18 사용자 지시로 이번 작업의 고려 도서 8건부터 B12까지 아래 6번의 개별 사료 승인을 [위임 판정](boundaries/log.md)으로 진행한다. 별도 리뷰 승인은 단계마다 유지한다. 사용자가 마지막에 전체 결과를 확인하며 머지·배포는 별도다.

1. 직전 단계의 승인 기록과 현재 입력 해시를 확인한다. 미승인 단계 중 첫 단계만 시작한다. 변환·조회 변경은 실패하는 Vitest 사례부터 작성한다. 기준 자료와 이전 승인 빌드를 보존한다.
2. 단계별 검사를 실행한다. 데이터가 바뀌면 Node.js 26에서 `npm run build:data` 완료 후 빌드한다. 지도 변경 시 해당 연도·학설의 실제 배포용 미리보기에서 같은 카메라로 전후를 촬영하고 확대·회전·선택 결과를 남긴다. 초안은 별도의 개발 미리보기에서만 확인한다.
3. **각 단계마다 새 독립 리뷰 세션을 연다.** 반복 단계는 묶음별·단계별로 각각 연다. 구현자가 자신을 승인할 수 없다. 검토자에게 단계 ID, 대상 목록, 변경 전후 리비전 또는 전체 차이와 파일 해시, 출처, 합격 기준, 재현 명령, 원본 로그, 이미지, 실패·경고·미검사 목록을 제공한다.
4. 검토자는 변경 범위와 누락 목록을 직접 대조하고 핵심 검사를 독립 실행한다. 지도 단계에서는 제보 지점과 검토자가 별도로 고른 미제보 지점도 재현한다. 모든 경고·실패와 근거 부족 판정을 검토한다. **해당 단계·묶음·리비전에 대한 명시적 승인 전에는 다음 단계로 넘어가지 않는다.**
5. 수정 요청이 나오면 같은 단계에서 수정하고 실패 사례와 관련 회귀 검사를 다시 실행한 뒤 재심을 받는다. 세션을 열 수 없거나 판정이 없으면 대기한다. 변경으로 기존 증거가 무효가 되면 영향받은 승인부터 다시 연다. 승인 뒤에만 체크한다. 반복 단계의 상위 체크는 모든 묶음이 승인된 뒤에만 한다.
6. 새로 만들거나 실질적으로 바꾼 역사 오버레이는 `reviewed: false`, 신뢰도 2 이하로 둔다. 출처 URL과 정확한 변경 미리보기를 제시하고 **사용자가 채팅에서 해당 레시피를 명시적으로 승인한 후에만** 승격한다. 승격 후 배포용 결과를 재검사한다. 독립 기술 승인, 사용자 사료 승인, 머지·배포·태그 허가는 각각 분리한다.

실행 시 `docs/review/boundaries/` 아래에 전수 목록, 출처 대장, 구간별 판정, 검사 결과, 승인 기록을 연결한다. 대용량 화면 자료는 재현 가능한 저장 위치와 해시를 남긴다. 아래 필드를 단계별로 복제한다.

| 단계·묶음                         | 입력·결과 해시                                       | 예상·실측과 검사 명령  | 근거·전후 화면                                      | 미해결·수정·재검사                      | 별도 세션 ID·판정 원문·일시              | 상태           |
| --------------------------------- | ---------------------------------------------------- | ---------------------- | --------------------------------------------------- | --------------------------------------- | ---------------------------------------- | -------------- |
| B01~B04                           | [기록](boundaries/log.md)                            | 537개 표시 상태        | [출처](boundaries/sources.md)                       | 교차 후보 145건                         | [단계별 판정](boundaries/log.md)         | 도구 승인      |
| B05                               | [시범 결과](boundaries/pilot.md)                     | 화면 9개와 추가 검증   | 도서 6건 승인                                       | 반도 공백 추적                          | [재심](boundaries/log.md)                | 시범 승인      |
| B06 기원전 동아시아               | [16b2ae07](boundaries/east-disposition.sha256)       | 24,241개 참조          | [추가 조사](boundaries/east-decisions.md)           | 귀속 정밀도 보류                        | [b06_disposition](boundaries/log.md)     | 이월 승인      |
| B07 기원전 동아시아               | [6e548350](boundaries/frontiers.sha256)              | 47,743개 선분          | [내륙 조사](boundaries/frontiers.md)                | 37,241개 정밀도 보류                    | [b07east_review](boundaries/log.md)      | 이월 승인      |
| B08 기원전 동아시아               | [9bf575bc](boundaries/islands.sha256)                | 72,504개 섬 관측       | [겹침 수정](boundaries/islands.md)                  | 귀속 보류                               | [b08east_review](boundaries/log.md)      | 이월 승인      |
| B09 기원전 동아시아               | [4928bad1](boundaries/views.sha256)                  | 16,791장               | [화면 대조](boundaries/views.md)                    | 선 명암 B11 재확인                      | [b09east_review](boundaries/log.md)      | 이월 승인      |
| B06 기원전 동남아시아             | [c1ce20b7](boundaries/sea-coast.sha256)              | 2,678개 참조           | [해안 조사](boundaries/sea-coast.md)                | 하이난·어우락 연대 충돌                 | [b06sea_review](boundaries/log.md)       | 이월 승인      |
| B07 기원전 동남아시아             | [cea4cf05](boundaries/sea-frontiers.sha256)          | 2,678개 참조           | [내륙 조사](boundaries/sea-frontiers.md)            | 1,798개 정밀도 보류                     | [b07sea_review](boundaries/log.md)       | 이월 승인      |
| B08 기원전 동남아시아             | [e63ed151](boundaries/sea-islands.sha256)            | 102,820개 섬 관측      | [도서 조사](boundaries/sea-islands.md)              | 남아시아 겹침 28건 이관                 | [b08sea_review](boundaries/log.md)       | 이월 승인      |
| B09 기원전 동남아시아             | [7968b9eb](boundaries/sea-views.sha256)              | 3,200장                | [화면 검토](boundaries/sea-views.md)                | 인도 남부 공백·계단                     | [b09sea_review](boundaries/log.md)       | 이월 승인      |
| 동남아시아 재검사                 | [b2f02607](boundaries/south-replay.sha256)           | 3,337장                | [재촬영](boundaries/south-replay.md)                | 이전 화면 5건 B11                       | [sea_view_delta](boundaries/log.md)      | 재승인         |
| B06 기원전 남아시아               | [feee27b5](boundaries/south-coast.sha256)            | 30,403개 참조          | [해안 조사](boundaries/south-coast.md)              | 표시 수정 3건, 귀속 보류                | [b06south_review](boundaries/log.md)     | 이월 승인      |
| B07 기원전 남아시아               | [07d98312](boundaries/south-frontiers.sha256)        | 3,417개 공유 구간      | [내륙 조사](boundaries/south-frontiers.md)          | 27,011개 정밀도 보류                    | [b07south_review](boundaries/log.md)     | 이월 승인      |
| B08 기원전 남아시아               | [54e6cb63](boundaries/south-islands.sha256)          | 18,338개 섬 관측       | [도서 조사](boundaries/south-islands.md)            | 781건 귀속 보류                         | [b08south_review](boundaries/log.md)     | 이월 승인      |
| B09 기원전 남아시아               | [d0bff08a](boundaries/south-views.sha256)            | 21,987장               | [화면 검토](boundaries/south-views.md)              | 체라 인근 공백·계단                     | [b09south_review](boundaries/log.md)     | 이월 승인      |
| B06 기원전 중앙·북아시아          | [51068908](boundaries/central-coast.sha256)          | 21,454개 참조          | [해안 조사](boundaries/central-coast.md)            | 카스피해 수위·귀속 보류                 | [b06central_review](boundaries/log.md)   | 이월 승인      |
| B07 기원전 중앙·북아시아          | [cf93d6c3](boundaries/central-frontiers.sha256)      | 2,935개 공유 구간      | [내륙 조사](boundaries/central-frontiers.md)        | 21,437개 정밀도 보류                    | [b07central_review](boundaries/log.md)   | 이월 승인      |
| B08 기원전 중앙·북아시아          | [54e71aeb](boundaries/central-islands.sha256)        | 16,006개 섬 관측       | [도서 조사](boundaries/central-islands.md)          | 접점 12개 복원, 16건 귀속 보류          | [b08central_review](boundaries/log.md)   | 이월 승인      |
| B09 기원전 중앙·북아시아          | [f1bd58b6](boundaries/central-views.sha256)          | 11,413장               | [화면 검토](boundaries/central-views.md)            | 유럽 연안 공백·색 대비                  | [b09central_review](boundaries/log.md)   | 이월 승인      |
| B06 기원전 서아시아               | [8bec7bb3](boundaries/west-coast.sha256)             | 89,492개 참조          | [해안 조사](boundaries/west-coast.md)               | 표시 수정 3건, 귀속 보류                | [b06west_review](boundaries/log.md)      | 이월 승인      |
| B07 기원전 서아시아               | [4aed5bc9](boundaries/west-frontiers.sha256)         | 17,544개 공유 구간     | [내륙 조사](boundaries/west-frontiers.md)           | 81,937개 정밀도 보류                    | [b07west_review](boundaries/log.md)      | 이월 승인      |
| B08 기원전 서아시아               | [95c2e4a7](boundaries/west-islands.sha256)           | 37,418개 섬 관측       | [도서 조사](boundaries/west-islands.md)             | 크림반도 25건 해소, 두바이 보류         | [b08west_review](boundaries/log.md)      | 이월 승인      |
| B09 기원전 서아시아               | [eb2799fe](boundaries/west-views.sha256)             | 42,591장               | [화면 검토](boundaries/west-views.md)               | 키프로스·크림반도·색 대비 보류          | [b09west_review](boundaries/log.md)      | 이월 승인      |
| B06 기원전 유럽                   | [673c4305](boundaries/europe-coast.sha256)           | 66,344개 참조          | [해안 조사](boundaries/europe-coast.md)             | 로마 본섬 3건, 노출 21,710건 보류       | [b06europe_review](boundaries/log.md)    | 이월 승인      |
| B07 기원전 유럽                   | [91bd2f76](boundaries/europe-frontiers.sha256)       | 4,036개 공유 구간      | [내륙 조사](boundaries/europe-frontiers.md)         | 59,129개 정밀도 보류                    | [b07europe_review](boundaries/log.md)    | 이월 승인      |
| B08 기원전 유럽                   | [9318e5ca](boundaries/europe-islands.sha256)         | 116,282개 관측         | [섬·월경지 조사](boundaries/europe-islands.md)      | 본섬 수정 3건, 수치 차이 65건           | [b08europe_review](boundaries/log.md)    | 이월 승인      |
| B09 기원전 유럽                   | [d785d668](boundaries/europe-views.sha256)           | 39,868장               | [화면 검토](boundaries/europe-views.md)             | 해안 노출 21,620건·화면 차이 보류       | [b09europe_review](boundaries/log.md)    | 이월 승인      |
| B06 기원전 아프리카               | [f5e0f74c](boundaries/africa-coast.sha256)           | 30,617개 참조          | [해안 조사](boundaries/africa-coast.md)             | 해안 노출 7,939건 보류                  | [b06africa_review](boundaries/log.md)    | 이월 승인      |
| B07 기원전 아프리카               | [135db936](boundaries/africa-frontiers.sha256)       | 1,839개 공유 구간      | [내륙 조사](boundaries/africa-frontiers.md)         | 28,337개 정밀도 보류                    | [b07africa_review](boundaries/log.md)    | 이월 승인      |
| B08 기원전 아프리카               | [d178ab68](boundaries/africa-islands.sha256)         | 15,688개 관측          | [섬·월경지 조사](boundaries/africa-islands.md)      | 몰타 수치 차이 38건 보류                | [b08africa_review](boundaries/log.md)    | 이월 승인      |
| B09 기원전 아프리카               | [55c8e351](boundaries/africa-views.sha256)           | 36,085장               | [화면 검토](boundaries/africa-views.md)             | 해안 노출 7,901건 보류                  | [b09africa_review](boundaries/log.md)    | 이월 승인      |
| B06 기원전 북미·카리브            | [079f6a92](boundaries/america-coast.sha256)          | 3,707개 참조           | [해안 조사](boundaries/america-coast.md)            | 해안 노출 945건 보류                    | [b06america_review](boundaries/log.md)   | 이월 승인      |
| B07 기원전 북미·카리브            | [0ef7fdcf](boundaries/america-frontiers.sha256)      | 3,707개 참조           | [내륙 조사](boundaries/america-frontiers.md)        | 3,545개 정밀도 보류                     | [b07america_review](boundaries/log.md)   | 이월 승인      |
| B08 기원전 북미·카리브            | [cff0bfcf](boundaries/america-islands.sha256)        | 163,240개 관측         | [섬·월경지 조사](boundaries/america-islands.md)     | 마야 4개 섬·사포텍 분리 영토 보류       | [b08america_review](boundaries/log.md)   | 이월 승인      |
| B09 기원전 북미·카리브            | [e22b8dcb](boundaries/america-views.sha256)          | 1,666장                | [화면 검토](boundaries/america-views.md)            | 해안 노출 945건 보류                    | [b09america_review](boundaries/log.md)   | 이월 승인      |
| B06 기원전 남미                   | [fb91e55e](boundaries/0-south-america-06.sha256)     | 106개 상태             | [검사 기록](boundaries/0-south-america-06.md)       | 영토 자료 없음                          | [sa06_review](boundaries/log.md)         | 해당 없음 승인 |
| B07 기원전 남미                   | [e0244f35](boundaries/0-south-america-07.sha256)     | 106개 상태             | [검사 기록](boundaries/0-south-america-07.md)       | 영토 자료 없음                          | [sa07_review](boundaries/log.md)         | 해당 없음 승인 |
| B08 기원전 남미                   | [8d148e5f](boundaries/0-south-america-08.sha256)     | 106개 상태             | [검사 기록](boundaries/0-south-america-08.md)       | 영토 자료 없음                          | [sa08_review](boundaries/log.md)         | 해당 없음 승인 |
| B09 기원전 남미                   | [765b4d37](boundaries/0-south-america-09.sha256)     | 106개 상태             | [검사 기록](boundaries/0-south-america-09.md)       | 영토 자료 없음                          | [sa09_review](boundaries/log.md)         | 해당 없음 승인 |
| B06 기원전 오세아니아·태평양      | [079f221f](boundaries/0-oceania-pacific-06.sha256)   | 106개 상태             | [검사 기록](boundaries/0-oceania-pacific-06.md)     | 영토 자료 없음                          | [oc06_review](boundaries/log.md)         | 해당 없음 승인 |
| B07 기원전 오세아니아·태평양      | [0502a40a](boundaries/0-oceania-pacific-07.sha256)   | 106개 상태             | [검사 기록](boundaries/0-oceania-pacific-07.md)     | 영토 자료 없음                          | [oc07_review](boundaries/log.md)         | 해당 없음 승인 |
| B08 기원전 오세아니아·태평양      | [ea3ee2dd](boundaries/0-oceania-pacific-08.sha256)   | 106개 상태             | [검사 기록](boundaries/0-oceania-pacific-08.md)     | 영토 자료 없음                          | [oc08_review](boundaries/log.md)         | 해당 없음 승인 |
| B09 기원전 오세아니아·태평양      | [2e99b6fa](boundaries/0-oceania-pacific-09.sha256)   | 106개 상태             | [검사 기록](boundaries/0-oceania-pacific-09.md)     | 영토 자료 없음                          | [oc09_review](boundaries/log.md)         | 해당 없음 승인 |
| B06 기원전 극지·원격 도서         | [2321e4a2](boundaries/0-polar-remote-06.sha256)      | 106개 상태             | [검사 기록](boundaries/0-polar-remote-06.md)        | 영토 자료 없음                          | [pr06_review](boundaries/log.md)         | 해당 없음 승인 |
| B07 기원전 극지·원격 도서         | [8f59e476](boundaries/0-polar-remote-07.sha256)      | 106개 상태             | [검사 기록](boundaries/0-polar-remote-07.md)        | 영토 자료 없음                          | [pr07_review](boundaries/log.md)         | 해당 없음 승인 |
| B08 기원전 극지·원격 도서         | [d30910f6](boundaries/0-polar-remote-08.sha256)      | 106개 상태             | [검사 기록](boundaries/0-polar-remote-08.md)        | 영토 자료 없음                          | [pr08_review](boundaries/log.md)         | 해당 없음 승인 |
| B09 기원전 극지·원격 도서         | [54e510ac](boundaries/0-polar-remote-09.sha256)      | 106개 상태             | [검사 기록](boundaries/0-polar-remote-09.md)        | 영토 자료 없음                          | [pr09_review](boundaries/log.md)         | 해당 없음 승인 |
| B06 1~499년 동아시아              | [f9a1b76d](boundaries/east-ce-coast.sha256)          | 73,182개 참조          | [해안 조사](boundaries/east-ce-coast.md)            | 해안 노출 15,128건 보류                 | [ce1_b06_review](boundaries/log.md)      | 이월 승인      |
| B07 1~499년 동아시아              | [dd0c297e](boundaries/east-ce-frontiers.sha256)      | 14,072개 공유 구간     | [내륙 조사](boundaries/east-ce-frontiers.md)        | 65,221개 정밀도 보류                    | [ce1_b07_review](boundaries/log.md)      | 이월 승인      |
| B08 1~499년 동아시아              | [187a76dd](boundaries/east-ce-islands.sha256)        | 56,088건               | [섬·학설 대조](boundaries/east-ce-islands.md)       | 복수 표시 59건 등 보류                  | [ce1_b08_review](boundaries/log.md)      | 이월 승인      |
| B09 1~499년 동아시아              | [886a39fb](boundaries/east-ce-views.sha256)          | 28,875장               | [화면 대조](boundaries/east-ce-views.md)            | 선 굵기 등 B11 이월                     | [ce1_b09_review](boundaries/log.md)      | 이월 승인      |
| B06 1~499년 동남아시아            | [4824fc73](boundaries/sea-ce-coast.sha256)           | 20,564개 참조          | [해안 조사](boundaries/sea-ce-coast.md)             | 노출 3,085건 보류                       | [sea_gupta06](boundaries/log.md)         | 이월 승인      |
| B07 1~499년 동남아시아            | [ec91df22](boundaries/sea-ce-frontiers.sha256)       | 660쌍                  | [공유 경계](boundaries/sea-ce-frontiers.md)         | 정밀도 15,275건 보류                    | [sea_gupta07](boundaries/log.md)         | 이월 승인      |
| B08 1~499년 동남아시아            | [687827c2](boundaries/sea-ce-islands.sha256)         | 79,540건               | [섬·월경지 조사](boundaries/sea-ce-islands.md)      | 27곳 귀속 보류                          | [sea1_b08_review](boundaries/log.md)     | 이월 승인      |
| B09 1~499년 동남아시아            | [0b105fab](boundaries/sea-ce-views.sha256)           | 19,717장               | [화면 비교](boundaries/sea-ce-views.md)             | 선 굵기 B11 이월                        | [sea1_b09_review](boundaries/log.md)     | 이월 승인      |
| B06 1~499년 남아시아              | [c7ef37df](boundaries/south-ce-coast.sha256)         | 42,839개 참조          | [해안 대조](boundaries/south-ce-coast.md)           | 노출 6,617건 보류                       | [lanka06](boundaries/log.md)             | 이월 승인      |
| B07 1~499년 남아시아              | [fc17c397](boundaries/south-ce-frontiers.sha256)     | 8,391쌍                | [공유 경계](boundaries/south-ce-frontiers.md)       | 정밀도 38,726건 보류                    | [lanka07](boundaries/log.md)             | 이월 승인      |
| B08 1~499년 남아시아              | [b2c03563](boundaries/south-ce-islands.sha256)       | 14,186건               | [섬·월경지 조사](boundaries/south-ce-islands.md)    | 본섬 3건 반영, 주변 도서 보류           | [sa1_b08_review](boundaries/log.md)      | 이월 승인      |
| B09 1~499년 남아시아              | [59c16f9a](boundaries/south-ce-views.sha256)         | 29,706장               | [화면 비교](boundaries/south-ce-views.md)           | 선 굵기 B11 이월                        | [sa1_b09_review](boundaries/log.md)      | 이월 승인      |
| B06 1~499년 중앙·북아시아         | [05cb3b20](boundaries/central-ce-coast.sha256)       | 36,637개 참조          | [해안 조사](boundaries/central-ce-coast.md)         | 노출 2,353건 보류                       | [hun06](boundaries/log.md)               | 이월 승인      |
| B07 1~499년 중앙·북아시아         | [9d636c3d](boundaries/central-ce-frontiers.sha256)   | 7,946쌍                | [내륙 조사](boundaries/central-ce-frontiers.md)     | 후연 표시 제외, 정밀도 보류             | [hun07](boundaries/log.md)               | 이월 승인      |
| B08 1~499년 중앙·북아시아         | [de8341e8](boundaries/central-ce-islands.sha256)     | 12,382건               | [섬·월경지 조사](boundaries/central-ce-islands.md)  | 151곳 귀속 보류                         | [cn1_b08_review](boundaries/log.md)      | 이월 승인      |
| B09 1~499년 중앙·북아시아         | [ea1058a7](boundaries/central-ce-views.sha256)       | 16,557장               | [화면 대조](boundaries/central-ce-views.md)         | 색상·선 밝기 B11 이월                   | [cn1_b09_review](boundaries/log.md)      | 이월 승인      |
| B06 1~499년 서아시아              | [fd2f4422](boundaries/west-ce-coast.sha256)          | 73,048개 참조          | [해안 조사](boundaries/west-ce-coast.md)            | 본섬 4건 반영, 노출 20,618건 보류       | [wa1_b06_review](boundaries/log.md)      | 이월 승인      |
| B07 1~499년 서아시아              | [21871a72](boundaries/west-ce-frontiers.sha256)      | 10,026쌍               | [내륙 조사](boundaries/west-ce-frontiers.md)        | 정밀도 63,874건 보류                    | [wa1_b07_review](boundaries/log.md)      | 이월 승인      |
| B08 1~499년 서아시아              | [e55d4ee5](boundaries/west-ce-islands.sha256)        | 28,946건               | [섬·월경지 조사](boundaries/west-ce-islands.md)     | 에게해 10건 반영, 주변 도서 보류        | [wa1_b08_review](boundaries/log.md)      | 이월 승인      |
| B09 1~499년 서아시아              | [96a637e8](boundaries/west-ce-views.sha256)          | 71,278장               | [화면 대조](boundaries/west-ce-views.md)            | 해안·내륙 보류 유지                     | [wa1_b09_review](boundaries/log.md)      | 이월 승인      |
| B06 1~499년 유럽                  | [540aa0be](boundaries/europe-ce-release.sha256)      | 98,840개 참조          | [해안·반도 조사](boundaries/europe-ce-release.md)   | 14건 반영, 노출 26,131건 보류           | [eu1_b06_review](boundaries/log.md)      | 이월 승인      |
| B07 1~499년 유럽                  | [614db4ea](boundaries/europe-ce-frontiers.sha256)    | 7,455쌍                | [내륙 조사](boundaries/europe-ce-frontiers.md)      | 정밀도 85,233건 보류                    | [eu1_b07_review](boundaries/log.md)      | 이월 승인      |
| B08 1~499년 유럽                  | [a75871ec](boundaries/europe-ce-islands.sha256)      | 89,954개 섬 관측       | [도서·중복 조사](boundaries/europe-ce-islands.md)   | 19건 반영, 해안 노출 25,393건 보류      | [eu1_b08_review](boundaries/log.md)      | 이월 승인      |
| B09 1~499년 유럽                  | [6b43b4df](boundaries/europe-ce-views.sha256)        | 75,320장               | [화면 전수 검사](boundaries/europe-ce-views.md)     | 잔차 573픽셀·기존 보류 이월             | [eu1_b09_review](boundaries/log.md)      | 이월 승인      |
| B06 1~499년 아프리카              | [7334f86a](boundaries/africa-ce-release.sha256)      | 27,637개 참조          | [해안·몰타·고조섬](boundaries/africa-ce-release.md) | 2건 반영, 노출 7,809건 보류             | [af1_b06_review](boundaries/log.md)      | 이월 승인      |
| B07 1~499년 아프리카              | [4f48da2e](boundaries/africa-ce-frontiers.sha256)    | 936쌍                  | [내륙 경계 조사](boundaries/africa-ce-frontiers.md) | 정밀도 25,465건 보류                    | [af1_b07_review](boundaries/log.md)      | 이월 승인      |
| B08 1~499년 아프리카              | [14aa1d28](boundaries/africa-ce-islands.sha256)      | 12,136건               | [섬 전수 대조](boundaries/africa-ce-islands.md)     | 미표시 섬 140개 등                      | [af1_b08_review](boundaries/log.md)      | 이월 승인      |
| B09 1~499년 아프리카              | [c55bc9f0](boundaries/africa-ce-views.sha256)        | 38,139장               | [국가별 화면 대조](boundaries/africa-ce-views.md)   | 해안·내륙·도서 보류                     | [af1_b09_review](boundaries/log.md)      | 이월 승인      |
| B06 1~499년 북미·카리브           | [dfd270bf](boundaries/america-ce-coast.sha256)       | 9,034건                | [해안 조사](boundaries/america-ce-coast.md)         | 해안 2,682건                            | [am1_b06_review](boundaries/log.md)      | 이월 승인      |
| B07 1~499년 북미·카리브           | [bcb52ce2](boundaries/america-ce-frontiers.sha256)   | 9,034건                | [내륙 조사](boundaries/america-ce-frontiers.md)     | 7,568건                                 | [am1_b07_review](boundaries/log.md)      | 이월 승인      |
| B08 1~499년 북미·카리브           | [9d46acf8](boundaries/america-ce-islands.sha256)     | 126,280건              | [섬 대조](boundaries/america-ce-islands.md)         | 귀속·사포텍 고립 지형                   | [am1_b08_review](boundaries/log.md)      | 이월 승인      |
| B09 1~499년 북미·카리브           | [1e61b45c](boundaries/america-ce-views.sha256)       | 6,535장                | [화면 전수 대조](boundaries/america-ce-views.md)    | 해안·내륙·섬 보류                       | [am1_b09_review](boundaries/log.md)      | 이월 승인      |
| B06 1~499년 남미                  | [97ae6dd1](boundaries/1-south-america-06.sha256)     | 82개 상태              | [검사 기록](boundaries/1-south-america-06.md)       | 영토 자료 없음                          | [sam1_06_review](boundaries/log.md)      | 해당 없음 승인 |
| B07 1~499년 남미                  | [49598569](boundaries/1-south-america-07.sha256)     | 82개 상태              | [검사 기록](boundaries/1-south-america-07.md)       | 영토 자료 없음                          | [sam1_07_review](boundaries/log.md)      | 해당 없음 승인 |
| B08 1~499년 남미                  | [50b58537](boundaries/1-south-america-08.sha256)     | 82개 상태              | [검사 기록](boundaries/1-south-america-08.md)       | 영토 자료 없음                          | [sam1_08_review](boundaries/log.md)      | 해당 없음 승인 |
| B09 1~499년 남미                  | [281b7fa5](boundaries/1-south-america-09.sha256)     | 82개 상태              | [검사 기록](boundaries/1-south-america-09.md)       | 영토 자료 없음                          | [sam1_09_review](boundaries/log.md)      | 해당 없음 승인 |
| B06 1~499년 오세아니아·태평양     | [20019870](boundaries/1-oceania-pacific-06.sha256)   | 82개 상태              | [검사 기록](boundaries/1-oceania-pacific-06.md)     | 영토 자료 없음                          | [oc1_06_review](boundaries/log.md)       | 해당 없음 승인 |
| B07 1~499년 오세아니아·태평양     | [a05cc2c8](boundaries/1-oceania-pacific-07.sha256)   | 82개 상태              | [검사 기록](boundaries/1-oceania-pacific-07.md)     | 영토 자료 없음                          | [oc1_07_review](boundaries/log.md)       | 해당 없음 승인 |
| B08 1~499년 오세아니아·태평양     | [25662312](boundaries/1-oceania-pacific-08.sha256)   | 82개 상태              | [검사 기록](boundaries/1-oceania-pacific-08.md)     | 영토 자료 없음                          | [oc1_08_review](boundaries/log.md)       | 해당 없음 승인 |
| B09 1~499년 오세아니아·태평양     | [7b1e6800](boundaries/1-oceania-pacific-09.sha256)   | 82개 상태              | [검사 기록](boundaries/1-oceania-pacific-09.md)     | 영토 자료 없음                          | [oc1_09_review](boundaries/log.md)       | 해당 없음 승인 |
| B06 1~499년 극지·원격 도서        | [a5acac6e](boundaries/1-polar-remote-06.sha256)      | 82개 상태              | [검사 기록](boundaries/1-polar-remote-06.md)        | 영토 자료 없음                          | [pr1_06_review](boundaries/log.md)       | 해당 없음 승인 |
| B07 1~499년 극지·원격 도서        | [4d8005ff](boundaries/1-polar-remote-07.sha256)      | 82개 상태              | [검사 기록](boundaries/1-polar-remote-07.md)        | 영토 자료 없음                          | [pr1_07_review](boundaries/log.md)       | 해당 없음 승인 |
| B08 1~499년 극지·원격 도서        | [de6d2a3e](boundaries/1-polar-remote-08.sha256)      | 82개 상태              | [검사 기록](boundaries/1-polar-remote-08.md)        | 영토 자료 없음                          | [pr1_08_review](boundaries/log.md)       | 해당 없음 승인 |
| B09 1~499년 극지·원격 도서        | [a8d8bcdb](boundaries/1-polar-remote-09.sha256)      | 82개 상태              | [검사 기록](boundaries/1-polar-remote-09.md)        | 영토 자료 없음                          | [pr1_09_review](boundaries/log.md)       | 해당 없음 승인 |
| B06 500~999년 동아시아            | [9aaffd19](boundaries/east-500-coast.sha256)         | 136,771개 참조         | [검사 기록](boundaries/east-500-coast.md)           | 표시 1,393건, 부분 공백 20,198건        | [east2_b06_review](boundaries/log.md)    | 이월 승인      |
| B07 500~999년 동아시아            | [cffddc19](boundaries/east-500-frontiers.sha256)     | 14,477개 공유 쌍       | [검사 기록](boundaries/east-500-frontiers.md)       | 정밀도 보류 120,670건                   | [east2_b07_review](boundaries/log.md)    | 이월 승인      |
| B08 500~999년 동아시아            | [12a25736](boundaries/east-500-islands.sha256)       | 71,820건               | [검사 기록](boundaries/east-500-islands.md)         | 접점 겹침 64건 해소, 남아시아 37쌍 이관 | [east2_b08_review](boundaries/log.md)    | 이월 승인      |
| B09 500~999년 동아시아            | [3ea5ca77](boundaries/east-500-views.sha256)         | 61,676장               | [검사 기록](boundaries/east-500-views.md)           | 고려 점선 복원, 귀속 보류               | [east2_b09_review](boundaries/log.md)    | 이월 승인      |
| B06 500~999년 동남아시아          | [db55af1a](boundaries/sea-500-coast.sha256)          | 58,543개 참조          | [검사 기록](boundaries/sea-500-coast.md)            | 발리 본섬 13건, 잔여 노출 9,740건       | [sea2_b06_review](boundaries/log.md)     | 이월 승인      |
| B07 500~999년 동남아시아          | [5997f7f8](boundaries/sea-500-frontiers.sha256)      | 5,033쌍                | [검사 기록](boundaries/sea-500-frontiers.md)        | 44,876건 정밀도 보류                    | [sea2_b07_review](boundaries/log.md)     | 이월 승인      |
| B08 500~999년 동남아시아          | [4cb42c32](boundaries/sea-500-islands.sha256)        | 101,850건              | [검사 기록](boundaries/sea-500-islands.md)          | 겹침 41건 해소, 공백 보류               | [sea2_b08_review](boundaries/log.md)     | 이월 승인      |
| B09 500~999년 동남아시아          | [82e3c37c](boundaries/sea-500-views.sha256)          | 31,080장               | [검사 기록](boundaries/sea-500-views.md)            | 미귀속 구간·경계 픽셀 이월              | [sea2_b09_review](boundaries/log.md)     | 이월 승인      |
| B06 500~999년 남아시아            | [53892baf](boundaries/south-500-coast.sha256)        | 56,316개 참조          | [검사 기록](boundaries/south-500-coast.md)          | 해안 노출 9,356건 보류                  | [south2_b06_review](boundaries/log.md)   | 이월 승인      |
| B07 500~999년 남아시아            | [6df0fba0](boundaries/south-500-frontiers.sha256)    | 7,402쌍                | [검사 기록](boundaries/south-500-frontiers.md)      | 내륙·혼합 51,686건 보류                 | [south2_b07_review](boundaries/log.md)   | 이월 승인      |
| B08 500~999년 남아시아            | [c9e4176c](boundaries/south-500-islands.sha256)      | 1,867개 구성요소       | [검사 기록](boundaries/south-500-islands.md)        | 교차 216건 제거, 해안 노출 9,250건 보류 | [south2_b08_review](boundaries/log.md)   | 이월 승인      |
| B09 500~999년 남아시아            | [386ba3cb](boundaries/south-500-views.sha256)        | 55,678장               | [검사 기록](boundaries/south-500-views.md)          | 계단형 공백·전환·경계 대비 이월         | [south2_b09_review](boundaries/log.md)   | 이월 승인      |
| B06 500~999년 중앙북아시아        | [28699e15](boundaries/central-500-coast.sha256)      | 79,277개 참조          | [검사 기록](boundaries/central-500-coast.md)        | 카스피해 노출 5,505건 보류              | [central2_b06_review](boundaries/log.md) | 이월 승인      |
| B07 500~999년 중앙북아시아        | [ffc868a3](boundaries/central-500-frontiers.sha256)  | 18,033쌍               | [검사 기록](boundaries/central-500-frontiers.md)    | 정밀도 79,212건 보류                    | [central2_b07_review](boundaries/log.md) | 이월 승인      |
| B08 500~999년 중앙북아시아        | [3f3edda7](boundaries/central-500-islands.sha256)    | 15,855건               | [검사 기록](boundaries/central-500-islands.md)      | 도서 151개·함단 귀속 보류               | [central2_b08_review](boundaries/log.md) | 이월 승인      |
| B09 500~999년 중앙북아시아        | [934ed647](boundaries/central-500-views.sha256)      | 27,180장               | [검사 기록](boundaries/central-500-views.md)        | 함단·카스피해 공백 보류                 | [central2_b09_review](boundaries/log.md) | 이월 승인      |
| B06 500~999년 서아시아            | [cd246d68](boundaries/west-500-coast.sha256)         | 80,638개 참조          | [검사 기록](boundaries/west-500-coast.md)           | 본섬 11건·본토 4건, 잔여 24,817건       | [west2_b06_review](boundaries/log.md)    | 이월 승인      |
| B07 500~999년 서아시아            | [d46bdd50](boundaries/west-500-frontiers.sha256)     | 10,513쌍               | [검사 기록](boundaries/west-500-frontiers.md)       | 67,275건 정밀도 보류                    | [west2_b07_review](boundaries/log.md)    | 이월 승인      |
| B08 500~999년 서아시아            | [b0b77822](boundaries/west-500-islands.sha256)       | 37,065개 관측          | [검사 기록](boundaries/west-500-islands.md)         | 사모스 8건 반영, 델타 보류              | [west2_b08_review](boundaries/log.md)    | 이월 승인      |
| B09 500~999년 서아시아            | [aede49be](boundaries/west-500-views.sha256)         | 96,738장 + PNG 3,004장 | [검사 기록](boundaries/west-500-views.md)           | 경계 대비·귀속 보류                     | [west2_b09_review](boundaries/log.md)    | 이월 승인      |
| B06 500~999년 유럽                | [dec7eabc](boundaries/europe-500-coast.sha256)       | 322,361개 참조         | [검사 기록](boundaries/europe-500-coast.md)         | 노출 63,539건, 북아프리카 49건 이관     | [eu2_b06_review](boundaries/log.md)      | 이월 승인      |
| B07 500~999년 유럽                | [3b726675](boundaries/europe-500-frontiers.sha256)   | 52,837개 공유 쌍       | [검사 기록](boundaries/europe-500-frontiers.md)     | 국가 간 52,805쌍, 정밀도 보류 282,559건 | [eu2_b07_review](boundaries/log.md)      | 이월 승인      |
| B08 500~999년 유럽                | [c35024ad](boundaries/europe-500-islands.sha256)     | 115,185건              | [검사 기록](boundaries/europe-500-islands.md)       | 중복 111건 해소, 귀속 보류              | [eu2_b08_review](boundaries/log.md)      | 이월 승인      |
| B09 500~999년 유럽                | [f1f9bbf5](boundaries/europe-500-views.sha256)       | 159,684장 + PNG 112장  | [검사 기록](boundaries/europe-500-views.md)         | 내부선·노출·귀속 보류                   | [eu2_b09_review](boundaries/log.md)      | 이월 승인      |
| B06 500~999년 아프리카            | [d4629382](boundaries/africa-500-coast.sha256)       | 41,808개 참조          | [검사 기록](boundaries/africa-500-coast.md)         | 노출 9,258건, 식별 오류 보류            | [af2_b06_review](boundaries/log.md)      | 이월 승인      |
| B07 500~999년 아프리카            | [bcfe0ca5](boundaries/africa-500-frontiers.sha256)   | 2,218개 공유 쌍        | [검사 기록](boundaries/africa-500-frontiers.md)     | 정밀도 38,733건 보류                    | [af2_b07_review](boundaries/log.md)      | 이월 승인      |
| B08 500~999년 아프리카            | [326463ae](boundaries/africa-500-islands.sha256)     | 15,540개 관측          | [검사 기록](boundaries/africa-500-islands.md)       | 제르바 14건 반영, 나머지 귀속 보류      | [af2_b08_review](boundaries/log.md)      | 이월 승인      |
| B09 500~999년 아프리카            | [92674bfa](boundaries/africa-500-views.sha256)       | 55,495장 + PNG 3,324장 | [검사 기록](boundaries/africa-500-views.md)         | 오랑·대서양·나일강 등 보류              | [af2_b09_review](boundaries/log.md)      | 이월 승인      |
| B06 500~999년 북미·카리브         | [1444a76e](boundaries/america-500-coast.sha256)      | 12,116개 참조          | [검사 기록](boundaries/america-500-coast.md)        | 노출·명칭 누락 보류                     | [am2_b06_review](boundaries/log.md)      | 이월 승인      |
| B07 500~999년 북미·카리브         | [9f479342](boundaries/america-500-frontiers.sha256)  | 12,116개 참조          | [검사 기록](boundaries/america-500-frontiers.md)    | 정밀도 9,443건 보류                     | [am2_b07_review](boundaries/log.md)      | 이월 승인      |
| B08 500~999년 북미·카리브         | [ec85b29a](boundaries/america-500-islands.sha256)    | 161,700건              | [검사 기록](boundaries/america-500-islands.md)      | 도서·분리 영역 보류                     | [am2_b08_review](boundaries/log.md)      | 이월 승인      |
| B09 500~999년 북미·카리브         | [b197f539](boundaries/america-500-views.sha256)      | 10,515장               | [검사 기록](boundaries/america-500-views.md)        | 해안·내륙·도서 보류                     | [am2_b09_review](boundaries/log.md)      | 이월 승인      |
| B06 500~999년 남미                | [163f6115](boundaries/sam-500-coast.sha256)          | 140개 참조             | [검사 기록](boundaries/sam-500-coast.md)            | 노출·자료 공백 보류                     | [sam2_b06_review](boundaries/log.md)     | 이월 승인      |
| B07 500~999년 남미                | [91a70204](boundaries/sam-500-frontiers.sha256)      | 140개 참조             | [검사 기록](boundaries/sam-500-frontiers.md)        | 정밀도 보류 98건                        | [sam2_b07_review](boundaries/log.md)     | 이월 승인      |
| B08 500~999년 남미                | [11be5dec](boundaries/sam-500-islands.sha256)        | 36,750건               | [검사 기록](boundaries/sam-500-islands.md)          | 도형 누락·귀속 보류                     | [sam2_b08_review](boundaries/log.md)     | 이월 승인      |
| B09 500~999년 남미                | [3249ff35](boundaries/sam-500-views.sha256)          | 336장                  | [검사 기록](boundaries/sam-500-views.md)            | 자료 공백·정밀도 보류                   | [sam2_b09_review](boundaries/log.md)     | 이월 승인      |
| B06 500~999년 오세아니아·태평양   | [7a82cb64](boundaries/2-oceania-pacific-06.sha256)   | 105개 상태             | [검사 기록](boundaries/2-oceania-pacific-06.md)     | 영토 자료 없음                          | [oc2_06_review](boundaries/log.md)       | 해당 없음 승인 |
| B07 500~999년 오세아니아·태평양   | [b97412b0](boundaries/2-oceania-pacific-07.sha256)   | 105개 상태             | [검사 기록](boundaries/2-oceania-pacific-07.md)     | 영토 자료 없음                          | [oc2_07_review](boundaries/log.md)       | 해당 없음 승인 |
| B08 500~999년 오세아니아·태평양   | [f0a15784](boundaries/2-oceania-pacific-08.sha256)   | 105개 상태             | [검사 기록](boundaries/2-oceania-pacific-08.md)     | 영토 자료 없음                          | [oc2_08_review](boundaries/log.md)       | 해당 없음 승인 |
| B09 500~999년 오세아니아·태평양   | [f38f813d](boundaries/2-oceania-pacific-09.sha256)   | 105개 상태             | [검사 기록](boundaries/2-oceania-pacific-09.md)     | 영토 자료 없음                          | [oc2_09_review](boundaries/log.md)       | 해당 없음 승인 |
| B06 500~999년 극지·원격 도서      | [8df1a9b1](boundaries/2-polar-remote-06.sha256)      | 105개 상태             | [검사 기록](boundaries/2-polar-remote-06.md)        | 영토 자료 없음                          | [pr2_06_review](boundaries/log.md)       | 해당 없음 승인 |
| B07 500~999년 극지·원격 도서      | [de2bdf9c](boundaries/2-polar-remote-07.sha256)      | 105개 상태             | [검사 기록](boundaries/2-polar-remote-07.md)        | 영토 자료 없음                          | [pr2_07_review](boundaries/log.md)       | 해당 없음 승인 |
| B08 500~999년 극지·원격 도서      | [562ce170](boundaries/2-polar-remote-08.sha256)      | 105개 상태             | [검사 기록](boundaries/2-polar-remote-08.md)        | 영토 자료 없음                          | [pr2_08_review](boundaries/log.md)       | 해당 없음 승인 |
| B09 500~999년 극지·원격 도서      | [72fcf8e0](boundaries/2-polar-remote-09.sha256)      | 105개 상태             | [검사 기록](boundaries/2-polar-remote-09.md)        | 영토 자료 없음                          | [pr2_09_review](boundaries/log.md)       | 해당 없음 승인 |
| B06 1000~1499년 동아시아          | [6db025e8](boundaries/east-1000-coast.sha256)        | 36개 국가·69개 상태    | [검사 기록](boundaries/east-1000-coast.md)          | 해안 경고 15,079건                      | [east3_06_review](boundaries/log.md)     | 이월 승인      |
| B07 1000~1499년 동아시아          | [97b86c27](boundaries/east-1000-frontiers.sha256)    | 7,921쌍·접점 130건     | [검사 기록](boundaries/east-1000-frontiers.md)      | 위치 75,557건 보류                      | [east3_07_review](boundaries/log.md)     | 이월 승인      |
| B08 1000~1499년 동아시아          | [b6e03bcd](boundaries/east-1000-islands.sha256)      | 684개 지형·69개 상태   | [검사 기록](boundaries/east-1000-islands.md)        | 귀속·타 지역 접촉 보류                  | [east3_08_review](boundaries/log.md)     | 이월 승인      |
| B09 1000~1499년 동아시아          | [3a856f44](boundaries/east-1000-views.sha256)        | 25,387쌍·500년         | [검사 기록](boundaries/east-1000-views.md)          | 중립색 19,136장 등 보류                 | [east3_09_review](boundaries/log.md)     | 이월 승인      |
| B06 1000~1499년 동남아시아        | [96ff1d6d](boundaries/sea-1000-coast.sha256)         | 52개 정치체·69개 상태  | [검사 기록](boundaries/sea-1000-coast.md)           | 해안 경고 10,537건                      | [sea3_06_review](boundaries/log.md)      | 이월 승인      |
| B07 1000~1499년 동남아시아        | [942b7c9f](boundaries/sea-1000-frontiers.sha256)     | 10,383쌍·접점 394건    | [검사 기록](boundaries/sea-1000-frontiers.md)       | 위치 50,757건 보류                      | [sea3_07_review](boundaries/log.md)      | 이월 승인      |
| B08 1000~1499년 동남아시아        | [b08fb742](boundaries/sea-1000-islands.sha256)       | 970개 지형·69개 상태   | [검사 기록](boundaries/sea-1000-islands.md)         | 미표시 791개 등 보류                    | [sea3_08_review](boundaries/log.md)      | 이월 승인      |
| B09 1000~1499년 동남아시아        | [37030c6f](boundaries/sea-1000-views.sha256)         | 23,297쌍·500년         | [검사 기록](boundaries/sea-1000-views.md)           | 중립색 20,348장 등 보류                 | [sea3_09_review](boundaries/log.md)      | 이월 승인      |
| B06 1000~1499년 남아시아          | [95a54d1e](boundaries/south-1000-coast.sha256)       | 69개 국가·69개 상태    | [검사 기록](boundaries/south-1000-coast.md)         | 해안 경고 5,503건                       | [south3_06_review](boundaries/log.md)    | 이월 승인      |
| B07 1000~1499년 남아시아          | [fd4d9463](boundaries/south-1000-frontiers.sha256)   | 52,525개 참조          | [검사 기록](boundaries/south-1000-frontiers.md)     | 정밀도 보류 48,071건                    | [south3_07_review](boundaries/log.md)    | 이월 승인      |
| B08 1000~1499년 남아시아          | [742f7c07](boundaries/south-1000-islands.sha256)     | 173개 지형·69개 상태   | [검사 기록](boundaries/south-1000-islands.md)       | 미표시 139개 등 보류                    | [south3_08_review](boundaries/log.md)    | 이월 승인      |
| B09 1000~1499년 남아시아          | [d3f65bb5](boundaries/south-1000-views.sha256)       | 20,107쌍·500년         | [검사 기록](boundaries/south-1000-views.md)         | 중립색 12,405장 등 보류                 | [south3_09_review](boundaries/log.md)    | 이월 승인      |
| B06 1000~1499년 중앙북아시아      | [c37555ba](boundaries/central-1000-coast.sha256)     | 59개 국가·69개 상태    | [검사 기록](boundaries/central-1000-coast.md)       | 해안 경고 5,994건                       | [central3_06_review](boundaries/log.md)  | 이월 승인      |
| B07 1000~1499년 중앙북아시아      | [9e0689df](boundaries/central-1000-frontiers.sha256) | 65,797개 참조          | [검사 기록](boundaries/central-1000-frontiers.md)   | 정밀도 보류 63,057건                    | [central3_07_review](boundaries/log.md)  | 이월 승인      |
| B08 1000~1499년 중앙북아시아      | [2127dcdd](boundaries/central-1000-islands.sha256)   | 151개 지형·69개 상태   | [검사 기록](boundaries/central-1000-islands.md)     | 미표시 144개 등 보류                    | [central3_08_review](boundaries/log.md)  | 이월 승인      |
| B09 1000~1499년 중앙북아시아      | [4fef263a](boundaries/central-1000-views.sha256)     | 19,602쌍·500년         | [검사 기록](boundaries/central-1000-views.md)       | 중립색 10,661장 등 보류                 | [central3_09_review](boundaries/log.md)  | 이월 승인      |
| B06 1000~1499년 서아시아          | [6380f2ef](boundaries/west-1000-coast.sha256)        | 90개 정치체·69개 상태  | [검사 기록](boundaries/west-1000-coast.md)          | 해안 경고 17,700건                      | [west3_06_review](boundaries/log.md)     | 이월 승인      |
| B07 1000~1499년 서아시아          | [a3449a46](boundaries/west-1000-frontiers.sha256)    | 77,284개 참조          | [검사 기록](boundaries/west-1000-frontiers.md)      | 정밀도 보류 69,265건                    | [west3_07_review](boundaries/log.md)     | 이월 승인      |
| B08 1000~1499년 서아시아          | [c1d4a32d](boundaries/west-1000-islands.sha256)      | 353개 지형·69개 상태   | [검사 기록](boundaries/west-1000-islands.md)        | 미표시 316개 등 보류                    | [west3_08_review](boundaries/log.md)     | 이월 승인      |
| B09 1000~1499년 서아시아          | [6345f4f7](boundaries/west-1000-views.sha256)        | 35,525쌍·500년         | [검사 기록](boundaries/west-1000-views.md)          | 중립색 31,262장 등 보류                 | [west3_09_review](boundaries/log.md)     | 이월 승인      |
| B06 1000~1499년 유럽              | [4c8cc73e](boundaries/europe-1000-coast.sha256)      | 262개 정치체·69개 상태 | [검사 기록](boundaries/europe-1000-coast.md)        | 해안 48,286건·계산 실패 94건            | [eu3_06_review](boundaries/log.md)       | 이월 승인      |
| B07 1000~1499년 유럽              | [8d0bcd5f](boundaries/europe-1000-frontiers.sha256)  | 109,721개 공유 쌍      | [검사 기록](boundaries/europe-1000-frontiers.md)    | 331,128개 정밀도 보류                   | [eu3_07_review](boundaries/log.md)       | 이월 승인      |
| B08 1000~1499년 유럽              | [48097ad6](boundaries/europe-1000-islands.sha256)    | 75,693개 도서 관측     | [검사 기록](boundaries/europe-1000-islands.md)      | 시칠리아 1279~1284년 등 보류            | [eu3_08_review](boundaries/log.md)       | 이월 승인      |
| B09 1000~1499년 유럽              | [86053af7](boundaries/europe-1000-views.sha256)      | 165,804 JPEG·140 PNG   | [검사 기록](boundaries/europe-1000-views.md)        | 메노르카·시칠리아·대비 보류             | [eu3_09_review](boundaries/log.md)       | 이월 승인      |
| B06 1000~1499년 아프리카          | [07fa8959](boundaries/africa-1000-coast.sha256)      | 42개 정치체·69개 상태  | [검사 기록](boundaries/africa-1000-coast.md)        | 해안 경고 8,112건                       | [af3_06_review](boundaries/log.md)       | 이월 승인      |
| B07 1000~1499년 아프리카          | [75ac1a5b](boundaries/africa-1000-frontiers.sha256)  | 2,207개 공유 쌍        | [검사 기록](boundaries/africa-1000-frontiers.md)    | 38,300개 정밀도 보류                    | [af3_07_review](boundaries/log.md)       | 이월 승인      |
| B08 1000~1499년 아프리카          | [a3be4a1f](boundaries/africa-1000-islands.sha256)    | 10,212개 도서 관측     | [검사 기록](boundaries/africa-1000-islands.md)      | 해안 경고 8,021건                       | [af3_08_review](boundaries/log.md)       | 이월 승인      |
| B09 1000~1499년 아프리카          | [3c80a7d7](boundaries/africa-1000-views.sha256)      | 43,941장               | [검사 기록](boundaries/africa-1000-views.md)        | 해안 8,021건·라고메라·시점 보류         | [af3_09_review](boundaries/log.md)       | 이월 승인      |
| B06 1000~1499년 북미·카리브       | [145251a9](boundaries/america-1000-coast.sha256)     | 16개 정치체·69개 상태  | [검사 기록](boundaries/america-1000-coast.md)       | 해안 1,899건 보류                       | [na3_06_review](boundaries/log.md)       | 이월 승인      |
| B07 1000~1499년 북미·카리브       | [3bf10c9c](boundaries/america-1000-frontiers.sha256) | 190개 공유 쌍          | [검사 기록](boundaries/america-1000-frontiers.md)   | 8,265개 정밀도 보류                     | [na3_07_review](boundaries/log.md)       | 이월 승인      |
| B08 1000~1499년 북미·카리브       | [9c726ba4](boundaries/america-1000-islands.sha256)   | 106,260개 도서 관측    | [검사 기록](boundaries/america-1000-islands.md)     | 코수멜·히스파니올라 1500년 전환 B10     | [na3_08_review](boundaries/log.md)       | 이월 승인      |
| B09 1000~1499년 북미·카리브       | [89f007c5](boundaries/america-1000-views.sha256)     | 28,659장               | [검사 기록](boundaries/america-1000-views.md)       | 노출 1,888건 보류                       | [na3_09_review](boundaries/log.md)       | 이월 승인      |
| B06 1000~1499년 남미              | [7f33a066](boundaries/sam-1000-coast.sha256)         | 경계 참조 3,544건      | [검사 기록](boundaries/sam-1000-coast.md)           | 노출 379건 보류                         | [sam3_06_review](boundaries/log.md)      | 이월 승인      |
| B07 1000~1499년 남미              | [4759a95b](boundaries/sam-1000-frontiers.sha256)     | 참조 3,544건           | [검사 기록](boundaries/sam-1000-frontiers.md)       | 육상 정밀도 2,581건 보류                | [sam3_07_review](boundaries/log.md)      | 이월 승인      |
| B08 1000~1499년 남미              | [c1395b1e](boundaries/sam-1000-islands.sha256)       | 도서 관측 24,150건     | [검사 기록](boundaries/sam-1000-islands.md)         | 푸나섬 209.685㎢ 보류                   | [sam3_08_review](boundaries/log.md)      | 이월 승인      |
| B09 1000~1499년 남미              | [191356a6](boundaries/sam-1000-views.sha256)         | 5,223장                | [검사 기록](boundaries/sam-1000-views.md)           | 분리 도형 4곳·푸나섬 보류               | [sam3_09_review](boundaries/log.md)      | 이월 승인      |
| B06 1000~1499년 오세아니아·태평양 | [4287e50b](boundaries/3-oceania-pacific-06.sha256)   | 69개 상태              | [검사 기록](boundaries/3-oceania-pacific-06.md)     | 영토 자료 없음                          | [oc3_06_review](boundaries/log.md)       | 해당 없음 승인 |
| B07 1000~1499년 오세아니아·태평양 | [e6ff9b71](boundaries/3-oceania-pacific-07.sha256)   | 69개 상태              | [검사 기록](boundaries/3-oceania-pacific-07.md)     | 영토 자료 없음                          | [oc3_07_review](boundaries/log.md)       | 해당 없음 승인 |
| B08 1000~1499년 오세아니아·태평양 | [1d1cea06](boundaries/3-oceania-pacific-08.sha256)   | 69개 상태              | [검사 기록](boundaries/3-oceania-pacific-08.md)     | 영토 자료 없음                          | [oc3_08_review](boundaries/log.md)       | 해당 없음 승인 |
| B09 1000~1499년 오세아니아·태평양 | [7e72a459](boundaries/3-oceania-pacific-09.sha256)   | 69개 상태              | [검사 기록](boundaries/3-oceania-pacific-09.md)     | 영토 자료 없음                          | [oc3_09_review](boundaries/log.md)       | 해당 없음 승인 |
| B06 1000~1499년 극지·원격 도서    | [b3de6870](boundaries/polar-1000-coast.sha256)       | 해안 73,322개          | [검사 기록](boundaries/polar-1000-coast.md)         | 노출 1,688건 보류                       | [pol3_06_review](boundaries/log.md)      | 이월 승인      |
| B07 1000~1499년 극지·원격 도서    | [88df67db](boundaries/polar-1000-frontiers.sha256)   | 경계 참조 4,879건      | [검사 기록](boundaries/polar-1000-frontiers.md)     | 육상 정밀도 2,086건 보류                | [pol3_07_review](boundaries/log.md)      | 이월 승인      |
| B08 1000~1499년 극지·원격 도서    | [c556b12e](boundaries/polar-1000-islands.sha256)     | 도서 관측 36,432건     | [검사 기록](boundaries/polar-1000-islands.md)       | 그린란드·북극권 귀속 보류               | [pol3_08_review](boundaries/log.md)      | 이월 승인      |
| B09 1000~1499년 극지·원격 도서    | [79fe3845](boundaries/polar-1000-views.sha256)       | 22,459장               | [검사 기록](boundaries/polar-1000-views.md)         | 1450·1475년 전환 B10                    | [pol3_09_review](boundaries/log.md)      | 이월 승인      |
| B06 1500~1799년 동아시아          | [846c5fd8](boundaries/east-1500-coast.sha256)        | 경계 참조 89,767건     | [검사 기록](boundaries/east-1500-coast.md)          | 노출 18,308건 보류                      | [east4_06_review](boundaries/log.md)     | 이월 승인      |
| B07 1500~1799년 동아시아          | [edf7feb7](boundaries/east-1500-frontiers.sha256)    | 경계 참조 89,767건     | [검사 기록](boundaries/east-1500-frontiers.md)      | 육상 정밀도 70,759건 보류               | [east4_07_review](boundaries/log.md)     | 이월 승인      |
| B08 1500~1799년 동아시아          | [d33af576](boundaries/east-1500-islands.sha256)      | 도서 관측 51,984건     | [검사 기록](boundaries/east-1500-islands.md)        | 313건 해소, 1609년 이후 류큐 보류       | [east4_08_review](boundaries/log.md)     | 이월 승인      |

B06과 B07의 보류 수는 집계 단위가 다르고 대상이 겹친다. 두 수를 합산하지 않는다. 보류분의 해결 실적은 0이다.

## 실행 단계와 합격 기준

### 준비와 검증 도구

- [x] **B01 전체 목록 확정**  
      원본부터 연도 분할, 상위 집단 차감, 오버레이, 대안 학설, 최종 표시까지 추적할 수 있는 목록을 생성한다.  
      **테스트** 모든 선택 연도에 기본 상태가 정확히 하나씩 대응하는지 검사한다. 대안 학설 조합을 별도로 열거하고 변경 직전·당일·직후와 기원전 1년에서 1년 전환을 확인한다. 두 식별자 집합의 차이를 행별로 설명하고 미추적 행 0건을 확인한다.

- [x] **B02 실패 기준과 화면 기준선 확정**  
      현재 빌드를 고정하고 아래 제보 화면과 전체 목록의 기초 측정치를 저장한다. 해안의 회색 띠, 잘못 칠한 섬, 내륙 계단형 선, 국경 겹침, 삼각형 누락을 구별한다.  
      **테스트** 두 지중해 화면의 기존 문제를 자동 검사가 실제로 실패로 판정해야 한다. 이미 수정된 일본 사례는 이전 자료 또는 고정 재현 입력으로 검사한다. 양 끝이 육지인 해안, 긴 해안, 삼국 접점, 좁은 해협, 의도적인 직선, 귀속 미정 섬을 양성·음성 사례로 고정한다. 원본 좌표가 일치해도 잘못된 화면은 검출해야 한다.

- [x] **B03 시대별 출처·정밀도 기준 확정**  
      구간마다 지도·조약·사료의 URL, 판본과 해당 쪽, 유효 시기, 축척, 좌표계, 사용·재배포 조건, 상충 설명, 신뢰도를 기록한다. 해안 지형 자료와 영토 귀속 자료를 분리한다. 하구 이동, 간척, 옛 물길 등 시기 차이를 조사한다.  
      **테스트** 자료의 시기와 공간 범위를 구간별로 대조한다. 좌표를 맞춘 지도는 독립 기준점의 오차와 출처 해상도로 허용 범위를 정해 검토 전에 고정한다. 날짜가 맞지 않는 현대 국경 소급, 출처 누락, 사용 조건 미확인 자료가 자동으로 채택되지 않아야 한다. 미확보 자료는 후속 조사 대상으로 보존한다.

- [x] **B04 공통 경계 구조와 독립 검사 도구 구축**  
      국경 한 구간을 한 번 저장하고 이웃 나라가 반대 방향으로 참조하게 한다. 국경 끝, 삼국 접점, 해안 교점, 강 합류점과 도서 ID를 고정한다. 원본·근거 기반 결과·표시용 메시를 각각 보존한다.  
      **테스트** 닫히지 않은 고리, 자가 교차, 구멍 손실, 월경지 소실, 방향 반전, 날짜변경선, 극지, 타일 경계, 다른 연도 메시 재사용 오류를 고의로 넣어 검출한다. 해안은 최종 색상·선택 결과를 독립적인 상세 육지 마스크와 대조한다. 보정 함수가 선택하지 않은 구간까지 분모에 포함한다.

- [x] **B05 종단 검증**  
      프랑스 남부·이탈리아·세토내해·한반도·중부 유럽과 별도 대륙의 사례를 데이터 생성부터 실제 WebGL 표시까지 처리한다. 근거 없는 경계 확대, 인접국 침범과 실제 미지정 지역의 오탐을 함께 점검한다.  
      **테스트** 아래 고정 화면과 미제보 사례를 동일 조건에서 비교한다. 국경 양쪽과 회색 띠가 있던 위치를 클릭해 색상·설명·출처의 일치를 확인한다. 기존 결함이 재현되는 입력에서만 실패하고 수정 후 합격해야 한다. 이 단계 승인으로 다른 지역을 완료 처리하지 않는다.

### 전 세계 묶음별 반복 작업

R1~R4에서는 아래 B06~B08 검사를 시대 단위로 한 번에 실행하고 개정 절의 수정 기준을 적용한다. B09의 전수 촬영은 개정 절의 촬영 범위로 대체한다. 네 시대가 모두 승인되면 B06~B09를 체크한다. (2026-12-23 모두 승인. B07은 개정 절 7번에 따라 근거 없는 내륙 국경을 고치지 않고 원본대로 두었으며 "알려진 한계"로 공개한다.)

- [x] **B06 해안 전 구간 재구성**  
      상세 해안선을 따라 연속된 육지와 바다를 구분하고 해당 시기 영토가 바다에 닿는 구간을 근거에 따라 연결한다. 양 끝이 육지인 선, 긴 직선, 만, 반도, 삼각주와 국경의 바다 쪽 끝을 포함한다. 해안선과 국가 채움의 외곽을 동일한 기준에서 생성한다.  
      **테스트** 해당 묶음의 모든 상세 해안 타일에서 예상 귀속 육지와 실제 채움의 차이를 양방향으로 잰다. 빈 띠의 면적·연속 길이·최대 폭, 바다 침범, 다른 나라 덮임, 옛 외곽선 노출을 기록한다. 예상 귀속이 확정된 구간의 설명되지 않은 누락과 침범은 0건이어야 한다. 해안이 없는 국가도 목록상 해당 없음의 근거를 남긴다.

- [x] **B07 내륙 국경 재구성**  
      인접국 양쪽의 동시대 자료를 대조하고 강·분수계·산줄기·조약상 직선·불확실한 변경을 구분한다. 자료가 지지하는 굴곡을 실제 좌표로 복원하고 주변 나라와 단일 경계를 공유한다.  
      **테스트** 모든 구간의 근거 대비 최대 이탈 거리와 기준점 오차를 B03 허용치와 비교한다. 장거리 직선과 반복 직각은 전부 사유를 기록한다. 공통 좌표 불일치, 삼국 접점 분리, 새 틈과 중복 채움은 0건이어야 한다. 정당한 직선이 휘어지거나 강이 바뀐 시기에 현재 물길로 고정되면 실패한다.

- [x] **B08 섬·월경지·속령·분쟁 구간 재검토**  
      상세 육지 구성요소와 역사 자료의 섬 목록을 양방향 대조한다. 작은 섬과 군도, 호수 안 섬, 해외 영토, 공동 통치, 상위 집단, 학설별 대체 영토의 귀속과 유효 기간을 각각 추적한다.  
      **테스트** 가장 가까운 나라로 자동 귀속되는 사례, 해협을 가로지르는 색상, 작은 국가 소실, 중복 선택과 학설 전환 후 잔상을 검사한다. [기존 겹침 216쌍](full-border-overlaps.csv)과 그보다 작은 교차도 재분류하고, 알려진 6개 근거 경고의 처리 결과를 남긴다. 출처와 사용자 승인이 필요한 건은 승인 전에 공개 자료로 승격하지 않는다.

- [x] **B09 묶음별 화면·근거 승인**  
      국가 및 독립 영토 구성요소마다 전체 범위, 최대 확대, 좌우 회전, 이웃 국가 접점, 해안과 도서를 확인한다. 전체 외곽이 촬영 범위에 들어오도록 카메라를 경계선을 따라 이동한다.  
      **테스트** 모든 고유 표시 상태의 국가별 전후 화면과 자동 검사 결과를 연결한다. 같은 화면의 증거 재사용은 영토·이웃·학설·해안 타일·스타일·카메라가 동일한 경우에만 허용하고 연도별 참조를 남긴다. 검토자가 국가별 비교표와 이상 구간 원본을 확인한다. 미검사·실패·미승인 변경이 있으면 묶음을 닫지 않는다. 근거 부족은 조사 내역과 보류 이유를 독립 검토받아 별도 대장으로 넘길 수 있지만 해결 실적에는 포함하지 않는다.

### 통합과 최종 판정

2026-12-23 최종 독립 리뷰가 두 차례 수정 요청 뒤 커밋 b3a0570을 기술 승인했다. 시기 전환 200ms 목표는 이루지 못했다(256~441ms). 보고서는 `docs/review/boundaries/final.md`.

- [x] **B10 전체 시대 통합 검사**  
      모든 묶음을 병합하고 시대·지역 경계를 가로지르는 공동 구간, 누락된 원격 영토, 상충하는 귀속과 재생 시점의 깜박임을 확인한다.  
      **테스트** B01 목록을 새로 생성해 모든 연도와 학설 조합을 다시 대조한다. 기존 감사와 새 해안·출처·화면 검사를 모두 실행한다. 원본과 달라진 구간에는 승인된 변경 기록이 정확히 하나 연결돼야 한다. 원본 보존 검사는 원본 계층에 유지한다. 의도한 재구축을 통과시키려고 기존 검사를 끄지 않는다.

- [x] **B11 배포용 화면과 성능 검사**  
      데스크톱과 모바일에서 지도 선택, 검색, 연도 비교·재생, 학설 변경, 지형·강·교역로, 사이드바와 공유 링크를 점검한다.  
      **테스트** 360×740, 390×844, 844×390, 1024×768, 1366×800과 제보 크기 1138×955에서 고정 사례를 반복한다. 상세 타일 전환, 느린 통신과 재시도, 캐시 초기화, 비교 진입·종료 20회를 포함한다. 기존 목표인 시기 전환 200ms 이하와 시기 파일 평균 300KB 이하를 유지하고 추가 타일 비용, 초기 로드, 프레임 시간, 메모리를 별도 보고한다. 자료 정밀도를 조용히 낮춰 성능 기준을 맞추지 않는다.

- [x] **B12 독립 최종 감사와 출시 판단**  
      새 리뷰 세션이 입력 목록에서 출발해 전수 결과와 묶음별 승인 이력을 재구성한다. 국가·시대별 재구축, 유지, 보류, 실패, 미검사 건수와 남은 화면 사례를 공개한다.  
      **테스트** 깨끗한 빌드에서 아래 전체 명령과 핵심 화면을 재현한다. 좌표 검사의 미검사, 재현 실패, 미승인 변경, 설명되지 않은 귀속 오류가 있으면 완료를 거부한다. 근거 부족이나 논쟁으로 미결인 구간은 건수와 위치를 "알려진 한계"로 공개하고 전면 완료로 표시하지 않는다. 이 보류만으로 출시를 막지는 않으며 출시 여부는 사용자가 정한다. 이전 승인 자료로 복구하는 절차도 재현한다. 최종 승인 후에도 자동 머지·배포하지 않는다.

## 고정 회귀 화면과 측정 규칙

| 연도·지역                   | 위도, 경도, 고도               | 반드시 확인할 현상                                |
| --------------------------- | ------------------------------ | ------------------------------------------------- |
| 1818 프랑스 남부·리구리아   | 42.761657, 5.715750, 0.169872  | 육지 안쪽의 옛 직선, 회색 해안 띠, 국경 끝과 소국 |
| 1818 이탈리아 남부·시칠리아 | 39.533853, 15.952162, 0.169872 | 반도 양쪽과 섬 둘레, 해협, 아드리아해 맞은편      |
| 1818·2024 세토내해          | 34.431981, 133.531981, 0.08    | 삼각형, 섬별 귀속과 해협                          |
| 538 한반도                  | 35.937840, 128.045613, 0.08    | 삼국 접점, 낙동강, 남해안                         |
| 1815 중부 유럽              | 50.650000, 10.530000, 0.08     | 월경지와 작은 국가의 색상·선택                    |
| 2024 동북아                 | 49.980000, 127.480000, 0.08    | 계단형 국경과 하천 근거                           |

- 연도와 카메라를 URL에 고정하고 화면 크기, 기기 배율, 레이어, 학설, 캐시 상태, 타일 준비 상태를 기록한다. 전경·제보 배율·고도 0.08과 양방향 회전 후의 결과를 비교한다. 촬영 전 로딩 완료와 실제 이동 여부를 확인한다.
- 해안의 예상 귀속은 출처 대장에서 독립적으로 만들고 무주지·자료 공백·해안 변화·분쟁은 따로 표시한다. 현재 국가 색으로 예상 영역을 역산하지 않는다. 픽셀 혼합은 경계 1픽셀 안에서만 별도 분리하고 그 안도 지리 좌표로 검사한다. 화면을 통과해도 좌표 오차나 잘못된 선택이 있으면 실패다.
- [기존 메시 후보 10건](mesh-candidates.csv)도 다시 검사한다. 삼각형 검사, 전체 선 길이 감소, 평균 오차 개선 중 하나만으로 화면 합격을 선언하지 않는다. 새 결함은 해당 국가와 같은 구조를 쓰는 모든 시기에 회귀 사례로 추가한다.

## 실행 명령과 산출물

현행 명령은 아래 순서를 기본으로 한다. B04에서 추가할 전수 목록·출처·귀속 마스크·화면 검사 명령은 구현 후 이 목록과 CI에 등록한다. `audit:slivers`는 파일을 갱신하므로 격리한 검증 사본에서 실행하고 차이를 검토한다. 생성된 `data-raw/`와 `public/data/`는 직접 편집하지 않는다.

```sh
npm run build:data
npm run typecheck
npm run lint
npm run format:check
npm test
npm run validate:overlay
npm run validate:events
npm run validate:geography
npm run validate:trade
npm run validate:histories
npm run validate:reviews
npm run audit:inventory
npm run audit:baseline
npm run audit:evidence
npm run audit:graph
npm run audit:control
npm run audit:borders
npm run audit:slivers
npm run audit:shores
npm run audit:mesh
node scripts/remaining/check-junctions.ts
BASE_PATH=/honil/ npm run build
git diff --check
npm run preview
```

최종 산출물은 국가·시대별 경계 목록, 근거와 허용 오차 대장, 버전별 경계 자료, 전후 비교 화면, 미해결 구간 지도와 목록, 각 단계 승인 기록, 재현 및 복구 절차다. 결과 보고서 첫 화면에 전체 대상 수와 미해결 수를 함께 제시한다.
