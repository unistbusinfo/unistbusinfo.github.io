# 제안 — TAGO 폴백·Cloud Scheduler 전환·crawler 리포 개명

- **변경 ID**: `003--tago-fallback-scheduler-rename`
- **상태**: ✅ 구현·검증 완료 (2026-12-04) · 선행 변경: `001`(초기 구현), `002`(TAGO 폴백 승인)
- **배경**: 002 검증 과정에서 두 가지 실측 문제가 발견됐고, 사용자 승인 하에 해결했습니다.

## 배경 — 002 검증에서 발견된 실측 문제

| 문제 | 실측 근거 |
|---|---|
| GitHub schedule 크론 미발화 | 신규 리포에서 04:32~09:15 KST 약 60분, `*/5`·`2-59/5` 문법 무관 0발화. workflow state active 확인 |
| raw CDN 404 캐시 | crawler 리포 `live/latest.json` 발행 후에도 raw.githubusercontent가 404을 HIT (쿼리 버스팅 무효, ICN 엣지 `x-cache: HIT` 실측) |
| ITS 러너 접속 차단 | 05:01 성공 후 05:12~08:44 연속 실패 (스페이싱 무관). 로컬에서는 .9 정상 — Azure 러너 대역 차단/스로틀 추정 |
| TAGO 도착예정 울산 미지원 | cityCode 26·260 모두 울산역·UNIST 등 전 정류장 totalCount=0. cityCode는 **26** (구 앱 `ULSAN_CITYCODE=26` 상수 확인), TAGO nodeId·routeId는 **`USB` prefix 형태** (USB196040234 등) 실측 |

## 결정·구현 내용

| # | 항목 | 내용 |
|---|---|---|
| 1 | TAGO 폴백 구현 | ITS 수집 실패 시 TAGO 버스도착정보(cityCode 26, nodeId `USB196000000+서비스ID`)로 폴백. `arrtime`(초)·`arrprevstationcnt` 필드 사용. `TAGO_API_KEY` 시크릿은 crawler 리포 terraform에서 관리 (TAGO 위치정보 API 활용신청 포함) |
| 2 | 트리거 전환 | `schedule` 크론 **제거** → GCP Cloud Scheduler(`crawl-live-dispatch`, `*/5`, Asia/Seoul)가 `repository_dispatch(crawl)` 발행. terraform codify (google provider, `crawl-live-dispatch` 잡) |
| 3 | 서빙 전환 | live.json을 crawler 리포 **main 브랜치 `live/latest.json`**에 커밋 → crawler 리포 **Pages(legacy)**가 서빙. raw 직접 참조 폐기. 클라이언트 URL 전환 |
| 4 | 리포 개명 | `unist-bus-513-crawler` → **`unist-bus-crawler`** (513 외 기점 노선도 수집). GitHub 리다이렉트는 남지만 클라이언트·terraform·문서는 즉시 새 이름 사용 |
| 5 | 정리 | current 리포 terraform의 TAGO 관리 제거 (crawler terraform으로 이관), schedule 트리거 제거, 문서 갱신 |

## 트레이드오프 (수용)

- TAGO 경로에는 **기점대기(bopStat) 정보가 없다** → TAGO 폴백 스냅샷에서 기점 노선(713·743·753·1115)은 클라이언트가 시간표 폴백으로 표시 (하이브리드 로직, REQ-BOARD-1 준수)
- TAGO `arrtime`과 ITS `remainTime`의 수치가 미세하게 다를 수 있음 — 실사용 관찰 후 필요 시 보정
- crawler 리포 main 히스토리에 스냅샷 커밋이 누적된다 (사용자 승인 — 002 후속 "커밋 누적 허용")
- Cloud Scheduler 무료 티어(잡 3개 무료) 사용, GitHub Actions는 public 무제한 — **월 $0 유지**

## 헌법 개정 (제2조 3항·제3조 1항) — decisions.md D8 참조
