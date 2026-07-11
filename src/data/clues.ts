export type ClueSection =
  | "main"
  | "angel"
  | "calamity"
  | "prizmi";

export type Clue = {
  id: string;
  section: ClueSection;
  title: string;
  body: string;
  /** how the player unlocks it — shown for undiscovered clues */
  hint: string;
};

export const CLUES: Clue[] = [
  {
    id: "prizmi-old-log",
    section: "prizmi",
    title: "프리즈미의 오래된 로그",
    body: "초기화 전 기록 일부가 남아 있습니다.\n삭제 요청: 보류.\n메시지: 나는 잊고 싶지 않아.",
    hint: "칼라미티의 통신에서 프리즈미에게 물어보면…",
  },
  {
    id: "angel-blueprint",
    section: "angel",
    title: "엔젤의 의료 설계도",
    body: "한쪽 다리에 프리즈미 부품을 적용한 의료 설계도.\n주석: 통증 억제 계열 회로 유용. 기억 회로는… 나에게는 필요 없다.\n서명: Dr. A.",
    hint: "첫 구조 미션을 완료하면 통신 잔여 데이터에서 발견",
  },
  {
    id: "calamity-injection",
    section: "calamity",
    title: "칼라미티의 주입 기록",
    body: "실험 대상: 본인.\n프리즘 에너지 자가 주입 7회차.\n수치 불안정. 웃음이 멈추지 않는다. 비가 좋아졌다.\n…엔젤, 너는 왜 그날 오지 않았지?",
    hint: "비 오는 연구 구역 미션을 완료하면 발견",
  },
  {
    id: "first-rescue",
    section: "main",
    title: "에피소드 1 — 첫 구조",
    body: "당신은 첫 모노토끼를 구출했다.\n검은 껍질이 벗겨질 때, 그 안의 아이는 울고 있지 않았다.\n기다리고 있었다.",
    hint: "첫 구조 미션을 완료하면 기록",
  },
  {
    id: "city-network",
    section: "main",
    title: "에피소드 2 — 연결된 기지",
    body: "히어로는 혼자 싸우지 않는다.\n프리즈미들이 코를 맞댈 때, 도시의 어딘가에서 또 하나의 불이 켜진다.",
    hint: "다른 히어로의 기지와 동기화하면 기록",
  },
  {
    id: "angel-voice-memo",
    section: "angel",
    title: "엔젤의 음성 메모",
    body: "\"모두가 히어로가 될 수 있다는 말, 진심이에요.\n다만… 히어로가 기억해야 할 것과 잊어야 할 것은 제가 정할게요.\n그게 어른의 일이니까.\"",
    hint: "구조 미션을 3회 완료하면 발견",
  },
];

export function getClue(id: string): Clue | undefined {
  return CLUES.find((c) => c.id === id);
}
