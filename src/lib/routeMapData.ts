// 노선도 정적 데이터 — 구앱 bus.hexa.pro/info "Bus Route Map"을 계승 (007).
// HeXA 브랜딩 자산은 제외(헌법 제1조 3항)하고 지리 개략도·정류장·노선 정보만 이식했다.
// 2026-10-03 울산 시내버스 개편(743 구영리 안쪽 길·1115 아산로 전환)이 반영된 상태다.
// 출처: 울산버스 공지(구앱 info 페이지 인용)·북구 공지 PDF — specs/changes/006·007 참조.

export const ROUTE_MAP_LINES = ["513", "713", "743", "753", "1115"] as const;
export type MapRouteNo = (typeof ROUTE_MAP_LINES)[number];

/** 노선 고유색 — 지도·칩·pill 공용 (라이트 기준, 다크는 칩 텍스트에만 .route-* 클래스 사용) */
export const ROUTE_COLORS: Record<MapRouteNo, string> = {
  "513": "#D32F2F",
  "713": "#388E3C",
  "743": "#1976D2",
  "753": "#7B1FA2",
  "1115": "#F57C00",
};

/** 칩·목록 카드 헤더의 방면 요약 */
export const ROUTE_SUMMARIES: Record<MapRouteNo, { ko: string; en: string }> = {
  "513": { ko: "삼남–덕하", en: "Samnam–Deokha" },
  "713": { ko: "UNIST–명촌", en: "UNIST–Myeongchon" },
  "743": { ko: "UNIST–명촌", en: "UNIST–Myeongchon" },
  "753": { ko: "UNIST–명촌", en: "UNIST–Myeongchon" },
  "1115": { ko: "UNIST–꽃바위", en: "UNIST–Kkotbawi" },
};

/** 노선 대표 경로 (SVG path d) — 구앱 개략도 좌표 그대로 */
export const ROUTE_PATHS: Record<MapRouteNo, string> = {
  "513":
    "M 110.0 244.0 L 226.0 244.0 L 348.5 121.5 L 506.2 121.5 L 525.8 131.2 L 572.7 131.2 L 624.2 182.8 L 691.3 182.8 L 743.4 234.8 L 750.3 255.5 L 794.5 299.7 L 812.9 308.9 L 864.0 360.0 L 1092.8 360.0 L 1092.8 408.2 L 1096.0 427.8 L 1096.0 524.2 L 1099.2 543.8 L 1099.2 640.2 L 1096.0 659.8 L 1096.0 824.0",
  "713":
    "M 342.0 128.0 L 525.2 128.0 L 574.0 176.8 L 574.0 128.0 L 632.0 128.0 L 748.0 128.0 L 748.0 234.8 L 811.9 298.8 L 1028.2 298.8 L 1047.8 302.0 L 1154.0 302.0 L 1260.2 408.2 L 1318.2 408.2 L 1337.8 421.2 L 1386.0 421.2 L 1434.2 421.2 L 1453.8 418.0 L 1502.0 418.0 L 1560.0 360.0 L 1618.0 302.0 L 1618.0 244.0",
  "743":
    "M 342.0 134.5 L 522.5 134.5 L 580.5 192.5 L 580.5 129.9 L 639.8 189.2 L 688.7 189.2 L 738.8 239.4 L 745.7 260.1 L 802.8 317.1 L 802.8 360.0 L 802.8 408.2 L 809.2 427.8 L 809.2 479.2 L 864.0 534.0 L 922.0 534.0 L 1086.2 534.0 L 1105.8 537.2 L 1155.3 537.2 L 1207.4 485.2 L 1223.5 473.7 L 1269.4 427.8 L 1328.0 427.8 L 1386.0 427.8 L 1434.2 427.8 L 1453.8 424.5 L 1504.7 424.5 L 1564.6 364.6 L 1611.5 317.7 L 1611.5 244.0",
  "753":
    "M 342.0 115.0 L 506.2 115.0 L 525.8 124.8 L 564.2 124.8 L 583.8 121.5 L 632.0 121.5 L 754.5 121.5 L 754.5 232.1 L 809.2 286.9 L 809.2 360.0 L 809.2 408.2 L 802.8 427.8 L 802.8 466.2 L 806.0 485.8 L 806.0 650.0 L 864.0 708.0 L 1038.0 708.0 L 1092.8 653.2 L 1092.8 530.8 L 1152.7 530.8 L 1202.8 480.6 L 1218.9 469.1 L 1266.8 421.2 L 1318.2 421.2 L 1337.8 414.8 L 1386.0 414.8 L 1434.2 414.8 L 1453.8 411.5 L 1499.3 411.5 L 1555.4 355.4 L 1624.5 286.3 L 1624.5 244.0",
  "1115":
    "M 342.0 141.0 L 519.8 141.0 L 567.5 188.7 L 567.5 134.5 L 632.0 134.5 L 741.5 134.5 L 741.5 237.5 L 809.2 305.2 L 1041.2 305.2 L 1099.2 363.2 L 1099.2 418.0 L 1154.0 418.0 L 1207.4 471.4 L 1264.1 414.8 L 1318.2 414.8 L 1337.8 408.2 L 1386.0 408.2 L 1453.8 408.2 L 1502.0 360.0 L 1560.0 302.0 L 1734.0 476.0 L 1763.0 476.0 L 1792.0 476.0 L 1850.0 418.0 L 1908.0 476.0 L 1908.0 650.0 L 1908.0 708.0 L 1850.0 766.0",
};

