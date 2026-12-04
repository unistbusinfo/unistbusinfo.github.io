# 유니스트 버스 정보 (UNIST Bus Info)

울산과학기술원(UNIST) 정류장의 시내버스 출발 정보 웹앱 — **https://unistbusinfo.github.io**

[안윤표 (Raon1123)](https://github.com/Raon1123)님을 포함한 여러
[헥사](https://www.instagram.com/hexa.unist) 부원들이 관리하던
[Bus HeXA](https://bus.hexa.pro)를 계승한 서비스이며, 현재는
[황현규 (01Joseph-Hwang10)](https://github.com/01Joseph-Hwang10)가 관리합니다.

구 Bus HeXA(Flask 서버 호스팅)를 GitHub Pages 정적 사이트로 재구축했습니다.
서버 없이 GitHub만으로 운영한다: 브라우저는 정적 JSON을 읽고, GitHub Actions가
울산 ITS에서 데이터를 수집한다.

- 대상 노선: **513** (UNIST 경유) · **713 · 743 · 753 · 1115** (UNIST 기점)
- 데이터 출처: 울산광역시 교통관리센터 (울산 ITS) 웹 API — 키 불필요, 서버 사이드에서만 호출 가능
  (CORS 중복 헤더로 브라우저 직접 호출은 불가)

## 아키텍처 (요약)

```
브라우저(React SPA) ── Pages 정적 JSON(시간표) 즉시 렌더
        └── crawler 리포 Pages /live/latest.json 30초 폴링
            (5분 수집 주기, 운행시간 외 스킵, 배지 표시)

리포 구성:
  unistbusinfo.github.io   이 리포 — 앱 + 정적 데이터 + 시간표 크롤 워크플로우
  unist-bus-crawler    라이브 크롤러 — 5분 주기 도착예측 수집 → live/latest.json 커밋

이 리포의 Actions:
  deploy.yml        push(main) → 빌드 → Pages 배포
  crawl-static.yml  주 1회 — ITS 시간표·노선·정류장 크롤 → 검증 → 변경시만 커밋
```

- 설계 근거·제약: `specs/constitution/constitution.md` (프로젝트 헌법) ·
  `specs/changes/` (변경 계획 + ITS API 검증 노트)
- 테마: tweakcn **Starry Night** (라이트/다크) · 폰트: Pretendard (self-host)
- 페이지: `/` 출발 안내 · `/routes` 노선별 출발 · `/map` 노선도

## 개발

```bash
pnpm install
pnpm dev            # http://localhost:5173
pnpm test           # vitest
pnpm build          # dist/ 생성 (404.html SPA 폴백 포함)
pnpm crawl:static   # public/data/*.json 갱신 (ITS 크롤)
```

기여 방법은 [CONTRIBUTING.md](CONTRIBUTING.md)를, 라이선스는 [LICENSE](LICENSE)(MIT)를 참고하세요.

## 운영 노트

- 라이브 크롤링은 [unist-bus-crawler](https://github.com/unistbusinfo/unist-bus-crawler)가
  담당한다 — GCP Cloud Scheduler가 5분 주기로 repository_dispatch를 발행하고, 크롤러가
  ITS 도착예측을 수집해 그 리포 main 브랜치의 `live/latest.json`에 커밋한다 (Pages로 서빙).
  운행시간(첫차 05:00 전 30분 ~ 자정) 외에는 크롤을 스킵하고, 수집 실패는 정류장 단위로
  격리해 전 정류장 실패일 때만 커밋을 생략한다.
- 저장소는 **public을 유지**해야 한다 — Pages·Actions 무료 운영의 전제 (헌법 제1조 2항).
- `HOLIDAY_API_KEY` (공공데이터포털 한국천문연구원 특일 API, 시크릿) 가 있으면
  crawl-static이 연간 공휴일을 자동 갱신한다 (Terraform으로 셋업 — `terraform/`).
  없으면 `public/data/holidays.json` 수동 갱신 (연 1회).
- ITS API 함정(dywkVal 매핑·정류장 서비스ID·getBusTimeInfo 파라미터 위치·해외 차단 IP pinning 등)은
  `specs/changes/001--initial-implementation/data/its-api-notes.md` 참조.

## 면책

시각·도착 예상은 울산 ITS 관측과 시간표 기반 추정이며, 실제 운행은 운수사 사정으로 달라질 수 있다.
분 단위 정확한 실시간이 필요하면 [울산 ITS 공식 지도](https://www.its.ulsan.kr/route/route.do)를 이용하라.
