import type { MissionId } from "../../state/types";

export type MissionConfig = {
  id: MissionId;
  title: string;
  location: string;
  rescueTarget: string;
  objectiveIntro: string;
  steps: string[];
  reward: number;
  clueOnComplete: string | null;
};

export const MISSION_CONFIGS: Record<MissionId, MissionConfig> = {
  "neon-rooftop": {
    id: "neon-rooftop",
    title: "네온 루프탑의 신호",
    location: "비가 갠 도심 옥상",
    rescueTarget: "모노토끼 1마리 — 바이러스 케이지에 갇힘",
    objectiveIntro: "프리즘 노드 3개를 올바른 순서로 연결해 케이지를 약화시키세요.",
    steps: [
      "빛나는 프리즘 노드를 1 → 2 → 3 순서로 터치해 빔을 연결",
      "케이지가 약해지면 모노토끼를 터치해 정화",
    ],
    reward: 80,
    clueOnComplete: "first-rescue",
  },
  "toy-factory": {
    id: "toy-factory",
    title: "멈춘 장난감 공장",
    location: "컬러풀한 자동화 공장",
    rescueTarget: "모노토끼 1마리 — 컨베이어 안쪽에 숨음",
    objectiveIntro: "스캔 빛을 움직여 숨어 있는 바이러스 조각 5개를 찾아 제거하세요.",
    steps: [
      "화면을 드래그해 스캔 빛을 이동",
      "빛나는 바이러스 조각을 터치해 제거 (5개)",
      "나타난 모노토끼를 정화 빔으로 구출",
    ],
    reward: 80,
    clueOnComplete: "first-rescue",
  },
  "rain-lab": {
    id: "rain-lab",
    title: "비 오는 연구 구역",
    location: "칼라미티의 버려진 실험 구역",
    rescueTarget: "모노토끼 1마리 — 주입 장치에 연결됨",
    objectiveIntro: "움직이는 프리즘 펄스가 목표 링에 들어오는 순간 터치하세요. 3회 성공!",
    steps: [
      "펄스가 안쪽 링과 겹칠 때 터치 (3회)",
      "오염이 걷히면 모노토끼가 프리즈미로 복원",
    ],
    reward: 80,
    clueOnComplete: "calamity-injection",
  },
};
