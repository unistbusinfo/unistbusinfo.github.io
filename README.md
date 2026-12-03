# 유니스트 버스 정보 (UNIST Bus Info)

울산과학기술원(UNIST) 정류장의 시내버스 출발 정보 웹앱 — **https://unistbusinfo.github.io**

구 bus.hexa.pro (Flask 서버 호스팅)를 GitHub Pages 정적 사이트로 재구축한 HeXA 독립 서비스다.
서버 없이 GitHub만으로 운영한다: 브라우저는 정적 JSON을 읽고, GitHub Actions가 울산 ITS에서
데이터를 수집한다.

- 대상 노선: **513** (UNIST 경유) · **713 · 743 · 753 · 1115** (UNIST 기점)
- 데이터 출처: 울산광역시 교통관리센터 (울산 ITS) 웹 API — 키 불필요, 서버 사이드에서만 호출 가능
  (CORS 중복 헤더로 브라우저 직접 호출은 불가)

## 아키텍처 (요약)

```
브라우저(React SPA) ── Pages 정적 JSON(시간표) 즉시 렌더
        └── raw.githubusercontent.com/live/live.json 30초 폴링 (5분 수집 주기, 배지 표시)

Actions:
  deploy.yml        push(main) → 빌드 → Pages 배포
  crawl-static.yml  주 1회 — ITS 시간표·노선·정류장 크롤 → 검증 → 변경시만 커밋
  live-poll.yml     5분 cron — ITS 도착 예측 → live 브랜치 단일 커밋 force-push (커밋 비누적)
```

- 설계 근거·제약: `specs/constitution/constitution.md` (프로젝트 헌법) ·
  `specs/changes/001--initial-implementation/` (초기 구현 계획 + ITS API 검증 노트)
- 테마: tweakcn **Starry Night** (라이트/다크) · 폰트: Pretendard + 서울남산체 (self-host)

## 개발

```bash
pnpm install
pnpm dev            # http://localhost:5173
pnpm test           # vitest
pnpm build          # dist/ 생성 (404.html SPA 폴백 포함)
pnpm crawl:static   # public/data/*.json 갱신 (ITS 크롤)
node scripts/live-poll.mjs /tmp/live.json   # 라이브 수집 수동 테스트
```

## 운영 노트

- `live` 브랜치는 orphan 브랜치로, 매 5분마다 커밋 1개를 force push로 덮어쓴다.
  절대 커밋이 쌓이게 두지 않는다 (헌법 제2조 3항).
- 저장소는 **public을 유지**해야 한다 — Pages·Actions 무료 운영의 전제 (헌법 제1조 2항).
- `HOLIDAY_API_KEY` (공공데이터포털 한국천문연구원 특일 API, 시크릿) 가 있으면
  crawl-static이 연간 공휴일을 자동 갱신한다. 없으면 `public/data/holidays.json` 수동 갱신 (연 1회).
- ITS API 함정(dywkVal 매핑·정류장 서비스ID·getBusTimeInfo 파라미터 위치 등)은
  `specs/changes/001--initial-implementation/data/its-api-notes.md` 참조.

## 면책

시각·도착 예상은 울산 ITS 관측과 시간표 기반 추정이며, 실제 운행은 운수사 사정으로 달라질 수 있다.
분 단위 정확한 실시간이 필요하면 [울산 ITS 공식 지도](https://www.its.ulsan.kr/route/route.do)를 이용하라.
