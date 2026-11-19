import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router";
import { useDemoApp } from "@/app/store";
import { MobileFrame } from "@/components/shell";
import { NakaMark } from "@/components/ui";
import onboarding1 from "@/assets/references/onboarding-1.jpg";
import onboarding2 from "@/assets/references/onboarding-2.jpg";
import onboarding3 from "@/assets/references/onboarding-3.jpg";

const slides: { title: string; text: string; image: string; badge?: string }[] = [
  {
    title: "La révolution commence avec vous.",
    text: "Prenez la route avec une mobilité 100 % électrique, silencieuse et performante. Chaque kilomètre parcouru contribue à construire une ville plus propre.",
    image: onboarding1,
  },
  {
    title: "L’excellence à chaque mission",
    text: "Recevez vos missions, prenez en charge les documents et colis avec rigueur, et offrez à chaque client une expérience professionnelle, sécurisée et fiable.",
    image: onboarding2,
  },
  {
    title: "Toutes vos missions, en temps réel",
    text: "Accédez à vos itinéraires, validez vos preuves numériques et suivez les émissions de CO2 évitées grâce à des données certifiées par le programme CATAL1.5T.",
    image: onboarding3,
    badge: "COMMANDE LIVRÉE",
  },
];

export function Splash() {
  const navigate = useNavigate();
  const { state } = useDemoApp();

  useEffect(() => {
    const timer = window.setTimeout(
      () => navigate(state.onboardingDone ? "/home" : "/onboarding", { replace: true }),
      950,
    );
    return () => window.clearTimeout(timer);
  }, [navigate, state.onboardingDone]);

  return (
    <MobileFrame>
      <div className="splash">
        <div className="splash-orb" />
        <NakaMark size={74} />
        <h1>NAKA</h1>
        <p>Chaque mission compte.</p>
        <span>NAKA Pilot · Version de démonstration</span>
      </div>
    </MobileFrame>
  );
}

export function Onboarding() {
  const [index, setIndex] = useState(0);
  const navigate = useNavigate();
  const { dispatch } = useDemoApp();
  const slide = slides[index];

  function finish() {
    dispatch({ type: "completeOnboarding" });
    navigate("/home", { replace: true });
  }

  return (
    <MobileFrame>
      <div className="onboarding">
        <button className="skip-button" onClick={finish}>
          Passer
        </button>
        <div className="onboarding-visual" key={slide.image}>
          <img src={slide.image} alt="" />
        </div>
        <div className="onboarding-copy" key={slide.title}>
          <span className="eyebrow">NAKA PILOT</span>
          {slide.badge && <span className="demo-badge">{slide.badge}</span>}
          <h1>{slide.title}</h1>
          <p>{slide.text}</p>
        </div>
        <div className="onboarding-footer">
          <div className="dots" aria-label={`Étape ${index + 1} sur 3`}>
            {slides.map((_, itemIndex) => (
              <button
                aria-label={`Aller à l’étape ${itemIndex + 1}`}
                key={itemIndex}
                className={itemIndex === index ? "active" : ""}
                onClick={() => setIndex(itemIndex)}
              />
            ))}
          </div>
          <button
            className="primary-button"
            onClick={() => (index === 2 ? finish() : setIndex(index + 1))}
          >
            {index === 2 ? "Commencer" : "Continuer"} <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </MobileFrame>
  );
}
