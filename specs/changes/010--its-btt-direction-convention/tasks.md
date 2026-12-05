# 작업 목록 — ITS 시간표 방향 스왑 교정

상태: ✅ 완료 (2026-12-05 배포, 커밋 `eb038f6`) · 변경 ID: `010--its-btt-direction-convention`

- [x] 1.1 전수 비교 — ego-browser로 구 사이트 `/busno` 30조합 vs 본 사이트 timetables
      JSON 멀티셋 비교 → 기점 4개 노선 불일치, 스왑 가정 시 완전 일치 판정 (REQ-DATA-3)
- [x] 1.2 원인 규명 — 구 크롤러 `_busno_directions()` 관례 대조 → ITS `getBusTimeInfo`
      bttDirection 실측("1"=작은 brtId) + `001` ITS 노트 방면 표 오류 확정
- [x] 1.3 `scripts/crawl-static.ts` ROUTE_SPECS — 기점 4개 노선 8방면 `bttDirection`
      교정 + 관례 주석 (REQ-DATA-3)
- [x] 1.4 `specs/changes/001.../data/its-api-notes.md` — 방면 표 교정 + 실측 근거 기록
- [x] 1.5 `pnpm crawl:static` 재크롤 — timetables 4개 재생성, 라벨 불변·times 스왑 검증
      (513 불변 확인)
- [x] 1.6 `pnpm test` 36통과 · `pnpm build` 성공
- [x] 1.7 커밋 `eb038f6` → main push → deploy 성공 → 라이브 재검증 30/30 일치
- [x] 1.8 본 spec 소급 작성 (헌법 제6조 사후 이행)
