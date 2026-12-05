# 명세 — ITS 시간표 방향 배정 (bttDirection 관례)

상태: ✅ 확정 (2026-12-05) · 변경 ID: `010--its-btt-direction-convention`

## REQ-DATA-3: 시간표 방향 배정 정합 (crawl-static)

- ITS `routeBusService.getBusTimeInfo`의 `bttDirection`은 **같은 brtNo 내 brtId
  오름차순 기준**으로 해석한다 — `"1"` = 작은 brtId 방면, `"2"` = 큰 brtId 방면.
  API는 `brtId` 파라미터를 무시하고 (brtNo, bttDirection)만으로 응답한다.
- 근거: 구 Bus HeXA 운영 크롤러 `old/bushexa/crawler/timetable_crawl.py`
  `_busno_directions()` (route_id 정렬 후 작은 쪽 = direction 1) + 2026-12-05
  양 사이트 30조합 전수 비교 실측. 단일 참조: `001`/`data/its-api-notes.md`.

#### 시나리오: 방면 스펙 정의

- **WHEN** `ROUTE_SPECS`의 방면에 `bttDirection`을 지정한다
- **THEN** 같은 노선의 두 방면 중 **brtId가 작은 쪽이 `"1"`**, 큰 쪽이 `"2"`이다
- **AND** registry(ITS 웹 UI getGridList)의 updown 표기는 근거로 쓰지 않는다
  — 713·743·753·1115에서 registry와 실측이 반대였다 (001 초기 결함)

#### 시나리오: 라벨-시각 정합

- **WHEN** timetables/*.json의 엔트리 `(dir, originKo)`가 크롤된다
- **THEN** `originKo`는 그 `dir` 방면 스펙의 `timetableOriginKo`와 일치하고,
  `times`는 **그 기점에서 출발하는** ITS 시각이다
- **AND** 그 dir은 routes.json의 같은 방면(dirKey·routeId)과 일치한다
  (예: 713 myeongchon = 195000178 = UNIST 기점→명촌)

#### 시나리오: 기준 사이트 정합 (회귀 기준)

- **WHEN** 구 Bus HeXA(`/busno?bus&day&dep`)와 본 사이트 timetables JSON을
  route×요일×방향으로 전수 비교한다 (5노선 × 3요일 × 2방향 = 30조합, 멀티셋 비교)
- **THEN** 전 조합의 시각 목록이 일치한다 (2026-12-05: 30/30)
- **AND** 방향 스왑 가정에서도 일치하면 안 된다 — 직접 비교만으로 일치해야 한다

#### 시나리오: 513 불변

- **WHEN** 위 관례를 513에 적용한다 (421<422)
- **THEN** registry 표기와 실측이 우연히 일치하므로 기존 스펙·데이터는 불변이다

#### 시나리오: 스키마 검증 한계 문서화

- **WHEN** 라벨-시각 정합이 깨진 JSON이 크롤된다 (본 변경 전 상태)
- **THEN** REQ-DATA-1의 zod 스키마 검증은 이를 잡지 못한다 (형식만 검사)
- **AND** 방향 정합 검증은 REQ-DATA-3의 전수 비교 시나리오(수동/재발 시)로 수행한다