export type MapAnchor = "start" | "middle" | "end";

export type MapText = {
  text: string;
  /** 영문 표기 — EN에서 en 우선, 없으면 text 폴백 (009 D3) */
  en?: string;
  x: number;
  y: number;
  anchor: MapAnchor;
  /** 2줄 라벨 (현대중공업·울산대학병원) */
  lines?: string[];
  /** lines의 영문 — en과 함께 사용 (009 D3) */
  linesEn?: string[];
};

/** 수역·하천 (개략) */
export const MAP_WATER = {
  sea: "M 1652.8 510.8 L 1687.6 592.0 L 1722.4 679.0 L 1751.4 795.0 L 1734.0 911.0 L 2140.0 911.0 L 2140.0 157.0 L 2024.0 157.0 L 2000.8 331.0 L 1977.6 505.0 L 1995.0 638.4 L 1971.8 777.6 L 1896.4 829.8 L 1826.8 777.6 L 1826.8 621.0 L 1803.6 557.2 L 1763.0 522.4 L 1699.2 505.0 Z",
  river:
    "M 365.2 215.0 L 475.4 215.0 L 545.0 157.0 L 597.2 157.0 L 632.0 209.2 L 666.8 273.0 L 846.6 273.0 L 893.0 331.0 L 1096.0 331.0 L 1212.0 354.2 L 1444.0 354.2 L 1536.8 328.1 L 1606.4 371.6 L 1652.8 429.6 L 1676.0 516.6",
  labels: [
    { text: "태화강", en: "Taehwa River", x: 939, y: 336, anchor: "start" },
    { text: "동해", en: "East Sea", x: 2036, y: 360, anchor: "start" },
    { text: "울산만", en: "Ulsan Bay", x: 1763, y: 737, anchor: "middle" },
  ] as MapText[],
};

/** 철도 (검은 점선) */
export const MAP_RAILS: { key: string; d: string; labels: MapText[] }[] = [
  {
    key: "ktx",
    d: "M 226.0 75.8 L 226.0 429.6",
    labels: [
      { text: "KTX 경부고속선 · 서울 방면", en: "KTX Gyeongbu HSR · to Seoul", x: 217, y: 92, anchor: "end" },
      { text: "KTX 경부고속선 · 부산 방면", en: "KTX Gyeongbu HSR · to Busan", x: 235, y: 430, anchor: "start" },
    ],
  },
  {
    key: "donghae",
    d: "M 1444.0 75.8 L 1444.0 360.0 L 1502.0 418.0 L 1096.0 824.0 L 1049.6 870.4",
    labels: [
      { text: "동해선 · 포항 방면", en: "Donghae Line · to Pohang", x: 1453, y: 92, anchor: "start" },
      { text: "동해선 · 부산 방면", en: "Donghae Line · to Busan", x: 1041, y: 870, anchor: "end" },
    ],
  },
];

