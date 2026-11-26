import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Bike,
  Building2,
  Check,
  ChevronRight,
  CircleAlert,
  Clock3,
  Leaf,
  Navigation,
  Power,
  Star,
  Wallet,
} from "lucide-react";
import { useNavigate } from "react-router";
import { useDemoApp } from "@/app/store";
import {
  dayKeyForDate,
  enterpriseMissionPool,
  formatMoney,
  missionPool,
  missionStatusLabel,
  slotForHour,
  verificationCopy,
} from "@/data/demo";
import { DemoNotice } from "@/components/ui";

const OFFER_INTERVAL = 180_000;
const MAX_PENDING_OFFERS = 3;
const ENTERPRISE_OFFER_INTERVAL = 300_000;
const MAX_ENTERPRISE_OFFERS = 2;

export function Home() {
  const navigate = useNavigate();
  const { state, dispatch } = useDemoApp();
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [selectedBar, setSelectedBar] = useState<number | null>(null);
  const [nextOfferAt, setNextOfferAt] = useState(0);
  const [nextEnterpriseOfferAt, setNextEnterpriseOfferAt] = useState(0);
  const verified = state.verification === "verified";
  const completed = state.rides.filter((ride) => ride.status === "completed");
  const today = completed.filter((ride) => ride.date.startsWith("Aujourd’hui"));
  const copy = verificationCopy[state.verification];
  const activeMission =
    state.mission && !["completed", "cancelled", "declined"].includes(state.mission.status)
      ? state.mission
      : null;
  const pendingOffers = state.missionOffers.length;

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
    if (!state.online || activeMission || pendingOffers >= MAX_PENDING_OFFERS) return;
    const delay = Math.max(4000, nextOfferAt - Date.now());
    const timer = window.setTimeout(() => {
      const taken = new Set<string>([
        ...state.missionOffers.map((offer) => offer.id),
        ...(state.mission && !["completed", "cancelled", "declined"].includes(state.mission.status)
          ? [state.mission.id]
          : []),
      ]);
      const candidates = missionPool.filter((seed) => !taken.has(seed.id));
      const seed = candidates[Math.floor(Math.random() * candidates.length)] ?? missionPool[0];
      dispatch({
        type: "addMissionOffer",
        payload: {
          ...seed,
          status: "incoming",
          messages: [],
          createdAt: Date.now(),
          statusChangedAt: Date.now(),
        },
      });
      setNextOfferAt(Date.now() + OFFER_INTERVAL);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [state.online, activeMission, state.missionOffers, pendingOffers, nextOfferAt, dispatch]);

  useEffect(() => {
    if (
      !state.online ||
      !state.partnerEnrolled ||
      activeMission ||
      state.enterpriseMissions.length >= MAX_ENTERPRISE_OFFERS
    )
      return;
    const delay = Math.max(4000, nextEnterpriseOfferAt - Date.now());
    const timer = window.setTimeout(() => {
      const now = new Date();
      const slot = slotForHour(now.getHours());
      const slotOk = state.partnerSlots.length === 0 || state.partnerSlots.includes(slot);
      const dayOk =
        state.partnerDays.length === 0 || state.partnerDays.includes(dayKeyForDate(now));
      const taken = new Set(state.enterpriseMissions.map((item) => item.id));
      const candidates = enterpriseMissionPool.filter(
        (seed) => state.enrolledPartners.includes(seed.partnerId) && !taken.has(seed.id),
      );
      if (slotOk && dayOk && candidates.length > 0) {
        const seed = candidates[Math.floor(Math.random() * candidates.length)];
        const partner = state.partnerPrograms.find((item) => item.id === seed.partnerId);
        const nowTs = Date.now();
        dispatch({
          type: "addEnterpriseMissionOffer",
          payload: {
            ...seed,
            pickup: partner?.depot ?? seed.pickup,
            pickupCode: String(Math.floor(1000 + Math.random() * 9000)),
            scheduledAt: nowTs,
            deliverBefore: nowTs + 45 * 60_000,
            status: "incoming",
            messages: [],
            createdAt: nowTs,
            statusChangedAt: nowTs,
            trackingEvents: [],
          },
        });
        setToast(`Nouvelle livraison ${seed.trackingRef} — ${partner?.name ?? seed.clientName}`);
        window.setTimeout(() => setToast(""), 3000);
      }
      setNextEnterpriseOfferAt(Date.now() + ENTERPRISE_OFFER_INTERVAL);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [
    state.online,
    state.partnerEnrolled,
    activeMission,
    state.enterpriseMissions,
    state.enrolledPartners,
    state.partnerDays,
    state.partnerSlots,
    state.partnerPrograms,
    nextEnterpriseOfferAt,
    dispatch,
  ]);

  useEffect(() => {
    const notice = sessionStorage.getItem("naka-ent-notice");
    if (notice) {
      sessionStorage.removeItem("naka-ent-notice");
      setToast(notice);
      window.setTimeout(() => setToast(""), 3200);
    }
  }, []);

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
                    ? pendingOffers > 0
                      ? `${pendingOffers} demande${pendingOffers > 1 ? "s" : ""} en attente — voir les courses`
                      : "Prêt à recevoir des missions simulées"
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

      {state.online && !activeMission && pendingOffers > 0 && (
        <button className="offers-banner glass-card" onClick={() => navigate("/rides")}>
          <Navigation size={18} />
          <span>
            <strong>
              {pendingOffers} demande{pendingOffers > 1 ? "s" : ""} de course en attente
            </strong>
            <small>Consultez la liste dans Courses — aucune action requise immédiatement</small>
          </span>
          <ChevronRight size={18} />
        </button>
      )}

      {!state.partnerEnrolled && (
        <button className="program-promo" onClick={() => navigate("/program")}>
          <span className="program-promo-icon">
            <Building2 size={22} />
          </span>
          <span className="program-promo-copy">
            <strong>Programme Entreprise</strong>
            <small>
              Livraisons planifiées avec des entreprises — restaurants, e-commerce, logistique. Zéro
              recherche de course.
            </small>
          </span>
          <span className="program-promo-cta">
            Découvrir <ChevronRight size={14} />
          </span>
        </button>
      )}

      {state.online && state.partnerEnrolled && !activeMission && (
        <button
          className={`offers-banner glass-card ${state.enterpriseMissions.length > 0 ? "enterprise" : ""}`}
          onClick={() => navigate("/rides")}
        >
          <Building2 size={18} />
          <span>
            <strong>
              {state.enterpriseMissions.length > 0
                ? `${state.enterpriseMissions.length} livraison${state.enterpriseMissions.length > 1 ? "s" : ""} entreprise en attente`
                : "Programme Entreprise actif"}
            </strong>
            <small>
              {state.enterpriseMissions.length > 0
                ? "Missions planifiées — consultez la file dans Courses"
                : `${state.partnerSlots.join(", ") || "Tous créneaux"} · Gérez vos partenaires`}
            </small>
          </span>
          <ChevronRight size={18} />
        </button>
      )}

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
