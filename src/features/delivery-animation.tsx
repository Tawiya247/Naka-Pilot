import { useEffect } from "react";
import { Lottie } from "lottie-react";
import confetti from "canvas-confetti";
import { Check } from "lucide-react";
import animationData from "@/assets/lottie/checkmark.json";

const COLORS = ["#20c887", "#7cc4a6", "#109966", "#e8b64c", "#ffffff"];

export function DeliveryAnimation() {
  const reduced =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (reduced) return;
    const defaults = { startVelocity: 32, spread: 80, ticks: 200, zIndex: 80 };
    confetti({
      ...defaults,
      particleCount: 100,
      origin: { x: 0.5, y: 0.55 },
      colors: COLORS,
    });
    const side = window.setTimeout(() => {
      confetti({
        ...defaults,
        particleCount: 45,
        angle: 60,
        origin: { x: 0, y: 0.75 },
        colors: COLORS,
      });
      confetti({
        ...defaults,
        particleCount: 45,
        angle: 120,
        origin: { x: 1, y: 0.75 },
        colors: COLORS,
      });
    }, 220);
    return () => window.clearTimeout(side);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="delivery-anim" aria-hidden="true">
      <span className="delivery-anim-ring">
        {reduced ? (
          <Check size={56} strokeWidth={3} />
        ) : (
          <Lottie src={animationData} loop={false} autoplay style={{ width: 120, height: 120 }} />
        )}
      </span>
    </div>
  );
}