export type MapMarker =
  | { kind: "circle"; cx: number; cy: number; color: string }
  | { kind: "box"; x1: number; y1: number; x2: number; y2: number }
  /** 철도 환승 정류장 — 정류장 주위 링 */
  | { kind: "ring-circle"; cx: number; cy: number; color: string };

export type MapStation = {
  id: string;
  label: string;
  /** 정류장 영문명 — EN 표시용 (009 D3) */
  labelEn: string;
  /** 정차 노선 번호 */
  lines: MapRouteNo[];
  marker: MapMarker;
  /** 태화강역: 정류장 옆 철도 링 (box 마커에 겹침) */
  railRing?: { x1: number; y1: number; x2: number; y2: number };
  rail?: string;
  railEn?: string;
  note?: string;
  noteEn?: string;
};

export const MAP_STATIONS: MapStation[] = [
  { id: "sammam", label: "삼남", labelEn: "Samnam", lines: ["513"], marker: { kind: "circle", cx: 110, cy: 244, color: "#D32F2F" } },
  {
    id: "ulsanstn", label: "울산역", labelEn: "Ulsan Station", lines: ["513"],
    marker: { kind: "ring-circle", cx: 226, cy: 244, color: "#D32F2F" },
    rail: "KTX 경부고속선", railEn: "KTX Gyeongbu HSR", note: "KTX 경부고속선 울산역과 환승.", noteEn: "Transfer to KTX Gyeongbu HSR at Ulsan Station.",
  },
  {
    id: "unist", label: "UNIST", labelEn: "UNIST", lines: ["513", "753", "713", "743", "1115"],
    marker: { kind: "box", x1: 342, y1: 115, x2: 342, y2: 141 },
    note: "513은 울산역·삼남 방면으로, 나머지는 시내로 갑니다.", noteEn: "513 heads toward Ulsan Station·Samnam; the others go downtown.",
  },
  {
    id: "beomseomjung", label: "범서중", labelEn: "Beomseo MS", lines: ["513", "743"],
    marker: { kind: "box", x1: 691.3, y1: 182.8, x2: 688.7, y2: 189.2 },
    note: "513·743(10/3~): 현대2차–우미린2차–범서중학교–대리 길.", noteEn: "513·743 (from Oct 3): via Hyundai 2nd–Woomirin 2nd–Beomseo MS–Daeri.",
  },
  { id: "gulhwa", label: "굴화주공", labelEn: "Gulhwa Jugong", lines: ["513", "753", "713", "743", "1115"], marker: { kind: "box", x1: 809.2, y1: 286.9, x2: 802.8, y2: 317.1 } },
  { id: "cityhall", label: "시청", labelEn: "City Hall", lines: ["513", "1115"], marker: { kind: "box", x1: 1094.4, y1: 418, x2: 1099.2, y2: 418 } },
  { id: "gongeoptop", label: "공업탑", labelEn: "Gongeoptop", lines: ["513", "753", "743"], marker: { kind: "box", x1: 1097.6, y1: 534, x2: 1092.8, y2: 530.8 } },
  {
    id: "deokha", label: "덕하", labelEn: "Deokha", lines: ["513"],
    marker: { kind: "ring-circle", cx: 1096, cy: 824, color: "#D32F2F" },
    rail: "동해선", railEn: "Donghae Line", note: "동해선 덕하역과 가깝습니다.", noteEn: "Near Deokha Station on the Donghae Line.",
  },
  {
    id: "guyoung", label: "구영", labelEn: "Guyeong", lines: ["753", "713", "1115", "743"],
    marker: { kind: "box", x1: 632, y1: 121.5, x2: 632, y2: 134.5 },
    note: "구영리 내 분기 — 713·753·1115: 선바위교–우미린–범서파출소–대리 길 · 513·743(10/3~): 현대2차–우미린2차–범서중학교–대리 길.",
    noteEn: "Branch inside Guyeong-ri — 713·753·1115: via Seonbawi Bridge–Woomirin–Beomseo police substation–Daeri · 513·743 (from Oct 3): via Hyundai 2nd–Woomirin 2nd–Beomseo MS–Daeri.",
  },
  { id: "sinbok", label: "신복교차로", labelEn: "Sinbok Intersection", lines: ["753", "743"], marker: { kind: "box", x1: 809.2, y1: 360, x2: 802.8, y2: 360 } },
  { id: "ulsanuniv", label: "울산대학교", labelEn: "Univ. of Ulsan", lines: ["753", "743"], marker: { kind: "box", x1: 806, y1: 418, x2: 806, y2: 418 } },
  { id: "sandancam", label: "산단캠", labelEn: "Sandan Campus", lines: ["753"], marker: { kind: "circle", cx: 864, cy: 708, color: "#7B1FA2" } },
  { id: "samsan", label: "삼산", labelEn: "Samsan", lines: ["753", "713", "743", "1115"], marker: { kind: "box", x1: 1328, y1: 427.8, x2: 1328, y2: 411.5 } },
  {
    id: "taehwagangstn", label: "태화강역", labelEn: "Taehwagang Stn.", lines: ["753", "713", "743"],
    marker: { kind: "box", x1: 1499.3, y1: 411.5, x2: 1504.7, y2: 424.5 },
    railRing: { x1: 1499.3, y1: 411.5, x2: 1504.7, y2: 424.5 },
    rail: "동해선", railEn: "Donghae Line", note: "동해선 태화강역과 환승. 1115는 이 정류소에 서지 않고 역 앞 태화강역광장에 섭니다.", noteEn: "Transfer to the Donghae Line at Taehwagang Station. 1115 skips this stop and uses Taehwagang Station Plaza in front of the station.",
  },
  { id: "myeongchon", label: "명촌", labelEn: "Myeongchon", lines: ["753", "713", "743"], marker: { kind: "box", x1: 1624.5, y1: 244, x2: 1611.5, y2: 244 } },
  { id: "cheonsang", label: "천상", labelEn: "Cheonsang", lines: ["713", "743", "1115"], marker: { kind: "box", x1: 574, y1: 176.8, x2: 580.5, y2: 192.5 } },
  { id: "taehwaru", label: "태화루", labelEn: "Taehwaru", lines: ["713", "1115"], marker: { kind: "box", x1: 1038, y1: 300.4, x2: 1041.2, y2: 305.2 } },
  { id: "seongnamdong", label: "성남동", labelEn: "Seongnam-dong", lines: ["713"], marker: { kind: "circle", cx: 1154, cy: 302, color: "#388E3C" } },
  { id: "beobwon", label: "법원", labelEn: "Courthouse", lines: ["743"], marker: { kind: "circle", cx: 922, cy: 534, color: "#1976D2" } },
  {
    id: "thstnplaza", label: "태화강역광장", labelEn: "Taehwagang Stn. Plaza", lines: ["1115"],
    marker: { kind: "circle", cx: 1502, cy: 360, color: "#F57C00" },
    note: "1115 전용. 713·743·753의 태화강역(1번 정류소)과 다른 정류장입니다.", noteEn: "1115 only. Different from the Taehwagang Station stop (stop No. 1) served by 713·743·753.",
  },
  { id: "nammok", label: "남목", labelEn: "Nammok", lines: ["1115"], marker: { kind: "circle", cx: 1850, cy: 418, color: "#F57C00" } },
  { id: "hyundaihospital", label: "현대중공업·울산대학병원", labelEn: "Hyundai Heavy Ind.·Ulsan Univ. Hospital", lines: ["1115"], marker: { kind: "circle", cx: 1908, cy: 476, color: "#F57C00" } },
  { id: "ilsanbeach", label: "일산해수욕장", labelEn: "Ilsan Beach", lines: ["1115"], marker: { kind: "circle", cx: 1908, cy: 708, color: "#F57C00" } },
  { id: "kkotbawi", label: "꽃바위", labelEn: "Kkotbawi", lines: ["1115"], marker: { kind: "circle", cx: 1850, cy: 766, color: "#F57C00" } },
];

