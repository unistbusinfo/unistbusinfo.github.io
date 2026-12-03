# 제안 — 명칭·UI 범위 조정 및 라이브 크롤러 리포 분리

- **변경 ID**: `002--naming-crawler-split`
- **상태**: ✅ 확정 (2026-12-04 사용자 지시) · 선행 변경: `001--initial-implementation`

## 결정 목록 (사용자 지시 그대로)

| # | 항목 | 결정 |
|---|---|---|
| C1 | Split-flap 뷰 | **삭제** (컴포넌트·토글·CSS·서울남산체 폰트 전부) |
| C2 | 브랜딩 문구 | "HeXA 독립 서비스" 삭제 → **Bus HeXA(관리: 안윤표 [Raon1123](https://github.com/Raon1123))를 계승한 서비스, 현재 관리: 황현규 [01Joseph-Hwang10](https://github.com/01Joseph-Hwang10)** 표기 |
| C3 | 탭·페이지 명칭 | "출발 게시판" → **출발 안내** / "UNIST 노선 카드" → **노선별 출발** |
| C4 | 게시판 행 수 | **최대 10행**만 표시, "전체보기" 버튼으로 확장 |
| C5 | "정적 예상" 문구 | 제거 (기계적 표현 — 시간표 소스 배지로 충분) |
| C6 | 라우트 | `/unist` → **`/routes`** |
| C7 | 노선 카드 방면 | 513 카드에 삼남·덕하 방면이 섞여 삼남 방면이 안 보이던 문제 → **방면별 카드 분리** (6카드) |
| C8 | 라이브 크롤러 | **별도 리포 `unistbusinfo/unist-bus-513-crawler`로 전부 이전** — main 리포에서 live-poll 제거, 클라이언트는 crawler 리포의 live.json을 읽음. **live 브랜치는 일반 커밋 누적(감사 로그) — force-push 단일 커밋 요구사항은 crawler 리포에 적용되지 않음 (2026-12-04 사용자 완화)** |
| C9 | 크롤링 시간 | **운행시간 외(막차 이후~첫차 이전) 크롤 스킵** |
| C10 | HOLIDAY_API_KEY | ego-browser로 공공데이터포털 발급 시도 (막히면 사용자 인증 handoff) → **Terraform**으로 GitHub secret 셋업 (`terraform/`) |
| C11 | 라이선스·기여 | **MIT LICENSE** · **CONTRIBUTING.md** 추가 |

## 영향 범위

- 헌법 개정 (제6조 2항): 제2조 3항(라이브 브랜치 소재 리포), 제4조 2항(전광판·서울남산체 삭제)
- main 리포: UI 컴포넌트·i18n·라우팅·README·LICENSE·CONTRIBUTING·terraform/
- 신규 리포 `unist-bus-513-crawler`: crawl-live.mjs + crawl.yml + live 브랜치 + LICENSE
- main 리포의 `live` 브랜치는 삭제 (crawler 리포로 이관)

## 비고

- 001의 REQ-BOARD-3(split-flap)은 본 변경으로 폐기된다. 001 문서는 이력으로 보존.
- 성능 최적화(폰트 서브셋)는 서울남산체 제거로 자연 개선 — Pretendard 3종만 남음.
