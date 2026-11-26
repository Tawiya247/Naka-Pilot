import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import {
  Bike,
  Building2,
  Check,
  ChevronRight,
  Clock3,
  History,
  Navigation,
  Package,
  UtensilsCrossed,
} from "lucide-react";
import { useDemoApp } from "@/app/store";
import { DemoNotice, EmptyState, SkeletonList } from "@/components/ui";
import { formatMoney, isEnterpriseMission, missionStatusLabel, serviceIcon } from "@/data/demo";
import { ServiceVisual } from "@/features/mission-visual";

const serviceIcons = {
  bike: Bike,
  package: Package,
  food: UtensilsCrossed,
} as const;

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function Rides() {
  const navigate = useNavigate();
  const { state, dispatch } = useDemoApp();
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "completed" | "cancelled">("all");
  const [toast, setToast] = useState("");
  const activeMission =
    state.mission && !["completed", "cancelled", "declined"].includes(state.mission.status)
      ? state.mission
      : null;

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 320);
    return () => window.clearTimeout(timer);
  }, []);

  const rides =
    filter === "all" ? state.rides : state.rides.filter((ride) => ride.status === filter);

  return (
    <div className="pilot-page page-enter">
      <header className="simple-head">
        <span className="eyebrow">VOTRE ACTIVITÉ</span>
        <h1>Mes courses</h1>
        <p>Retrouvez l’historique local de vos missions.</p>
      </header>

      <section>
        <div className="section-heading">
          <div>
            <span className="eyebrow">EN ATTENTE</span>
            <h2>Courses en attente</h2>
          </div>
          {activeMission ? <small>{missionStatusLabel[activeMission.status]}</small> : null}
          {!activeMission && state.missionOffers.length > 0 ? (
            <small>{state.missionOffers.length} en attente</small>
          ) : null}
        </div>
        {activeMission && (
          <button className="mission-live glass-card" onClick={() => navigate("/mission")}>
            <span className="mission-live-icon">
              <Navigation size={19} />
            </span>
            <span>
              <small>MISSION EN COURS</small>
              <strong>
                {isEnterpriseMission(activeMission)
                  ? `${activeMission.trackingRef} · ${activeMission.recipientName}`
                  : `${activeMission.clientName} · ${activeMission.service}`}
              </strong>
              <p>
                {activeMission.pickup.label} → {activeMission.dropoff.label}
              </p>
            </span>
            <ChevronRight size={18} />
          </button>
        )}
        {state.missionOffers.map((offer) => (
          <article className="offer-card glass-card" key={offer.id}>
            <div className="offer-card-head">
              <span className="offer-card-visual">
                <ServiceVisual service={offer.service} size={40} />
              </span>
              <div>
                <strong>{offer.clientName}</strong>
                <small>
                  {offer.service} · {offer.distanceKm.toFixed(1)} km
                </small>
              </div>
              <b className="offer-card-amount">
                {formatMoney(offer.amount).replace(" FCFA", " F")}
              </b>
            </div>
            <div className="offer-card-route">
              <div>
                <i className="dot pickup" />
                <span>{offer.pickup.label}</span>
              </div>
              <div>
                <i className="dot dropoff" />
                <span>{offer.dropoff.label}</span>
              </div>
            </div>
            <div className="offer-card-actions">
              <button
                className="secondary-button"
                onClick={() => dispatch({ type: "declineMissionOffer", payload: offer.id })}
              >
                Refuser
              </button>
              <button
                className="primary-button"
                onClick={() => {
                  dispatch({ type: "acceptMissionOffer", payload: offer.id });
                  navigate("/mission");
                }}
              >
                Accepter
              </button>
            </div>
          </article>
        ))}
        {!activeMission && state.missionOffers.length === 0 && (
          <div className="rides-pending-empty">
            <History size={20} />
            <p>
              {state.online
                ? "Aucune demande pour le moment — une nouvelle course arrivera dans quelques minutes."
                : "Aucune course en attente. Passez en ligne pour recevoir des offres."}
            </p>
          </div>
        )}
      </section>

      {state.partnerEnrolled && state.enterpriseMissions.length > 0 && (
        <section>
          <div className="section-heading">
            <div>
              <span className="eyebrow">PROGRAMME ENTREPRISE</span>
              <h2>Livraisons planifiées</h2>
            </div>
            <small>{state.enterpriseMissions.length} en attente</small>
          </div>
          {state.enterpriseMissions.map((mission) => {
            const partner = state.partnerPrograms.find((item) => item.id === mission.partnerId);
            const busy = Boolean(activeMission);
            const msLeft = mission.deliverBefore - Date.now();
            const deadlineLabel =
              msLeft <= 0 ? "En retard" : msLeft < 10 * 60_000 ? "Deadline proche" : null;
            return (
              <article className="offer-card glass-card enterprise" key={mission.id}>
                <div className="offer-card-head">
                  <span className="offer-card-visual enterprise">
                    <Building2 size={22} />
                  </span>
                  <div>
                    <strong>{partner?.name ?? mission.clientName}</strong>
                    <small>
                      {mission.trackingRef} · vers {mission.recipientName}
                    </small>
                    <small className="enterprise-package">{mission.packageLabel}</small>
                  </div>
                  <b className="offer-card-amount">
                    {formatMoney(mission.amount).replace(" FCFA", " F")}
                  </b>
                </div>
                <div className="offer-card-route">
                  <div>
                    <i className="dot pickup" />
                    <span>{mission.pickup.label}</span>
                  </div>
                  <div>
                    <i className="dot dropoff" />
                    <span>{mission.dropoff.label}</span>
                  </div>
                </div>
                <div className="enterprise-meta">
                  <span>
                    <Clock3 size={14} /> Départ {formatTime(mission.scheduledAt)}
                  </span>
                  <span
                    className={
                      msLeft <= 0
                        ? "enterprise-late"
                        : msLeft < 10 * 60_000
                          ? "enterprise-soon"
                          : ""
                    }
                  >
                    {msLeft <= 0
                      ? "Deadline dépassée"
                      : `À livrer avant ${formatTime(mission.deliverBefore)}`}
                  </span>
                  {deadlineLabel && <span className="enterprise-badge">{deadlineLabel}</span>}
                  <a
                    className="enterprise-maps"
                    href={`https://www.google.com/maps/dir/?api=1&destination=${mission.pickup.lat},${mission.pickup.lng}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Navigation size={13} /> Itinéraire dépôt
                  </a>
                </div>
                <div className="offer-card-actions">
                  <button
                    className="secondary-button"
                    onClick={() => {
                      dispatch({ type: "declineEnterpriseMission", payload: mission.id });
                      setToast(`Retard signalé à ${partner?.name ?? mission.clientName}`);
                      window.setTimeout(() => setToast(""), 2600);
                    }}
                  >
                    Refuser
                  </button>
                  <button
                    className="primary-button"
                    disabled={busy}
                    title={busy ? "Terminez d’abord la mission en cours" : undefined}
                    onClick={() => {
                      dispatch({ type: "acceptEnterpriseMission", payload: mission.id });
                      navigate("/mission");
                    }}
                  >
                    Prendre en charge
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <section>
        <div className="section-heading">
          <div>
            <span className="eyebrow">HISTORIQUE</span>
            <h2>Courses terminées</h2>
          </div>
        </div>
        <div className="filter-tabs">
          {[
            ["all", "Toutes"],
            ["completed", "Terminées"],
            ["cancelled", "Annulées"],
          ].map(([key, label]) => (
            <button
              key={key}
              className={filter === key ? "active" : ""}
              onClick={() => setFilter(key as typeof filter)}
            >
              {label}
            </button>
          ))}
        </div>
        {loading ? (
          <SkeletonList />
        ) : rides.length === 0 ? (
          <EmptyState
            icon={History}
            title="Aucune course terminée"
            text="Vos missions apparaîtront ici dès qu’elles seront ajoutées à la démonstration."
          />
        ) : (
          <div className="ride-list">
            {rides.map((ride) => {
              const ServiceIcon = serviceIcons[serviceIcon(ride.service)];
              return (
                <article className={`ride-card ${ride.status}`} key={ride.id}>
                  <span className={`ride-icon ${ride.status}`}>
                    <ServiceIcon size={20} />
                  </span>
                  <div>
                    <div className="ride-title">
                      <strong>{ride.service}</strong>
                      <b>
                        {ride.status === "completed"
                          ? formatMoney(ride.amount).replace(" FCFA", " F")
                          : "—"}
                      </b>
                    </div>
                    <p>
                      {ride.id} · {ride.date}
                    </p>
                    <span className={`status-pill ${ride.status}`}>
                      {ride.status === "completed" ? "Terminée" : "Annulée"}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
      <DemoNotice>Historique fictif enregistré uniquement sur cet appareil.</DemoNotice>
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
