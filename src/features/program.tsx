import { useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import { CalendarClock, CalendarDays, Check, ChevronRight, Store } from "lucide-react";
import { useDemoApp } from "@/app/store";
import { DemoNotice, PageHeader } from "@/components/ui";

export function Program() {
  const navigate = useNavigate();
  const { state, dispatch } = useDemoApp();
  const [toast, setToast] = useState("");

  const enrolled = state.partnerEnrolled;
  const selectedPartners = state.enrolledPartners;
  const [leaveOpen, setLeaveOpen] = useState(false);
  const canJoin = selectedPartners.length > 0;

  function flash(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  }

  function join() {
    if (!canJoin) return;
    dispatch({ type: "setPartnerEnrolled", payload: true });
    flash("Vous avez rejoint le Programme Entreprise");
    window.setTimeout(() => navigate("/home"), 900);
  }

  function leave() {
    setLeaveOpen(true);
  }

  function confirmLeave() {
    setLeaveOpen(false);
    dispatch({ type: "setPartnerEnrolled", payload: false });
    flash("Vous avez quitté le programme");
  }

  return (
    <div className="pilot-page page-enter">
      <PageHeader
        title="Programme Entreprise"
        subtitle="Livraisons planifiées pour coursiers d'entreprises"
      />

      <section>
        <div className="section-heading">
          <div>
            <span className="eyebrow">PARTENAIRES</span>
            <h2>Entreprises disponibles</h2>
          </div>
          {enrolled && <small>{selectedPartners.length} choisie(s)</small>}
        </div>
        <div className="program-list">
          {state.partnerPrograms.map((partner) => {
            const checked = selectedPartners.includes(partner.id);
            return (
              <article
                className={`program-card glass-card ${checked ? "is-selected" : ""}`}
                key={partner.id}
                onClick={() => navigate(`/program/${partner.id}`)}
                role="link"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    navigate(`/program/${partner.id}`);
                  }
                }}
              >
                <div className="program-card-body">
                  <div className="program-card-head">
                    <span className="program-card-icon">
                      <Store size={18} />
                    </span>
                    <div>
                      <strong>{partner.name}</strong>
                      <small>
                        {partner.sector} · {partner.zone}
                      </small>
                    </div>
                    <span className="program-badge">Abonnement actif</span>
                  </div>
                  <p className="program-depot">{partner.depot.label}</p>
                </div>
                <ChevronRight size={16} className="program-card-chevron" />
              </article>
            );
          })}
        </div>
      </section>

      <DemoNotice>
        Programme de démonstration — les entreprises, livraisons et gains sont fictifs.
      </DemoNotice>

      <div className="program-cta-bar">
        {enrolled ? (
          <button className="secondary-button full program-leave" onClick={leave}>
            Quitter le programme
          </button>
        ) : (
          <button className="primary-button full" onClick={join} disabled={!canJoin}>
            <CalendarClock size={17} />
            {canJoin ? "Rejoindre le programme" : "Choisissez au moins une entreprise"}
          </button>
        )}
      </div>

      {leaveOpen && (
        <div className="modal-backdrop" onMouseDown={() => setLeaveOpen(false)}>
          <div className="confirm-dialog" onMouseDown={(event) => event.stopPropagation()}>
            <span>
              <CalendarDays size={22} />
            </span>
            <h2>Résilier l'adhésion ?</h2>
            <p>
              Vos livraisons entreprise en attente seront supprimées. Les refus répétés sont
              signalés aux entreprises partenaires et peuvent affecter votre note pilote.
            </p>
            <div>
              <button className="secondary-button" onClick={() => setLeaveOpen(false)}>
                Annuler
              </button>
              <button className="danger-button" onClick={confirmLeave}>
                Résilier
              </button>
            </div>
          </div>
        </div>
      )}

      {toast &&
        createPortal(
          <div className="toast">
            <Check size={17} /> {toast}
          </div>,
          document.querySelector(".mobile-frame") as HTMLElement,
        )}
    </div>
  );
}
