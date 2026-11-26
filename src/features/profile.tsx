import { FormEvent, useEffect, useState } from "react";
import {
  BadgeCheck,
  Building2,
  Camera,
  ChevronDown,
  CircleHelp,
  Clock3,
  Info,
  Leaf,
  LogOut,
  Pencil,
  Settings,
  Star,
} from "lucide-react";
import { useNavigate } from "react-router";
import { useDemoApp } from "@/app/store";
import { DemoNotice, MenuRow, PageHeader } from "@/components/ui";
import { documentLabels, verificationBadge } from "@/data/demo";
import { documentIcons } from "@/features/document-icons";

export function Profile() {
  const { state } = useDemoApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const summaryDocs = state.documents.filter((document) =>
    ["identity", "licence", "criminal"].includes(document.id),
  );

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 320);
    return () => window.clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="profile-skeleton" aria-label="Chargement du profil">
        <div>
          <span className="skeleton" />
          <span className="skeleton" />
          <span className="skeleton" />
        </div>
        <section>
          <span className="skeleton" />
          <span className="skeleton" />
          <span className="skeleton" />
          <span className="skeleton" />
        </section>
      </div>
    );
  }

  return (
    <div className="profile-page page-enter">
      <section className="profile-hero">
        <div className="profile-avatar">
          {state.profile.name
            .split(" ")
            .map((part) => part[0])
            .join("")}
          <span>
            <Camera size={14} />
          </span>
        </div>
        <h1>{state.profile.name}</h1>
        <div className="rating">
          <Star size={15} fill="currentColor" /> {state.profile.rating}{" "}
          <span>({state.profile.reviews} avis)</span>
        </div>
        <span className={`profile-status ${state.verification}`}>
          {state.verification === "verified" ? <BadgeCheck size={15} /> : <Clock3 size={15} />}
          {verificationBadge[state.verification]}
        </span>
        <p>Membre depuis {state.profile.joinedAt}</p>
        <button className="edit-profile" onClick={() => navigate("/profile/edit")}>
          <Pencil size={15} /> Modifier le profil
        </button>
      </section>

      <div className="profile-content">
        <span className="eyebrow">VÉHICULE</span>
        <article className="eco-vehicle">
          <span>
            <Leaf size={21} />
          </span>
          <div>
            <strong>Impact environnemental positif</strong>
            <small>Mobilité électrique · indicateur démo</small>
          </div>
          <ChevronDown size={17} />
        </article>

        <div className="profile-section-title">
          <span className="eyebrow">DOCUMENTS & VÉRIFICATION</span>
          <button onClick={() => navigate("/verification")}>Voir tout</button>
        </div>
        <div className="document-summary">
          {summaryDocs.map((document, index) => {
            const Icon = documentIcons[index];
            return (
              <button key={document.id} onClick={() => navigate("/verification")}>
                <Icon size={18} />
                <strong>{document.name}</strong>
                <span className={`doc-status ${document.status}`}>
                  {documentLabels[document.status]}
                </span>
              </button>
            );
          })}
        </div>

        <span className="eyebrow">SYSTÈME</span>
        <div className="menu-card">
          <MenuRow
            icon={Building2}
            label="Programme Entreprise"
            detail={
              state.partnerEnrolled
                ? `Inscrit · ${state.enrolledPartners.length} entreprise(s)`
                : "Livraisons planifiées avec des entreprises"
            }
            onClick={() => navigate("/program")}
          />
          <MenuRow icon={Settings} label="Paramètres" onClick={() => navigate("/settings")} />
          <MenuRow icon={CircleHelp} label="Centre d’aide" onClick={() => navigate("/help")} />
          <MenuRow icon={Info} label="À propos de NAKA" onClick={() => navigate("/about")} />
        </div>
        <button className="logout-button" onClick={() => setLogoutOpen(true)}>
          <LogOut size={18} /> Déconnexion
        </button>
        <p className="app-version">NAKA Pilot · Version 1.0.0</p>
      </div>

      {logoutOpen && (
        <div className="modal-backdrop" onMouseDown={() => setLogoutOpen(false)}>
          <div className="confirm-dialog" onMouseDown={(event) => event.stopPropagation()}>
            <span>
              <LogOut size={22} />
            </span>
            <h2>Se déconnecter ?</h2>
            <p>
              Vous reviendrez à l’écran de démarrage. Vos données de démonstration resteront sur cet
              appareil.
            </p>
            <div>
              <button className="secondary-button" onClick={() => setLogoutOpen(false)}>
                Annuler
              </button>
              <button className="danger-button" onClick={() => navigate("/")}>
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function EditProfile() {
  const { state, dispatch } = useDemoApp();
  const navigate = useNavigate();
  const [name, setName] = useState(state.profile.name);
  const [phone, setPhone] = useState(state.profile.phone);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || phone.replace(/\D/g, "").length < 8) return;
    dispatch({
      type: "setProfile",
      payload: { ...state.profile, name: name.trim(), phone: phone.trim() },
    });
    navigate("/profile");
  }

  return (
    <div>
      <PageHeader title="Modifier le profil" subtitle="Informations locales" />
      <form className="page-pad form-stack" onSubmit={submit}>
        <div className="edit-avatar">
          {state.profile.name
            .split(" ")
            .map((part) => part[0])
            .join("")}
          <span>
            <Camera size={15} />
          </span>
        </div>
        <label className="form-field">
          <span>Nom complet</span>
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="form-field">
          <span>Téléphone de démonstration</span>
          <input inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
        </label>
        <button className="primary-button full">Enregistrer les modifications</button>
        <DemoNotice>Ces informations ne quittent jamais ce navigateur.</DemoNotice>
      </form>
    </div>
  );
}
