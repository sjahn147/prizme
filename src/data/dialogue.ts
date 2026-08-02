export type Speaker = "angel" | "calamity" | "prizmi" | "system";

export type DialogueLine = {
  speaker: Speaker;
  text: string;
};

export const SPEAKER_NAMES: Record<Speaker, string> = {
  angel: "닥터 엔젤",
  calamity: "닥터 칼라미티",
  prizmi: "프리즈미",
  system: "",
};

export const ONBOARDING_ANGEL: DialogueLine[] = [
  { speaker: "angel", text: "반가워요. 당신을 기다리고 있었어요." },
  {
    speaker: "angel",
    text: "특별한 힘보다 먼저 필요한 건, 누군가를 돕겠다는 마음이에요.",
  },
  { speaker: "angel", text: "누구나 히어로가 될 수 있어요." },
];

export const ONBOARDING_PRIZMI: DialogueLine[] = [
  { speaker: "prizmi", text: "반가워, 히어로! 나는 프리즈미야." },
  {
    speaker: "prizmi",
    text: "네가 모은 프리즘 에너지는 내가 안전하게 보관할게!",
  },
];

export const BRIEFING_ANGEL: DialogueLine[] = [
  {
    speaker: "angel",
    text: "닥터 칼라미티가 모노토끼들을 바이러스에 감염시켰어요.",
  },
  {
    speaker: "angel",
    text: "흔적을 따라가 정화 장치를 연결하고, 아이들을 프리즈미로 되돌려 주세요.",
  },
];

export const RESULT_ANGEL: DialogueLine[] = [
  { speaker: "angel", text: "훌륭해요, 히어로." },
  {
    speaker: "angel",
    text: "당신 덕분에 또 하나의 마음이 제 모습을 되찾았어요.",
  },
];

export const CALAMITY_FIRST_CONTACT: DialogueLine[] = [
  { speaker: "calamity", text: "칭찬받으니 기분이 좋아?" },
  {
    speaker: "calamity",
    text: "그런데 엔젤은 프리즈미의 기억을 몇 번이나 지웠을까?",
  },
];

export type CalamityChoice = {
  id: "report" | "listen" | "ask-prizmi";
  label: string;
  response: DialogueLine[];
};

export const CALAMITY_CHOICES: CalamityChoice[] = [
  {
    id: "report",
    label: "엔젤에게 이 통신을 보고한다",
    response: [
      { speaker: "angel", text: "…보고 고마워요. 그 사람의 말은 늘 절반만 진실이에요." },
      { speaker: "angel", text: "나머지 절반이 무엇인지는, 때가 되면 제가 직접 말할게요." },
    ],
  },
  {
    id: "listen",
    label: "칼라미티의 말을 조금 더 듣는다",
    response: [
      { speaker: "calamity", text: "호오, 도망치지 않네? 마음에 들어." },
      {
        speaker: "calamity",
        text: "비 오는 날, 내 연구 구역에 놀러 와. 엔젤이 지운 것들이 거기 있으니까.",
      },
    ],
  },
  {
    id: "ask-prizmi",
    label: "프리즈미에게 어떻게 생각하는지 묻는다",
    response: [
      { speaker: "prizmi", text: "…기억? 이상하다. 분명 비어 있는 폴더가 있어." },
      {
        speaker: "prizmi",
        text: "그런데 폴더 이름은 지워지지 않았어. \"잊고 싶지 않아\" 라고 적혀 있어.",
      },
    ],
  },
];

export const MAINTENANCE_DONE: DialogueLine[] = [
  {
    speaker: "prizmi",
    text: "업데이트 완료! 오늘은 평소보다 더 많은 에너지를 모을 수 있어!",
  },
];

export const CALAMITY_RAINLAB_WHISPER: DialogueLine[] = [
  { speaker: "calamity", text: "엔젤이 정말 이 아이들을 위해 이러는 것 같아?" },
];

export const SYNC_DONE: DialogueLine[] = [
  { speaker: "system", text: "네트워크 효율이 올라갔어요!" },
];
