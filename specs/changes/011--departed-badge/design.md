# 설계 — 출발 경과 배지

상태: ✅ 확정·구현 완료 (2026-12-06, 커밋 `2b28898`) · 변경 ID: `011--departed-badge`

## 1. 표시 조건

`board.ts`는 변경하지 않는다 — 행 생성·컷오프 로직은 `004` 그대로이며 문제는 표시 계층만이다.

```
배지 표시 = deltaMin ≤ 0 AND status ∈ {scheduled, origin-wait}
```

- scheduled(origin 시간표)·origin-wait(라이브 기점대기)의 timeText는 UNIST 기점 출발 시각이므로
  경과 시 "출발"이 옳다.
- estimate(513 도착예상)는 timeText가 UNIST 도착 예상이다 — 경과해도 "출발"이 아니라
  "도착" 계열 문구가 되어야 하므로 제외한다. 현재 travel-estimates(45/15분)에서
  estimate 행의 deltaMin ≤ 0은 도달 불가능하다(dep ≥ cutoff − travel ≥ now + 13).
- approaching은 deltaMin ≥ 0이 구조상 보장되며, 방어 게이트로도 제외한다.

## 2. 컴포넌트

`components/DepartedBadge.tsx` (신규) — 게이트를 컴포넌트 안에 넣어 BoardPage·RoutesPage가
`<DepartedBadge row={row} />` 한 줄로 쓰게 한다. 게이트가 REQ-BOARD-10의 단일 구현점이 된다.

칩 스타일은 SourceBadge와 동일 크기(`text-[11px]`·`rounded-full`·`px-1.5`·`py-0.5`)에
`bg-secondary/25 text-secondary-foreground` — secondary(골드)는 전광판 강조색이라 "출발"
상태와 어울리고, 라이트(#f7c873계)/다크(#ffe066계) 변수 전환으로 양쪽 대비가 확보된다.

배치:

- 게시판 시각 셀: `{timeText} {카운트다운 또는 출발 배지} {출처 배지}` — 카운트다운과
  출발 배지는 동시에 뜨지 않는다(deltaMin 부호로 상호배타).
- 카드 출발 행: `{timeText} {출처 배지} {출발 배지} {상세 문구}`

## 3. i18n 추가 키

| 키 | ko | en |
|---|---|---|
| `board.departed` | 출발 | Departed |
| `board.departed.hint` | 출발 시각이 지났습니다 | Departure time has passed |

## 4. 테스트 (`DepartedBadge.test.tsx` 신규 — RTL)

I18nProvider로 감싸 렌더한다(jsdom 환경 — vite.config test 설정 재사용):

1. deltaMin −2·scheduled → "출발" 표시
2. deltaMin 0·origin-wait → 표시 (출발 분 경계)
3. deltaMin 5·scheduled → 미표시
4. deltaMin 0·approaching → 미표시 (방어 게이트)
5. deltaMin −2·estimate → 미표시 (도착예상 행 제외)
6. EN 모드에서 "Departed" 표시
