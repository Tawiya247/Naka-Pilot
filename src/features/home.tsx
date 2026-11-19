import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Bike,
  Check,
  ChevronRight,
  CircleAlert,
  Clock3,
  Leaf,
  Navigation,
  Power,
  Star,
  Wallet,
  X,
} from "lucide-react";
import { useNavigate } from "react-router";
import { useDemoApp } from "@/app/store";
import { formatMoney, missionPool, missionStatusLabel, verificationCopy } from "@/data/demo";
import type { Mission } from "@/models/types";
import { DemoNotice } from "@/components/ui";
import { ServiceVisual } from "@/features/mission-visual";

export function Home() {
  const navigate = useNavigate();
  const { state, dispatch } = useDemoApp();
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [selectedBar, setSelectedBar] = useState<number | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const verified = state.verification === "verified";
  const completed = state.rides.filter((ride) => ride.status === "completed");
  const today = completed.filter((ride) => ride.date.startsWith("Aujourd’hui"));
  const copy = verificationCopy[state.verification];
  const activeMission =
    state.mission && !["completed", "cancelled", "declined"].includes(state.mission.status)
      ? state.mission
      : null;

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 360);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (state.mission && ["completed", "cancelled", "declined"].includes(state.mission.status)) {
      dispatch({ type: "clearMission" });
    }
  }, [state.mission, dispatch]);

  useEffect(() => {
    if (!state.online || activeMission || state.missionOffer) return;
    const delay = Math.max(4000, cooldownUntil - Date.now());
    const timer = window.setTimeout(() => {
      const seed = missionPool[Math.floor(Math.random() * missionPool.length)];
      dispatch({
        type: "offerMission",
        payload: {
          ...seed,
          status: "incoming",
          messages: [],
          createdAt: Date.now(),
          statusChangedAt: Date.now(),
        },
      });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [state.online, activeMission, state.missionOffer, cooldownUntil, dispatch]);

  function declineOffer() {
    dispatch({ type: "declineMission" });
    setCooldownUntil(Date.now() + 20000);
    setToast("Demande de course refusée");
    window.setTimeout(() => setToast(""), 2200);
  }

  function toggleOnline() {
    if (!verified) {
      navigate("/verification");
      return;
    }
    const next = !state.online;
    dispatch({ type: "setOnline", payload: next });
    setToast(next ? "Vous êtes maintenant en ligne" : "Vous êtes passé hors ligne");
    window.setTimeout(() => setToast(""), 2200);
  }

  if (loading) {
    return (
      <div className="pilot-page home-dashboard">
        <div className="dashboard-skeleton">
          <span className="skeleton sk-name" />
          <span className="skeleton sk-banner" />
          <span className="skeleton sk-status" />
          <div>
            <span className="skeleton" />
            <span className="skeleton" />
            <span className="skeleton" />
          </div>
          <span className="skeleton sk-performance" />
        </div>
      </div>
    );
  }

  return (
    <div className="pilot-page home-dashboard page-enter">
      <header className="dashboard-hero">
        <div className="dashboard-head">
          <div>
            <p>Bonjour,</p>
            <h1>{state.profile.name}</h1>
          </div>
          <button className="balance-chip hero" onClick={() => navigate("/earnings")}>
            <Wallet size={16} />
            {formatMoney(state.walletBalance).replace(" FCFA", " F")}
            <ChevronRight size={15} />
          </button>
        </div>
        <div className={`banner-slot ${verified ? "is-collapsed" : ""}`}>
          <div className="banner-slot-inner">
            <button
              className={`verification-banner ${state.verification}`}
              onClick={() => navigate("/verification")}
            >
              <span className="banner-icon">
                {verified ? (
                  <Check size={20} />
                ) : state.verification === "pending" ? (
                  <Clock3 size={20} />
                ) : (
                  <CircleAlert size={20} />
                )}
              </span>
              <span>
                <small>{copy.label}</small>
                <strong>{copy.title}</strong>
                <p>{copy.text}</p>
              </span>
              <ChevronRight size={19} />
            </button>
          </div>
        </div>
      </header>

      <section className={`availability glass-card ${state.online ? "is-online" : ""}`}>
        <div className="availability-copy">
          <span className="availability-icon">
            {activeMission ? <Navigation size={21} /> : <Power size={21} />}
          </span>
          {activeMission ? (
            <button className="availability-text" onClick={() => navigate("/mission")}>
              <small>MISSION EN COURS</small>
              <strong>{activeMission.clientName}</strong>
              <p>
                {missionStatusLabel[activeMission.status]} ·{" "}
                {formatMoney(activeMission.amount).replace(" FCFA", " F")}
              </p>
            </button>
          ) : (
            <div>
              <small>DISPONIBILITÉ</small>
              <strong>{state.online ? "En ligne" : "Hors ligne"}</strong>
              <p>
                {verified
                  ? state.online
                    ? "Prêt à recevoir des missions simulées"
                    : "Activez votre disponibilité"
                  : "Vérification requise pour passer en ligne"}
              </p>
            </div>
          )}
        </div>
        <button
          role="switch"
          aria-checked={state.online}
          className={`big-switch ${state.online ? "on" : ""}`}
          onClick={toggleOnline}
        >
          <i />
        </button>
      </section>

      <section>
        <div className="section-heading">
          <div>
            <span className="eyebrow">AUJOURD’HUI</span>
            <h2>Performance du jour</h2>
          </div>
          <ArrowUpRight size={18} />
        </div>
        <div className="performance-card">
          <div className="perf-chart">
            {today.length === 0 ? (
              <p className="perf-empty">Aucune course aujourd’hui — vos gains apparaîtront ici.</p>
            ) : (
              today.map((ride, index) => {
                const maxAmount = Math.max(...today.map((item) => item.amount), 1);
                const height = Math.max(12, Math.round((ride.amount / maxAmount) * 100));
                const selected = selectedBar === index;
                return (
                  <button
                    key={ride.id}
                    type="button"
                    className={`perf-bar ${selected ? "selected" : ""}`}
                    style={{ animationDelay: `${index * 90}ms` }}
                    aria-label={`${ride.service} : ${formatMoney(ride.amount)}`}
                    onClick={() => setSelectedBar(selected ? null : index)}
                  >
                    <span className="perf-tip">
                      {formatMoney(ride.amount).replace(" FCFA", " F")}
                    </span>
                    <i style={{ height: `${height}%` }} />
                  </button>
                );
              })
            )}
          </div>
          <div className="perf-stats">
            <div>
              <strong>
                {formatMoney(today.reduce((sum, ride) => sum + ride.amount, 0)).replace(
                  " FCFA",
                  " F",
                )}
              </strong>
              <span>Gains</span>
            </div>
            <div>
              <strong>{today.length}</strong>
              <span>Courses</span>
            </div>
            <div>
              <strong>{today.length ? state.profile.rating : "—"}</strong>
              <span>Note</span>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="section-heading">
          <div>
            <span className="eyebrow">APERÇU</span>
            <h2>Mon impact global</h2>
          </div>
          <small>Indicateurs démo</small>
        </div>
        <div className="impact-stats">
          <article className="featured">
            <span>
              <Leaf size={19} />
            </span>
            <strong>
              {(completed.length * 1.7).toFixed(1)} <small>kg</small>
            </strong>
            <p>CO₂ économisé</p>
          </article>
          <article>
            <span>
              <Bike size={19} />
            </span>
            <strong>{completed.length}</strong>
            <p>Livraisons</p>
          </article>
          <article>
            <span>
              <Star size={19} />
            </span>
            <strong>{state.profile.rating}</strong>
            <p>Note pilote</p>
          </article>
        </div>
        <p className="impact-note">Données certifiées par le programme CATAL1.5T · démonstration</p>
      </section>

      <DemoNotice />
      {state.missionOffer &&
        createPortal(
          <MissionOfferSheet onDecline={declineOffer} />,
          document.querySelector(".mobile-frame") as HTMLElement,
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

const OFFER_SECONDS = 15;

function MissionOfferSheet({ onDecline }: { onDecline: () => void }) {
  const navigate = useNavigate();
  const { state, dispatch } = useDemoApp();
  const mission = state.missionOffer as Mission;
  const [secondsLeft, setSecondsLeft] = useState(OFFER_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onDecline();
      return;
    }
    const timer = window.setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, onDecline]);

  function accept() {
    dispatch({ type: "acceptMission" });
    navigate("/mission");
  }

  return (
    <div className="modal-backdrop" onMouseDown={onDecline}>
      <div
        className="bottom-sheet glass-sheet offer-sheet"
        role="dialog"
        aria-label="Nouvelle demande de course"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="sheet-handle" />
        <div className="offer-head">
          <span className="offer-visual">
            <ServiceVisual service={mission.service} size={54} />
            <i className="offer-pulse" />
          </span>
          <div>
            <span className="eyebrow">NOUVELLE COURSE · {mission.service.toUpperCase()}</span>
            <h2>{mission.clientName}</h2>
          </div>
          <button className="icon-button" onClick={onDecline} aria-label="Refuser">
            <X size={18} />
          </button>
        </div>
        <div className="offer-route">
          <div>
            <i className="dot pickup" />
            <span>{mission.pickup.label}</span>
          </div>
          <div>
            <i className="dot dropoff" />
            <span>{mission.dropoff.label}</span>
          </div>
        </div>
        <div className="offer-meta">
          <span>
            <b>{mission.service}</b>
            {mission.distanceKm.toFixed(1)} km
          </span>
          <strong>{formatMoney(mission.amount).replace(" FCFA", " F")}</strong>
        </div>
        <div className="countdown">
          <div
            className="countdown-bar"
            style={{ width: `${(secondsLeft / OFFER_SECONDS) * 100}%` }}
          />
          <small>Répondez dans {secondsLeft}s</small>
        </div>
        <div className="sheet-actions">
          <button className="secondary-button" onClick={onDecline}>
            Refuser
          </button>
          <button className="primary-button" onClick={accept} autoFocus>
            Accepter
          </button>
        </div>
      </div>
    </div>
  );
}
