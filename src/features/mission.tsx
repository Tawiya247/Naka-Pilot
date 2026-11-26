import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import mapReference from "@/assets/references/map-reference.jpg";
import { Navigate, useNavigate } from "react-router";
import {
  Check,
  Clock3,
  MapPin,
  Navigation,
  Package,
  PackageCheck,
  Route,
  UserRound,
  X,
} from "lucide-react";
import { useDemoApp } from "@/app/store";
import { formatMoney, isEnterpriseMission, missionStatusLabel } from "@/data/demo";
import type { GeoPoint, Mission } from "@/models/types";
import { MissionChat } from "@/features/mission-chat";
import { DeliveryAnimation } from "@/features/delivery-animation";
import { ServiceVisual } from "@/features/mission-visual";
import { PageHeader } from "@/components/ui";

const TRACK_STEPS = ["Assignée", "Vers le dépôt", "Colis récupéré", "En route", "Livrée"];

const STEP_INDEX: Record<string, number> = {
  to_pickup: 1,
  arrived: 2,
  delivering: 3,
  completed: 4,
};

function mapsUrl(point: GeoPoint) {
  return `https://www.google.com/maps/dir/?api=1&destination=${point.lat},${point.lng}`;
}

type Leg = { from: [number, number]; to: [number, number]; seconds: number };

function currentLeg(mission: Mission): Leg | null {
  const { pickup: p, dropoff: d } = mission;
  switch (mission.status) {
    case "to_pickup":
      return { from: [p.lat + 0.016, p.lng - 0.011], to: [p.lat, p.lng], seconds: 40 };
    case "arrived":
      return { from: [p.lat, p.lng], to: [p.lat, p.lng], seconds: 1 };
    case "delivering":
      return { from: [p.lat, p.lng], to: [d.lat, d.lng], seconds: 75 };
    default:
      return null;
  }
}

