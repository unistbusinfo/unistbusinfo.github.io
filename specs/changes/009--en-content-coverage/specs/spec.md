# 명세 — EN 콘텐츠 커버리지

상태: ✅ 확정 (2026-12-04) · 변경 ID: `009--en-content-coverage`

## REQ-ENC-1: 게시판·카드 위치 문구 (D1·D2 — 008 tasks 2.3 해소)

#### 시나리오: EN 게시판 위치 열

- **WHEN** EN으로 출발 안내 게시판 또는 노선별 출발 카드를 본다
- **THEN** 위치·상세 문구의 정류장명은 영문이다 — "from Deokha Garage",
  "departing UNIST (origin)", "Samnamsinhwa · arriving in 3 min"
- **WHEN** KO로 본다
- **THEN** 기존 한국어 문구가 유지된다 ("덕하공영차고지 출발" 등)

#### 시나리오: 미지 위치명 폴백

- **WHEN** 실시간 위치명이 사전에 없는 ITS 명칭이다
- **THEN** EN에서도 해당 이름은 한국어 그대로 표시된다 (fail-soft, 빈 문자열·
  오류 없음)

## REQ-ENC-2: 지도 SVG 라벨 (D3·D4)

#### 시나리오: EN 지도 보기

- **WHEN** EN으로 `/map` 지도 보기를 연다
- **THEN** 정류장 라벨 24개가 영문이다 (Samnam, Ulsan Station, Beomseo MS,
  Gulhwa Jugong, City Hall, Gongeoptop, Deokha, Guyeong, Sinbok Intersection,
  Univ. of Ulsan, Sandan Campus, Samsan, Taehwagang Stn., Myeongchon,
  Cheonsang, Taehwaru, Seongnam-dong, Courthouse, Taehwagang Stn. Plaza,
  Nammok, Hyundai Heavy Ind.·Ulsan Univ. Hospital(2줄), Ilsan Beach, Kkotbawi)
- **AND** 수역 라벨(Taehwa River·East Sea·Ulsan Bay)과 철도 라벨
  (KTX Gyeongbu HSR · to Seoul 등)이 영문이다
- **WHEN** KO로 본다
- **THEN** 기존 한국어 라벨이 그대로다

## REQ-ENC-3: 지도 정류장 상세 패널 (D3·D4)

#### 시나리오: EN 정류장 선택

- **WHEN** EN 지도에서 정류장을 누른다
- **THEN** 패널 정류장명이 영문이고, 철도 환승 문구·분기 안내 note가 영문이다
  (예: "Transfer to the Donghae Line at Taehwagang Station. …")
- **WHEN** KO로 누른다
- **THEN** 기존 한국어 문구가 유지된다

## REQ-ENC-4: 지도 목록 보기 (D3·D4)

#### 시나리오: EN 목록 보기

- **WHEN** EN으로 목록 보기 전환한다
- **THEN** 5개 노선 체인의 정류장 명칭이 영문이다 (UNIST 행은 강조 유지,
  ‡ 분기 표식 유지)

## REQ-ENC-5: 접근성 라벨·크레딧 (D5)

#### 시나리오: EN 지도 접근성

- **WHEN** EN 지도의 SVG `aria-label`·정류장 `aria-label`·노선 pill
  `aria-label`을 읽는다
- **THEN** 각각 영문이다 — "Bus route map (schematic, approximate locations)",
  "{name} stop — route {lines}", "Show route {no} only"
- **AND** 지도 하단 크레딧이 영문이다 ("Schematic based on real locations ·
  distances not to scale")
- **WHEN** KO로 본다
- **THEN** 기존 한국어 문구가 유지된다
