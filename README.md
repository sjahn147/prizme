# PRIZMI CONNECT

나만의 3D 히어로와 로봇 토끼 **프리즈미**를 꾸미고, 짧은 구조 미션으로 모노토끼를
구출해 얻은 프리즘 에너지로 기지를 성장시키며, 다른 히어로의 기지와 연결되는
스토리형 소셜 웹앱 프로토타입입니다.

> 누구나 히어로가 될 수 있어요. 변신하고, 구출하고, 인정받고, 더 나다운 히어로가 된다.

## 설치와 실행

```bash
npm install
npm run dev        # 개발 서버 (http://localhost:5173)
npm run build      # 타입체크 + production 빌드 → dist/
npm run preview    # 빌드 결과 미리보기 (http://localhost:4173)
```

요구 사항: Node.js 20+ / npm. 백엔드·로그인·데이터베이스 없이 동작하며, 진행
상태는 `localStorage`(`prizmi-connect-save-v1`)에 저장됩니다.

## 핵심 루프

온보딩(이름·외형 선택) → 프리즈미 만남 → 첫 변신 → 히어로 기지 → 프리즈미 일일
점검(+20% 보상 보너스) → 닥터 엔젤 브리핑 → 변신 시퀀스 → 일일 구조 미션(날짜
시드로 3종 중 결정) → 정화·구조 연출 → 칭찬과 보상 → 칼라미티의 개입과 선택지 →
프리즘 제작기에서 아이템 제작 → 다른 히어로 기지 방문 → 프리즈미 동기화(+30,
하루 3회) → 기지 귀환.

미션 3종:

| 미션 | 핵심 입력 |
| --- | --- |
| 네온 루프탑 | 프리즘 노드 3개를 순서대로 연결 (잘못된 노드는 빔 끊김) |
| 장난감 공장 | 스캔 빛을 드래그해 숨은 바이러스 조각 5개 제거 |
| 비 오는 연구 구역 | 움직이는 펄스가 목표 링과 겹칠 때 터치 3회 |

실패 페널티는 없으며 즉시 재도전할 수 있습니다.

## 기술 구성

- Vite + React 18 + TypeScript(strict)
- Three.js + React Three Fiber + @react-three/drei — 앱 전체가 **하나의 지속
  Canvas** 위에서 동작하며, 화면 전환은 카메라 웨이포인트(`CameraDirector`)와
  장면 그룹 가시성 전환으로 처리합니다. 미션 디오라마는 lazy 로딩됩니다.
- Zustand — 저장되는 게임 상태(`useGameStore`)와 휘발성 UI 상태(`useUiStore`) 분리
- Framer Motion — HTML 오버레이 트랜지션
- Web Audio API — 모든 효과음을 런타임 합성 (외부 음원 없음)
- 모든 3D 어셋은 다중 부품 프로시저럴 조립 — [ASSET_SOURCES.md](./ASSET_SOURCES.md) 참조

```
src/
  app/            App 셸, 모드 라우팅, 키보드(Esc) 처리
  state/          게임 저장 상태·UI 상태·일일 시드·persistence
  three/          WorldCanvas, CameraDirector, LightingRig
    characters/   Hero, Prizmi, MonoRabbit, DoctorAngel, DoctorCalamity
    base/         기지 디오라마(장치 6종 + 생활 프롭) & 친구 기지 3테마
    missions/     NeonRooftop, ToyFactory, RainLab + 공통 구조 시퀀스
    effects/      프리즘 파티클, 에너지 스트림, 바이러스 글리치
  ui/             온보딩·브리핑·미션 HUD·결과·꾸미기·제작·커넥트·아카이브·설정
  audio/          Web Audio 신시사이저
  data/           아이템·대사·시드 히어로·기억 조각 (API 교체 가능한 구조)
```

## 설정·접근성

우측 상단 ⚙️에서 사운드, 모션 감소(1.2초 간략 변신), 자막, 그래픽 품질
(자동/낮음/높음), 저장 초기화를 제공합니다. 주요 HTML UI는 Tab/Enter/Space로
조작 가능하고 Esc로 패널을 닫습니다. 성공·실패는 색상 외에 형태·텍스트로도
구분합니다. 모바일 세로/가로, Safe Area inset을 지원합니다.

## 검증 스크립트

`scripts/`에 헤드리스 Chromium(Playwright) 기반 검증 스크립트가 있습니다.

```bash
npm run build && npx vite preview --port 4173 &
node scripts/smoke.mjs              # 온보딩→점검→미션→결과→제작→커넥트→아카이브→새로고침 복원까지 전체 루프
node scripts/mission-test.mjs 2026-07-13   # 날짜를 위조해 장난감 공장 미션 검증
node scripts/mission-test.mjs 2026-07-15   # 비 오는 연구 구역 미션 검증
node scripts/shot.mjs               # 주요 화면 스크린샷 캡처
```

스크립트는 컨테이너에 설치된 Chromium 경로
(`/opt/pw-browsers/chromium-1194/...`)를 사용하므로 다른 환경에서는 경로를
조정하세요.