const pinIcon = (kind: "pickup" | "dropoff") =>
  L.divIcon({
    className: "map-pin-wrap",
    html: `<div class="map-pin ${kind}"><span>${kind === "pickup" ? "A" : "B"}</span></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });

const pilotIcon = L.divIcon({
  className: "map-pilot-wrap",
  html: '<div class="map-pilot"><i></i></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

function MissionMap({ mission }: { mission: Mission }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const pilotRef = useRef<L.Marker | null>(null);
  const [tilesFailed, setTilesFailed] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
      dragging: true,
    });
    const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);
    tiles.on("tileerror", () => setTilesFailed(true));
    const bounds = L.latLngBounds([
      [mission.pickup.lat, mission.pickup.lng],
      [mission.dropoff.lat, mission.dropoff.lng],
    ]);
    map.fitBounds(bounds.pad(0.35));
    L.polyline(
      [
        [mission.pickup.lat, mission.pickup.lng],
        [mission.dropoff.lat, mission.dropoff.lng],
      ],
      { color: "#109966", weight: 4, dashArray: "3 9", lineCap: "round" },
    ).addTo(map);
    L.marker([mission.pickup.lat, mission.pickup.lng], { icon: pinIcon("pickup") })
      .addTo(map)
      .bindTooltip(mission.pickup.label, {
        permanent: true,
        direction: "top",
        offset: [0, -14],
        className: "map-tip",
      });
    L.marker([mission.dropoff.lat, mission.dropoff.lng], { icon: pinIcon("dropoff") })
      .addTo(map)
      .bindTooltip(mission.dropoff.label, {
        permanent: true,
        direction: "top",
        offset: [0, -14],
        className: "map-tip",
      });
    const leg = currentLeg(mission);
    const start: [number, number] = leg ? leg.from : [mission.pickup.lat, mission.pickup.lng];
    pilotRef.current = L.marker(start, { icon: pilotIcon, zIndexOffset: 500 }).addTo(map);
    mapRef.current = map;
    requestAnimationFrame(() => map.invalidateSize());
    return () => {
      map.remove();
      mapRef.current = null;
      pilotRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mission.id]);

  useEffect(() => {
    const marker = pilotRef.current;
    const leg = currentLeg(mission);
    if (!marker) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!leg || leg.seconds <= 1) {
      marker.setLatLng(leg ? leg.to : [mission.pickup.lat, mission.pickup.lng]);
      return;
    }
    const startedAt = mission.statusChangedAt ?? Date.now();
    const tick = () => {
      const t = reduced ? 1 : Math.min(1, (Date.now() - startedAt) / (leg.seconds * 1000));
      marker.setLatLng([
        leg.from[0] + (leg.to[0] - leg.from[0]) * t,
        leg.from[1] + (leg.to[1] - leg.from[1]) * t,
      ]);
    };
    tick();
    if (reduced) return;
    const id = window.setInterval(tick, 120);
    return () => window.clearInterval(id);
  }, [mission, mission.status, mission.statusChangedAt]);

  return (
    <div className="mission-map-wrap">
      <div ref={containerRef} className="mission-map" aria-label="Carte de la mission" />
      {tilesFailed && (
        <img className="map-fallback" src={mapReference} alt="Aperçu de la zone de mission" />
      )}
    </div>
  );
}

export function Mission() {
  const navigate = useNavigate();
  const { state, dispatch } = useDemoApp();
  const mission = state.mission;
  const [resiliateOpen, setResiliateOpen] = useState(false);

  if (!mission) return <Navigate to="/home" replace />;

  const finished = mission.status === "completed";
  const active = !["completed", "cancelled", "declined"].includes(mission.status);
  const statusLabel = missionStatusLabel[mission.status];
  const enterprise = isEnterpriseMission(mission);
  const deadline = enterprise
    ? new Date(mission.deliverBefore).toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;
  const late = enterprise ? Date.now() > mission.deliverBefore : false;
  const etaMinutes =
    enterprise && mission.status === "delivering"
      ? Math.max(1, Math.round(mission.distanceKm * 4))
      : null;

  return (
    <div className="pilot-page mission-page page-enter">
      <PageHeader
        title={mission.clientName}
        subtitle={
          enterprise
            ? `Livraison entreprise · ${mission.trackingRef}${deadline ? ` · avant ${deadline}` : ""}`
            : `${mission.service} · ${mission.id}`
        }
      />

      {finished ? (
        <div className="mission-done glass-card">
          <DeliveryAnimation />
          <h2>{enterprise ? "Livraison confirmée" : "Mission terminée"}</h2>
          <p>
            {mission.clientName} · {mission.dropoff.label}
            {enterprise ? ` · destinataire ${mission.recipientName}` : ""}
          </p>
          {enterprise && mission.trackingEvents.length > 0 && (
            <div className="mission-done-track">
              {mission.trackingEvents.slice(-3).map((event, index) => (
                <span key={`${event.at}-${index}`}>
                  {event.label} ·{" "}
                  {new Date(event.at).toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              ))}
            </div>
          )}
          <strong className="mission-done-amount">
            {formatMoney(mission.amount).replace(" FCFA", " F")} gagnés
          </strong>
          <p className="mission-done-note">
            Le gain a été crédité sur votre portefeuille de démonstration.
          </p>
          <button
            className="primary-button"
            onClick={() => {
              dispatch({ type: "clearMission" });
              navigate("/home");
            }}
          >
            Retour à l’accueil
          </button>
        </div>
      ) : (
        <>
          <div className="mission-statusbar">
            <span className="mission-visual">
              <ServiceVisual service={mission.service} size={46} />
            </span>
            <span className={`status-pill mission ${mission.status}`}>{statusLabel}</span>
            <strong>{formatMoney(mission.amount).replace(" FCFA", " F")}</strong>
          </div>

          <MissionMap mission={mission} />

          <section className="mission-card glass-card">
            <div className="mission-route">
              <div>
                <i className="dot pickup" />
                <div>
                  <small>{enterprise ? "POINT DE DÉPÔT" : "PRISE EN CHARGE"}</small>
                  <strong>{mission.pickup.label}</strong>
                </div>
              </div>
              <div>
                <i className="dot dropoff" />
                <div>
                  <small>{enterprise ? "DESTINATAIRE" : "DESTINATION"}</small>
                  <strong>
                    {enterprise
                      ? `${mission.recipientName} — ${mission.dropoff.label}`
                      : mission.dropoff.label}
                  </strong>
                </div>
              </div>
            </div>
            <div className="mission-meta">
              <span>
                <Route size={15} /> {mission.distanceKm.toFixed(1)} km
              </span>
              <span>
                <UserRound size={15} /> {enterprise ? mission.recipientName : mission.clientPhone}
              </span>
              {enterprise && (
                <span className={`enterprise-deadline ${late ? "late" : ""}`}>
                  <Clock3 size={15} />{" "}
                  {late ? "EN RETARD — deadline dépassée" : `À livrer avant ${deadline}`}
                </span>
              )}
              {etaMinutes !== null && (
                <span className="enterprise-eta">
                  <Navigation size={14} /> ETA ~{etaMinutes} min
                </span>
              )}
            </div>
            {enterprise && (
              <div className="mission-package">
                <Package size={14} /> {mission.packageLabel}
              </div>
            )}
            {enterprise &&
              (mission.status === "to_pickup" || mission.status === "arrived") &&
              mission.pickupCode && (
                <div className="pin-code">
                  <small>CODE DÉPÔT</small>
                  <strong>{mission.pickupCode}</strong>
                  <p>Présentez ce code à l'entreprise pour récupérer le colis.</p>
                </div>
              )}
            {((enterprise && mission.status === "delivering") ||
              (!enterprise && mission.status === "arrived")) &&
              mission.deliveryCode && (
                <div className="pin-code">
                  <small>CODE DE LIVRAISON</small>
                  <strong>{mission.deliveryCode}</strong>
                  <p>Communiquez ce code au client pour valider la remise.</p>
                </div>
              )}
          </section>

          {enterprise && active && (
            <div className="mission-links">
              {(mission.status === "to_pickup" || mission.status === "arrived") && (
                <a
                  className="mission-link"
                  href={mapsUrl(mission.pickup)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Navigation size={15} /> Itinéraire → dépôt
                </a>
              )}
              {mission.status === "delivering" && (
                <a
                  className="mission-link"
                  href={mapsUrl(mission.dropoff)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Navigation size={15} /> Itinéraire → destinataire
                </a>
              )}
            </div>
          )}

          {enterprise && (
            <section className="tracking-card glass-card">
              <div className="tracking-head">
                <span className="eyebrow">TRAÇABILITÉ</span>
                <strong>{mission.trackingRef}</strong>
              </div>
              <div className="tracking-steps">
                {TRACK_STEPS.map((label, index) => {
                  const current = index === STEP_INDEX[mission.status];
                  const done = index < (STEP_INDEX[mission.status] ?? 0);
                  return (
                    <div
                      key={label}
                      className={`track-step ${done ? "done" : ""} ${current ? "current" : ""}`}
                    >
                      <i>{done ? <Check size={10} /> : index + 1}</i>
                      <span>{label}</span>
                    </div>
                  );
                })}
              </div>
              <ul className="tracking-list">
                {mission.trackingEvents.map((event, index) => (
                  <li key={`${event.at}-${index}`}>
                    <i className="dot" />
                    <div>
                      <strong>{event.label}</strong>
                      <small>
                        {new Date(event.at).toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </small>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {active && (
            <div className="mission-actions">
              {mission.status === "to_pickup" && (
                <button
                  className="primary-button"
                  onClick={() => dispatch({ type: "advanceMission", payload: "arrived" })}
                >
                  <MapPin size={17} /> Je suis arrivé
                </button>
              )}
              {mission.status === "arrived" && (
                <button
                  className="primary-button"
                  onClick={() => dispatch({ type: "advanceMission", payload: "delivering" })}
                >
                  <PackageCheck size={17} />{" "}
                  {enterprise ? "Colis récupéré au dépôt" : "Course récupérée"}
                </button>
              )}
              {mission.status === "delivering" && (
                <button
                  className="primary-button"
                  onClick={() => dispatch({ type: "completeMission" })}
                >
                  <Check size={17} />{" "}
                  {enterprise ? "Livré — terminer la livraison" : "Livré — terminer la course"}
                </button>
              )}
              <button
                className="secondary-button mission-cancel"
                onClick={() => {
                  if (enterprise) {
                    setResiliateOpen(true);
                    return;
                  }
                  dispatch({ type: "cancelMission" });
                  navigate("/home");
                }}
              >
                <X size={16} /> {enterprise ? "Résilier la livraison" : "Annuler la mission"}
              </button>
            </div>
          )}

          {resiliateOpen && isEnterpriseMission(mission) && (
            <div className="modal-backdrop" onMouseDown={() => setResiliateOpen(false)}>
              <div className="confirm-dialog" onMouseDown={(event) => event.stopPropagation()}>
                <span>
                  <X size={22} />
                </span>
                <h2>Résilier la livraison ?</h2>
                <p>
                  La résiliation de {mission.trackingRef} sera signalée à {mission.clientName}. Les
                  livraisons annulées de façon répétée affectent votre note pilote.
                </p>
                <div>
                  <button className="secondary-button" onClick={() => setResiliateOpen(false)}>
                    Annuler
                  </button>
                  <button
                    className="danger-button"
                    onClick={() => {
                      setResiliateOpen(false);
                      sessionStorage.setItem(
                        "naka-ent-notice",
                        `Livraison ${mission.trackingRef} résiliée — retard signalé à ${mission.clientName}`,
                      );
                      dispatch({ type: "cancelMission" });
                      navigate("/home");
                    }}
                  >
                    Résilier
                  </button>
                </div>
              </div>
            </div>
          )}

          <MissionChat mission={mission} />
        </>
      )}
    </div>
  );
}
