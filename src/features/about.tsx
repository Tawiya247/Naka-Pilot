import { Leaf, ShieldCheck } from "lucide-react";
import { DemoNotice, NakaMark, PageHeader } from "@/components/ui";
import onboarding3 from "@/assets/references/onboarding-3.jpg";

export function About() {
  return (
    <div>
      <PageHeader title="À propos" />
      <div className="page-pad about-page">
        <div className="page-hero-media">
          <img src={onboarding3} alt="Illustration NAKA Pilot" />
        </div>
        <div className="about-logo">
          <NakaMark size={68} />
        </div>
        <h1>NAKA Pilot</h1>
        <span>Version 1.0.0</span>
        <p>
          NAKA Pilot est l’espace opérationnel conçu pour aider les pilotes à suivre leurs missions,
          leurs gains et leur dossier depuis une interface simple.
        </p>
        <div className="about-values">
          <article>
            <Leaf />
            <div>
              <strong>Mobilité responsable</strong>
              <small>Des indicateurs présentés à titre illustratif.</small>
            </div>
          </article>
          <article>
            <ShieldCheck />
            <div>
              <strong>Données locales</strong>
              <small>Aucune donnée n’est envoyée à un serveur.</small>
            </div>
          </article>
        </div>
        <DemoNotice>Prototype de démonstration · © 2026 NAKA Technologies</DemoNotice>
      </div>
    </div>
  );
}
