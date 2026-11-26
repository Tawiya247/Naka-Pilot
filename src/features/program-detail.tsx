import { useState } from "react";
import { createPortal } from "react-dom";
import { Navigate, useNavigate, useParams } from "react-router";
import {
  Building2,
  CalendarClock,
  Check,
  ChevronRight,
  Clock3,
  History,
  MapPin,
  MessageCircle,
  ShieldAlert,
  Store,
} from "lucide-react";
import { useDemoApp } from "@/app/store";
import {
  enterpriseMissionPool,
  formatMoney,
  isEnterpriseMission,
  missionStatusLabel,
} from "@/data/demo";
import { DemoNotice, PageHeader } from "@/components/ui";

const REQUIREMENTS = [
  {
    icon: MessageCircle,
    title: "Chat de traçabilité obligatoire",
    text: "Conversation avec le destinataire exigée du début à la fin de la livraison.",
  },
  {
    icon: Clock3,
    title: "Deadline contractuelle",
    text: "Chaque livraison a une heure limite. Les retards répétés sont signalés.",
  },
  {
    icon: ShieldAlert,
    title: "Codes de remise",
    text: "Code dépôt à présenter à l'entreprise, code livraison chez le client final.",
  },
  {
    icon: Check,
    title: "Ponctualité notée",
    text: "Le taux de respect des délais impacte votre note pilote sur la plateforme.",
  },
];

