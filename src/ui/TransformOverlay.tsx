import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "../state/useGameStore";
import { useUiStore } from "../state/useUiStore";

const TRANSFORM_SEEN_KEY = "prizmi-connect-transform-seen";

/**
 * HTML layer over the 3D transformation: darkened vignette, glowing
 * caption and (after the first ever viewing) a skip button.
 */
export function TransformOverlay() {
  const reducedMotion = useGameStore((s) => s.reducedMotion);
  const requestSkip = useUiStore((s) => s.requestTransformSkip);
  const [canSkip, setCanSkip] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(TRANSFORM_SEEN_KEY)) setCanSkip(true);
      localStorage.setItem(TRANSFORM_SEEN_KEY, "1");
    } catch {
      setCanSkip(true);
    }
  }, []);

  return (
    <div className="transform-overlay">
      <motion.div
        className="transform-caption"
        initial={{ opacity: 0, letterSpacing: "0.5em" }}
        animate={{ opacity: [0, 1, 1], letterSpacing: "0.22em" }}
        transition={{ duration: reducedMotion ? 0.3 : 1.4 }}
      >
        PRISM CHANGE!
      </motion.div>
      {canSkip && (
        <button className="btn btn-ghost btn-small transform-skip" onClick={requestSkip}>
          스킵 ▸▸
        </button>
      )}
    </div>
  );
}
