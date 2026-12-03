# 제안 — UNIST 버스 정보 웹앱 초기 구현 (GitHub Pages 정적 클론)

- **변경 ID**: `001--initial-implementation`
- **상태**: ✅ 확정 (2026-12-04, 미해결 질문 Q1~Q5 사용자 답변 반영)
- **관련 문서**: [specs/spec.md](specs/spec.md) · [design.md](design.md) · [tasks.md](tasks.md) · [data/its-api-notes.md](data/its-api-notes.md)

## 배경 (Why)

기존 `bus.hexa.pro`는 HeXA 소속의 Flask 백엔드 + SQLite + 크롤러 데몬으로 구동되는
서버 호스팅 서비스다. 운영 부담(서버·API 키·데몬 관리)을 없애고 HeXA에서 독립된
학생 서비스로 만들기 위해, **GitHub Pages 정적 사이트**(`https://unistbusinfo.github.io`)로
클론한다. 데이터 수집은 GitHub Actions가 담당한다.

## 확정된 결정 (2026-12-04)

| # | 질문 | 결정 |
|---|---|---|
| Q1 | 513 실시간 데이터 공급 방식 | **A — GitHub Actions 5분 폴링 → `live` 브랜치.** 단, 이 액션이 만드는 커밋은 절대 누적하지 않고 **항상 1개 커밋을 덮어썼다(force push)** |
| Q2 | 페이지 스코프 | **`/`(출발 게시판) + `/unist`(UNIST 노선 카드) 2개만.** 라우트명은 자유롭게 조정 가능 |
| Q3 | 테마 | **tweakcn Starry Night** (라이트/다크) |
| Q4 | 서비스명·브랜딩 | **유니스트 버스 정보 / UNIST Bus Info**, 호스팅 `https://unistbusinfo.github.io` |
| Q5 | KTX·부산·서울 여행 안내 | **이번 변경에서 제외** (미래 변경으로 분리) |

## 무엇을 바꾸는가 (What)

| 항목 | 기존 (bus.hexa.pro) | 신규 (unistbusinfo.github.io) |
|---|---|---|
| 런타임 | Flask 3 + HTMX + SQLite + supervisord | React SPA (Vite, 정적 빌드) |
| 호스팅 | 자체 서버 (hexa.pro) | GitHub Pages (org root 사이트) |
| 실시간 데이터 | 울산 BIS openapi (API 키) + 크롤러 데몬 | GitHub Actions가 울산 ITS 웹 API를 5분 주기 수집 → `live` 브랜치 **단일 커밋 force-push** |
| 시간표 데이터 | 자체 크롤 + 수동 편집(admin) | GitHub Actions가 울산 ITS에서 주간 크롤 → 정적 JSON 커밋 (변경 시에만) |
| 데이터 소스 | TAGO/울산 openapi (키 필요) | `www.its.ulsan.kr` 웹 API (키 불필요, 서버 사이드에서만 사용 — CORS 제약) |
| 페이지 | 11개 (board·lite·busno·stops·unist·timetable·running·info·busan·seoul·ktx) | **2개** (`/` 출발 게시판, `/unist` 노선 카드) |
| 테마 | 인디고 사이드바 + 주황 강조 (자체 CSS) | shadcn/ui + tweakcn **Starry Night** (라이트/다크) |
| 브랜딩 | HeXA 로고 | 신규 **유니스트 버스 정보 / UNIST Bus Info** 로고·파비콘 (vectorcraft 제작) |
| 관리자 기능 | `/admin` | **제거** — 데이터는 Actions 워크플로우로 갱신 |

## 핵심 제약 (사전 검증 완료 — data/its-api-notes.md)

1. **GitHub Pages는 정적이다.** 서버 코드 없음.
2. **울산 ITS 웹 API는 브라우저에서 직접 호출할 수 없다.** CORS 응답 헤더가 두 벌로
   중복되어 브라우저가 거부한다(`MultipleAllowOriginValues` 실측). POST 전용.
   → **서버 사이드(GitHub Actions 러너)에서만 호출.**
3. **`its.ulsan.kr` iframe embed는 가능**하지만 cross-origin이라 데이터를 읽을 수 없고,
   Q1 결정상 지도 페이지는 만들지 않는다. 대신 게시판에 **공식 지도 외부 링크**를 제공한다.
4. **UNIST 정류장 관계**: 513만 UNIST를 중간 정류장으로 경유(캠퍼스 루프: 입구→정문→본관→정문→입구,
   서비스 ID 40229~40234). 713·743·753·1115은 UNIST가 기점(서비스 ID 40233)이며,
   도착 예측 API가 기점 대기 차량(`bopStat=1`)까지 반환함을 실측 확인.

## 기대 효과 (Impact)

- 운영 비용 0원 (GitHub 무료 티어: public repo Actions 무제한, Pages 무료)
- 서버/데몬/API 키 관리 부담 제거
- 학생들에게 친숙한 출발 게시판·split-flap UX를 독립 브랜드로 제공
- **트레이드오프**: 513 실시간 도착 예상치는 수집 주기(5분 cron 지연 포함 실측 5~15분)만큼
  지연된다. "업데이트 N분 전" 배지로 명시하고, 분 단위 정확도가 필요하면 울산 ITS
  공식 지도 외부 링크로 안내한다.

## 범위 밖 (Out of Scope)

- `/timetable`·`/busno` 시간표 페이지, `/stops`, `/lite`, `/running`, `/admin`,
  `/busan`·`/seoul`·`/ktx` — 미래 변경으로 분리 (시간표 **데이터**는 게시판 fallback용으로 수집 유지)
- 513 소요시간 통계 자동 보정 — v1은 저장소 설정값(수동 튜닝) 사용
- KTX/철도 연계 데이터
