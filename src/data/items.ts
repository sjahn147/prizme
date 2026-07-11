export type ItemTarget = "hero" | "prizmi" | "base";

export type CraftItem = {
  id: string;
  name: string;
  cost: number;
  target: ItemTarget;
  description: string;
  /** slot the item occupies when equipped */
  slot: "heroAccessory" | "prizmiEar" | "prizmiFace" | "baseProp";
};

export const CRAFT_ITEMS: CraftItem[] = [
  {
    id: "star-hairpin",
    name: "별빛 헤어핀",
    cost: 60,
    target: "hero",
    slot: "heroAccessory",
    description: "프리즘 결정을 깎아 만든 반짝이는 별 헤어핀.",
  },
  {
    id: "neo-goggles",
    name: "네오 프리즘 고글",
    cost: 90,
    target: "hero",
    slot: "heroAccessory",
    description: "바이러스 오염을 감지하는 투명 시안 고글.",
  },
  {
    id: "radar-ear",
    name: "레이더 이어 파츠",
    cost: 80,
    target: "prizmi",
    slot: "prizmiEar",
    description: "프리즈미의 귀를 장거리 레이더로 교체한다.",
  },
  {
    id: "heart-face",
    name: "하트 페이스 패널",
    cost: 70,
    target: "prizmi",
    slot: "prizmiFace",
    description: "프리즈미 얼굴 디스플레이에 하트 무드를 추가한다.",
  },
  {
    id: "holo-plant",
    name: "미니 홀로그램 화분",
    cost: 100,
    target: "base",
    slot: "baseProp",
    description: "기지 한쪽에서 자라는 빛의 식물.",
  },
  {
    id: "calamity-umbrella",
    name: "칼라미티 우산 모형",
    cost: 120,
    target: "base",
    slot: "baseProp",
    description: "누가 이런 걸 만들었을까? 묘하게 손이 가는 검은 우산 미니어처.",
  },
];

/** Wardrobe accessories available from the start (equipped via customize). */
export const STARTER_ACCESSORIES = [
  { id: "prism-goggles", name: "프리즘 고글" },
  { id: "hero-earpiece", name: "히어로 통신 이어피스" },
  { id: "tiny-crown", name: "작은 왕관" },
  { id: "star-pin", name: "별 헤어핀" },
] as const;

/** Locked wardrobe items shown as silhouettes with unlock condition. */
export const LOCKED_ACCESSORIES = [
  {
    id: "star-hairpin",
    name: "별빛 헤어핀",
    condition: "프리즘 제작기에서 제작",
  },
  {
    id: "neo-goggles",
    name: "네오 프리즘 고글",
    condition: "프리즘 제작기에서 제작",
  },
] as const;

export const HAIR_STYLES = [
  { id: "bob", name: "쇼트 보브" },
  { id: "ponytail", name: "롱 포니테일" },
  { id: "wave", name: "웨이브" },
  { id: "twintail", name: "트윈테일" },
] as const;

export const SUIT_STYLES = [
  { id: "prism-spark", name: "Prism Spark", flavor: "마법소녀형" },
  { id: "neo-racer", name: "Neo Racer", flavor: "레이싱형" },
  { id: "angel-protocol", name: "Angel Protocol", flavor: "연구·히어로형" },
] as const;

export const EMBLEMS = [
  { id: "star", name: "별", glyph: "★" },
  { id: "heart", name: "하트", glyph: "♥" },
  { id: "bolt", name: "번개", glyph: "⚡" },
  { id: "moon", name: "달", glyph: "☾" },
  { id: "diamond", name: "다이아", glyph: "◆" },
  { id: "clover", name: "클로버", glyph: "☘" },
] as const;

export const SKIN_TONES = ["#ffe3d0", "#f6c8a8", "#dda37c", "#a9744f", "#6f4a33"] as const;

export const HAIR_COLORS = [
  "#ffd166",
  "#ff8fb5",
  "#8ecbff",
  "#b79cff",
  "#5d4a66",
  "#f8fbff",
  "#67e8f9",
  "#3b3b52",
] as const;

export const SUIT_PRIMARY_COLORS = [
  "#ff6fae",
  "#7c9cff",
  "#67e8f9",
  "#ffe58a",
  "#f8fbff",
  "#d9c7ff",
  "#83e6bd",
  "#ff9d7a",
] as const;

export const SUIT_ACCENT_COLORS = [
  "#f8fbff",
  "#ffe58a",
  "#67e8f9",
  "#ff6fae",
  "#7c9cff",
  "#d9c7ff",
  "#24213a",
  "#83e6bd",
] as const;

export const PRIZMI_EARS = [
  { id: "rabbit", name: "기본 토끼 귀" },
  { id: "cat", name: "고양이형 보조 귀" },
  { id: "radar", name: "레이더 귀", locked: true, condition: "레이더 이어 파츠 제작" },
] as const;

export const PRIZMI_TAILS = [
  { id: "puff", name: "둥근 꼬리" },
  { id: "puppy", name: "강아지형 꼬리" },
  { id: "cable", name: "프리즘 케이블 꼬리" },
] as const;

export const PRIZMI_FACES = [
  { id: "classic", name: "기본 페이스" },
  { id: "heart", name: "하트 페이스 패널", locked: true, condition: "하트 페이스 패널 제작" },
] as const;
