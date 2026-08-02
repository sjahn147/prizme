import type { HeroConfig, PrizmiConfig } from "../state/types";

/**
 * Seeded friend bases. Shaped like an API payload so a real backend can
 * replace this module without touching the connect UI.
 */
export type SeededHero = {
  id: string;
  name: string;
  tagline: string;
  suitName: string;
  prizmiStatus: string;
  baseTheme: "cafe" | "garage" | "greenhouse";
  baseThemeName: string;
  heroConfig: HeroConfig;
  prizmiConfig: PrizmiConfig;
  greeting: string;
  prizmiGreeting: string;
  /** three touchable props inside the visited base */
  props: { id: string; name: string; reaction: string }[];
};

export const SEEDED_HEROES: SeededHero[] = [
  {
    id: "lumi",
    name: "루미",
    tagline: "디저트 카페형 기지",
    suitName: "Prism Spark · 스트로베리",
    prizmiStatus: "간식 배달 중 ✦",
    baseTheme: "cafe",
    baseThemeName: "디저트 카페형 기지",
    heroConfig: {
      skinTone: "#ffe3d0",
      hairStyle: "twintail",
      hairColor: "#ffd166",
      suitStyle: "prism-spark",
      primaryColor: "#ff6fae",
      accentColor: "#f8fbff",
      emblem: "star",
      equippedAccessory: "tiny-crown",
    },
    prizmiConfig: {
      paintColor: "#ffd6e8",
      earStyle: "cat",
      tailStyle: "puff",
      faceStyle: "classic",
      accessory: null,
      maintenanceDate: null,
    },
    greeting: "어서 와! 방금 프리즘 마카롱 구웠는데, 하나 먹고 갈래?",
    prizmiGreeting: "삐뽀! 손님 감지! 환영 모드 가동!",
    props: [
      { id: "oven", name: "프리즘 오븐", reaction: "오븐 안에서 별 모양 빛이 부풀어 오른다." },
      { id: "cakestand", name: "케이크 스탠드", reaction: "홀로그램 딸기가 빙그르 돈다." },
      { id: "menu", name: "메뉴 보드", reaction: "오늘의 추천: 무지개 크레이프 — 루미의 글씨다." },
    ],
  },
  {
    id: "zero",
    name: "제로",
    tagline: "메카닉 정비소형 기지",
    suitName: "Neo Racer · 스톰블루",
    prizmiStatus: "부스터 튜닝 중 ⚡",
    baseTheme: "garage",
    baseThemeName: "메카닉 정비소형 기지",
    heroConfig: {
      skinTone: "#dda37c",
      hairStyle: "bob",
      hairColor: "#8ecbff",
      suitStyle: "neo-racer",
      primaryColor: "#7c9cff",
      accentColor: "#ffe58a",
      emblem: "bolt",
      equippedAccessory: "hero-earpiece",
    },
    prizmiConfig: {
      paintColor: "#9db8ff",
      earStyle: "radar",
      tailStyle: "cable",
      faceStyle: "classic",
      accessory: null,
      maintenanceDate: null,
    },
    greeting: "타이밍 좋네. 방금 신형 부스터 테스트 끝났어. 네 프리즈미도 봐 줄까?",
    prizmiGreeting: "레이더 반응 양호! 친구 신호 확인!",
    props: [
      { id: "lift", name: "정비 리프트", reaction: "리프트가 위잉 올라갔다 내려온다. 제로가 씩 웃는다." },
      { id: "toolwall", name: "공구 벽", reaction: "렌치들이 크기 순서로 반짝, 정렬되어 있다." },
      { id: "booster", name: "시제품 부스터", reaction: "파란 불꽃이 퐁 하고 튀어나왔다. \"아직 시제품이야!\"" },
    ],
  },
  {
    id: "mira",
    name: "미라",
    tagline: "식물 연구실형 기지",
    suitName: "Angel Protocol · 문라이트",
    prizmiStatus: "새싹 관찰 중 ☾",
    baseTheme: "greenhouse",
    baseThemeName: "식물 연구실형 기지",
    heroConfig: {
      skinTone: "#f6c8a8",
      hairStyle: "ponytail",
      hairColor: "#f8fbff",
      suitStyle: "angel-protocol",
      primaryColor: "#f8fbff",
      accentColor: "#d9c7ff",
      emblem: "moon",
      equippedAccessory: "prism-goggles",
    },
    prizmiConfig: {
      paintColor: "#cfeee0",
      earStyle: "rabbit",
      tailStyle: "puppy",
      faceStyle: "classic",
      accessory: null,
      maintenanceDate: null,
    },
    greeting: "조용히… 방금 프리즘 새싹이 눈을 떴어. 같이 볼래?",
    prizmiGreeting: "…(작은 소리로) 반가워. 새싹이 놀라니까 살살.",
    props: [
      { id: "terrarium", name: "프리즘 테라리움", reaction: "유리 안의 새싹이 빛을 향해 잎을 뻗는다." },
      { id: "scope", name: "관찰 스코프", reaction: "렌즈 너머로 씨앗 속 작은 무지개가 보인다." },
      { id: "notes", name: "연구 노트", reaction: "\"성장 조건: 물, 빛, 그리고 칭찬.\" — 미라의 기록." },
    ],
  },
];

export function getSeededHero(id: string): SeededHero | undefined {
  return SEEDED_HEROES.find((h) => h.id === id);
}
