import { useState } from "react";
import { BadgeCheck, ChevronDown, CircleHelp, Wallet } from "lucide-react";
import { DemoNotice, PageHeader } from "@/components/ui";
import onboarding3 from "@/assets/references/onboarding-3.jpg";

const faqs = [
  [
    "Pourquoi ne puis-je pas passer en ligne ?",
    "Votre profil doit être marqué comme vérifié. Ouvrez le Centre de vérification pour consulter ou modifier le scénario de démonstration.",
  ],
  [
    "Comment ajouter un document ?",
    "Dans le Centre de vérification, utilisez « Ajouter ». Aucun fichier personnel n’est réellement importé ni transmis.",
  ],
  [
    "Les gains affichés sont-ils réels ?",
    "Non. Tous les montants, courses et opérations financières de cette application sont des données locales fictives.",
  ],
  [
    "Comment réinitialiser l’application ?",
    "Ouvrez Paramètres, puis utilisez « Réinitialiser la démonstration » en bas de page.",
  ],
];

export function Help() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div>
      <PageHeader title="Centre d’aide" />
      <div className="page-pad help-page">
        <div className="page-hero-media">
          <img src={onboarding3} alt="Illustration NAKA Pilot" />
        </div>
        <div className="help-hero">
          <CircleHelp size={27} />
          <div>
            <span className="eyebrow">ASSISTANCE</span>
            <h1>Comment pouvons-nous vous aider ?</h1>
          </div>
        </div>
        <div className="help-categories">
          <article>
            <BadgeCheck />
            <strong>Vérification</strong>
            <small>Gérer votre dossier</small>
          </article>
          <article>
            <Wallet />
            <strong>Gains</strong>
            <small>Comprendre le portefeuille</small>
          </article>
        </div>
        <h2>Questions fréquentes</h2>
        <div className="faq-list">
          {faqs.map(([question, answer], index) => (
            <button
              key={question}
              className={open === index ? "open" : ""}
              onClick={() => setOpen(open === index ? null : index)}
            >
              <span>
                <strong>{question}</strong>
                <ChevronDown size={18} />
              </span>
              {open === index && <p>{answer}</p>}
            </button>
          ))}
        </div>
        <DemoNotice>Ce centre d’aide concerne uniquement le prototype local.</DemoNotice>
      </div>
    </div>
  );
}
