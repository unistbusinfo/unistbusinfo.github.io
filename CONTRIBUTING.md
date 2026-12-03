# 기여 가이드 (CONTRIBUTING)

유니스트 버스 정보에 기여해 주셔서 감사합니다! 이 문서는 개발 환경 구성과
프로젝트 관습을 정리한 것입니다.

## 개발 환경

- Node.js 22+ · pnpm 12+
- 의존성 설치: `pnpm install`

```bash
pnpm dev            # 개발 서버 (http://localhost:5173)
pnpm test           # Vitest 유닛 테스트
pnpm build          # 프로덕션 빌드 (dist/)
pnpm crawl:static   # 울산 ITS에서 시간표·노선·정류장 재수집 (public/data 갱신)
```

## 프로젝트 관습

1. **문서·커밋 메시지는 한국어**를 사용합니다. 코드 식별자(변수·함수명)는 영어.
2. **[헌법](specs/constitution/constitution.md)을 먼저 읽어 주세요.** 모든 변경이
   준수해야 하는 원칙(정적 호스팅 전용, 데이터 소스, 테마, 투명성 등)을 담고 있습니다.
3. **기능 변경은 착수 전에** `specs/changes/<번호>--<이름>/proposal.md`를 작성합니다.
   규모가 작으면 proposal 한 편이면 충분하고, 설계 선택지가 있으면 design.md를 덧붙입니다.
4. ITS API 함정(dywkVal 매핑, 정류장 서비스ID/노드ID 구분, getBusTimeInfo 파라미터 위치,
   해외 차단 IP pinning)은
   [its-api-notes.md](specs/changes/001--initial-implementation/data/its-api-notes.md)를
   단일 참조로 삼습니다. 함정에 의존하는 코드를 고칠 때는 그 문서도 함께 갱신합니다.

## 데이터 파이프라인

- **시간표·노선·정류장** (`public/data/*.json`): 수동 편집 금지 — `pnpm crawl:static`으로
  재수집한 결과를 커밋하거나, `crawl-static` 워크플로우를 수동 실행
  (`gh workflow run crawl-static`) 하세요. 예외 파일: `holidays.json`·`travel-estimates.json`.
- **라이브 데이터** (`live.json`): 별도 리포
  [unist-bus-513-crawler](https://github.com/unistbusinfo/unist-bus-513-crawler)가
  5분 주기로 수집합니다. 이 리포에서 관리하지 않습니다.

## PR 체크리스트

- [ ] `pnpm test` 통과
- [ ] `pnpm build` 통과
- [ ] UI 변경 시 ko/en 두 언어에서 확인
- [ ] 데이터 스키마 변경 시 zod 스키마(`scripts/crawl-static.ts`) 동기화
- [ ] 헌법과 충돌하지 않는지 (충돌하면 헌법 개정 PR을 먼저/함께 제안)

## 라이선스

기여한 내용은 [MIT LICENSE](LICENSE)로 배포됩니다.
