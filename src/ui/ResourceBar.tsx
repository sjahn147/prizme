import { useEffect, useRef, useState } from "react";
import { useGameStore } from "../state/useGameStore";
import { sfx } from "../audio/useAudio";

/** Top-right chip: prism points (with pop animation), mute, settings. */
export function ResourceBar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const points = useGameStore((s) => s.prismPoints);
  const muted = useGameStore((s) => s.muted);
  const toggleMuted = useGameStore((s) => s.toggleMuted);
  const [pop, setPop] = useState(false);
  const prev = useRef(points);

  useEffect(() => {
    if (points !== prev.current) {
      prev.current = points;
      setPop(true);
      const t = setTimeout(() => setPop(false), 650);
      return () => clearTimeout(t);
    }
  }, [points]);

  return (
    <div className="resource-bar">
      <div className={`points-chip ${pop ? "points-pop" : ""}`} aria-label={`프리즘 포인트 ${points}`}>
        <span className="gem" aria-hidden />
        {points.toLocaleString()}
      </div>
      <button
        className="icon-btn"
        aria-label={muted ? "소리 켜기" : "소리 끄기"}
        title={muted ? "소리 켜기" : "소리 끄기"}
        onClick={() => {
          toggleMuted();
          sfx.select();
        }}
      >
        {muted ? "🔇" : "🔊"}
      </button>
      <button className="icon-btn" aria-label="설정" title="설정" onClick={onOpenSettings}>
        ⚙️
      </button>
    </div>
  );
}