/** 정류장 라벨 좌표 — station id와 짝 */
export const MAP_LABELS: (MapText & { id: string })[] = [
  { id: "sammam", text: "삼남", en: "Samnam", x: 110, y: 276, anchor: "middle" },
  { id: "ulsanstn", text: "울산역", en: "Ulsan Station", x: 248, y: 282, anchor: "start" },
  { id: "unist", text: "UNIST", x: 345.2, y: 173, anchor: "middle" },
  { id: "beomseomjung", text: "범서중", en: "Beomseo MS", x: 690, y: 221.2, anchor: "middle" },
  { id: "gulhwa", text: "굴화주공", en: "Gulhwa Jugong", x: 786.8, y: 309, anchor: "end" },
  { id: "cityhall", text: "시청", en: "City Hall", x: 1078.4, y: 425, anchor: "end" },
  { id: "gongeoptop", text: "공업탑", en: "Gongeoptop", x: 1076.8, y: 567.6, anchor: "end" },
  { id: "deokha", text: "덕하", en: "Deokha", x: 1074, y: 831, anchor: "end" },
  { id: "guyoung", text: "구영", en: "Guyeong", x: 632, y: 105.5, anchor: "middle" },
  { id: "sinbok", text: "신복교차로", en: "Sinbok Intersection", x: 786.8, y: 367, anchor: "end" },
  { id: "ulsanuniv", text: "울산대학교", en: "Univ. of Ulsan", x: 790, y: 425, anchor: "end" },
  { id: "sandancam", text: "산단캠", en: "Sandan Campus", x: 864, y: 740, anchor: "middle" },
  { id: "samsan", text: "삼산", en: "Samsan", x: 1328, y: 459.8, anchor: "middle" },
  { id: "taehwagangstn", text: "태화강역", en: "Taehwagang Stn.", x: 1502, y: 462.5, anchor: "middle" },
  { id: "myeongchon", text: "명촌", en: "Myeongchon", x: 1618, y: 228, anchor: "middle" },
  { id: "cheonsang", text: "천상", en: "Cheonsang", x: 551.5, y: 224.5, anchor: "end" },
  { id: "taehwaru", text: "태화루", en: "Taehwaru", x: 1039.6, y: 284.4, anchor: "middle" },
  { id: "seongnamdong", text: "성남동", en: "Seongnam-dong", x: 1154, y: 286, anchor: "middle" },
  { id: "beobwon", text: "법원", en: "Courthouse", x: 922, y: 566, anchor: "middle" },
  { id: "thstnplaza", text: "태화강역광장", en: "Taehwagang Stn. Plaza", x: 1502, y: 344, anchor: "middle" },
  { id: "nammok", text: "남목", en: "Nammok", x: 1850, y: 402, anchor: "middle" },
  { id: "hyundaihospital", text: "현대중공업·울산대학병원", x: 1924, y: 472, anchor: "start", lines: ["현대중공업", "울산대학병원"], linesEn: ["Hyundai Heavy Ind.", "Ulsan Univ. Hospital"] },
  { id: "ilsanbeach", text: "일산해수욕장", en: "Ilsan Beach", x: 1924, y: 715, anchor: "start" },
  { id: "kkotbawi", text: "꽃바위", en: "Kkotbawi", x: 1850, y: 798, anchor: "middle" },
];