export function ProgramDetail() {
  const { partnerId } = useParams();
  const navigate = useNavigate();
  const { state, dispatch } = useDemoApp();
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [toast, setToast] = useState("");

  const partner = state.partnerPrograms.find((item) => item.id === partnerId);
  if (!partner) return <Navigate to="/program" replace />;
  const pid = partner.id;
  const partnerName = partner.name;

  const enrolled = state.enrolledPartners.includes(partner.id);
  const activeMission =
    state.mission && !["completed", "cancelled", "declined"].includes(state.mission.status)
      ? state.mission
      : null;
  const liveMission =
    activeMission && isEnterpriseMission(activeMission) && activeMission.partnerId === partner.id
      ? activeMission
      : null;

  const partnerRefs = new Set(
    enterpriseMissionPool
      .filter((seed) => seed.partnerId === partner.id)
      .map((seed) => seed.trackingRef),
  );
  const partnerRides = state.rides.filter((ride) => partnerRefs.has(ride.id));

  function flash(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  }

  function choose() {
    dispatch({ type: "enrollPartner", payload: pid });
    flash(
      state.partnerEnrolled
        ? `${partnerName} ajoutée à vos partenaires`
        : `${partnerName} ajoutée — rejoignez le programme pour activer`,
    );
  }

  function unchoose() {
    dispatch({ type: "unenrollPartner", payload: pid });
    flash(`${partnerName} retirée de vos partenaires`);
  }

  function confirmLeave() {
    setLeaveOpen(false);
    dispatch({ type: "unenrollPartner", payload: pid });
    flash(`Contrat résilié avec ${partnerName}`);
  }

  return (
    <div className="pilot-page page-enter">
      <PageHeader title={partner.name} subtitle={`${partner.sector} · ${partner.zone}`} />

      <section className="partner-hero glass-card">
        <span className="partner-hero-icon">
          <Store size={24} />
        </span>
        <div className="partner-hero-body">
          <div className="partner-hero-head">
            <strong>{partner.name}</strong>
            <span className="program-badge">Abonnement actif</span>
          </div>
          <p>
            <MapPin size={13} /> {partner.depot.label}
          </p>
          {partner.subscribedUntil && (
            <p>
              <CalendarClock size={13} /> Abonnement jusqu'au {partner.subscribedUntil}
            </p>
          )}
          <p className={`partner-status ${enrolled ? "on" : ""}`}>
            {enrolled
              ? "Vous êtes rattaché à cette entreprise"
              : "Non rattaché — choisissez cette entreprise pour recevoir ses livraisons"}
          </p>
        </div>
      </section>

      <section>
        <div className="section-heading">
          <div>
            <span className="eyebrow">CONTRAT</span>
            <h2>Ce que l'entreprise demande</h2>
          </div>
        </div>
        <div className="partner-requirements">
          {REQUIREMENTS.map(({ icon: Icon, title, text }) => (
            <article className="partner-requirement glass-card" key={title}>
              <span className="partner-req-icon">
                <Icon size={18} />
              </span>
              <div>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section>
        <div className="section-heading">
          <div>
            <span className="eyebrow">PLANNING</span>
            <h2>Programme de livraison</h2>
          </div>
          <small>Défini par l'entreprise</small>
        </div>
        <div className="program-slots">
          {(partner.deliveryWindows.length > 0
            ? partner.deliveryWindows
            : ["Standard — lun. au dim., toute la journée"]
          ).map((window) => (
            <span key={window} className="slot-chip on static">
              {window}
            </span>
          ))}
        </div>
        <p className="program-slots-note">
          Le pilote doit respecter ces fenêtres : les livraisons arrivent pendant les créneaux
          définis par l'entreprise.
        </p>
      </section>

      <section>
        <div className="section-heading">
          <div>
            <span className="eyebrow">SUIVI</span>
            <h2>Livraisons avec {partner.name}</h2>
          </div>
        </div>
        {liveMission && (
          <button className="mission-live glass-card" onClick={() => navigate("/mission")}>
            <span className="mission-live-icon">
              <Building2 size={19} />
            </span>
            <span>
              <small>EN COURS · {liveMission.trackingRef}</small>
              <strong>
                {missionStatusLabel[liveMission.status]} · vers {liveMission.recipientName}
              </strong>
              <p>{liveMission.packageLabel}</p>
            </span>
            <ChevronRight size={18} />
          </button>
        )}
        {partnerRides.length === 0 && !liveMission ? (
          <div className="rides-pending-empty">
            <History size={20} />
            <p>Aucune livraison terminée avec cette entreprise pour le moment.</p>
          </div>
        ) : (
          <div className="partner-rides">
            {partnerRides.slice(0, 5).map((ride) => (
              <article className={`ride-card ${ride.status}`} key={ride.id}>
                <span className={`ride-icon ${ride.status}`}>
                  <Building2 size={20} />
                </span>
                <div>
                  <div className="ride-title">
                    <strong>{ride.id}</strong>
                    <b>
                      {ride.status === "completed"
                        ? formatMoney(ride.amount).replace(" FCFA", " F")
                        : "—"}
                    </b>
                  </div>
                  <p>
                    {ride.service} · {ride.date}
                  </p>
                  <span className={`status-pill ${ride.status}`}>
                    {ride.status === "completed" ? "Terminée" : "Annulée"}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {enrolled && state.partnerEnrolled ? (
        <button className="danger-button full partner-leave" onClick={() => setLeaveOpen(true)}>
          Résilier le contrat
        </button>
      ) : enrolled ? (
        <button className="secondary-button full" onClick={unchoose}>
          Retirer des partenaires
        </button>
      ) : (
        <button className="primary-button full" onClick={choose}>
          <Check size={17} />
          Choisir cette entreprise
        </button>
      )}

      {leaveOpen && (
        <div className="modal-backdrop" onMouseDown={() => setLeaveOpen(false)}>
          <div className="confirm-dialog" onMouseDown={(event) => event.stopPropagation()}>
            <span>
              <ShieldAlert size={22} />
            </span>
            <h2>Résilier le contrat ?</h2>
            <p>
              Vous ne recevrez plus de livraisons de {partner.name}. Les livraisons en attente
              seront supprimées et la résiliation est visible par l'entreprise.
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

      <DemoNotice>Fiche partenaire de démonstration — données fictives.</DemoNotice>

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