/** 지도 안 노선 pill (클릭 → 그 노선만 보기) */
export const MAP_PILLS: { no: MapRouteNo; x: number; y: number; w: number }[] = [
  { no: "513", x: 48, y: 231, w: 45 },
  { no: "513", x: 1113, y: 811, w: 45 },
  { no: "753", x: 243.8, y: 74, w: 45 },
  { no: "713", x: 292.8, y: 74, w: 45 },
  { no: "743", x: 341.8, y: 74, w: 45 },
  { no: "1115", x: 390.8, y: 74, w: 56 },
  { no: "753", x: 1549.5, y: 201, w: 45 },
  { no: "713", x: 1549.5, y: 231, w: 45 },
  { no: "743", x: 1549.5, y: 261, w: 45 },
  { no: "1115", x: 1777, y: 753, w: 56 },
];

/** 목록 보기 — 노선별 전체 정류장 체인 (구앱 목록 보기 + routes.json viaKo 대조 정리,
 *  2026-10-03 개편 반영. 정적 큐레이션 데이터 — 출처 주석 필수, 헌법 제3조 1항 예외 성격) */
export type ChainStop = { text: string; textEn: string; unist?: boolean; branch?: boolean };

export const ROUTE_LIST_CHAINS: Record<MapRouteNo, ChainStop[]> = {
  "513": [
    { text: "삼남", textEn: "Samnam" },
    { text: "울산역 (KTX)", textEn: "Ulsan Station (KTX)" },
    { text: "UNIST", textEn: "UNIST", unist: true },
    { text: "구영리 (범서중학교)", textEn: "Guyeong-ri (Beomseo MS)", branch: true },
    { text: "굴화주공", textEn: "Gulhwa Jugong" },
    { text: "시청", textEn: "City Hall" },
    { text: "공업탑", textEn: "Gongeoptop" },
    { text: "덕하", textEn: "Deokha" },
  ],
  "713": [
    { text: "UNIST", textEn: "UNIST", unist: true },
    { text: "천상", textEn: "Cheonsang" },
    { text: "구영리 (선바위·우미린)", textEn: "Guyeong-ri (Seonbawi·Woomirin)", branch: true },
    { text: "굴화주공", textEn: "Gulhwa Jugong" },
    { text: "태화루 (국가정원)", textEn: "Taehwaru (National Garden)" },
    { text: "성남동", textEn: "Seongnam-dong" },
    { text: "삼산", textEn: "Samsan" },
    { text: "태화강역 (동해선)", textEn: "Taehwagang Station (Donghae Line)" },
    { text: "명촌", textEn: "Myeongchon" },
  ],
  "743": [
    { text: "UNIST", textEn: "UNIST", unist: true },
    { text: "천상", textEn: "Cheonsang" },
    { text: "구영리 (범서중학교)", textEn: "Guyeong-ri (Beomseo MS)", branch: true },
    { text: "굴화주공", textEn: "Gulhwa Jugong" },
    { text: "신복교차로", textEn: "Sinbok Intersection" },
    { text: "울산대학교", textEn: "Univ. of Ulsan" },
    { text: "법원", textEn: "Courthouse" },
    { text: "공업탑", textEn: "Gongeoptop" },
    { text: "삼산", textEn: "Samsan" },
    { text: "태화강역 (동해선)", textEn: "Taehwagang Station (Donghae Line)" },
    { text: "명촌", textEn: "Myeongchon" },
  ],
  "753": [
    { text: "UNIST", textEn: "UNIST", unist: true },
    { text: "구영리 (선바위·우미린)", textEn: "Guyeong-ri (Seonbawi·Woomirin)", branch: true },
    { text: "굴화주공", textEn: "Gulhwa Jugong" },
    { text: "신복교차로", textEn: "Sinbok Intersection" },
    { text: "울산대학교", textEn: "Univ. of Ulsan" },
    { text: "산단캠 (산학융합)", textEn: "Sandan Campus (Industry–Academia)" },
    { text: "공업탑", textEn: "Gongeoptop" },
    { text: "삼산", textEn: "Samsan" },
    { text: "태화강역 (동해선)", textEn: "Taehwagang Station (Donghae Line)" },
    { text: "명촌", textEn: "Myeongchon" },
  ],
  "1115": [
    { text: "UNIST", textEn: "UNIST", unist: true },
    { text: "천상", textEn: "Cheonsang" },
    { text: "구영리 (선바위·우미린)", textEn: "Guyeong-ri (Seonbawi·Woomirin)", branch: true },
    { text: "굴화주공", textEn: "Gulhwa Jugong" },
    { text: "태화루 (국가정원)", textEn: "Taehwaru (National Garden)" },
    { text: "시청", textEn: "City Hall" },
    { text: "삼산", textEn: "Samsan" },
    { text: "태화강역광장 (역 정류소 미정차)", textEn: "Taehwagang Stn. Plaza (no stop at the station)" },
    { text: "명촌", textEn: "Myeongchon" },
    { text: "아산로 (태화강변)", textEn: "Asan-ro (Taehwa riverside)" },
    { text: "남목", textEn: "Nammok" },
    { text: "현대중공업·울산대학병원", textEn: "Hyundai Heavy Ind.·Ulsan Univ. Hospital" },
    { text: "일산해수욕장", textEn: "Ilsan Beach" },
    { text: "꽃바위", textEn: "Kkotbawi" },
  ],
};
