import { useState } from "react";
import { Bell, Fingerprint, Languages, LockKeyhole, Moon, RotateCcw, Trash2 } from "lucide-react";
import { useNavigate } from "react-router";
import { useDemoApp } from "@/app/store";
import { DemoNotice, PageHeader } from "@/components/ui";

export function SettingsPage() {
  const { state, dispatch } = useDemoApp();
  const navigate = useNavigate();
  const [resetOpen, setResetOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  function reset() {
    dispatch({ type: "reset" });
    navigate("/home");
    setResetOpen(false);
  }

  return (
    <div>
      <PageHeader title="Paramètres" />
      <div className="page-pad settings-page">
        <span className="eyebrow">PRÉFÉRENCES</span>
        <div className="settings-group">
          <ToggleRow
            icon={Bell}
            label="Notifications Push"
            detail="Recevoir les offres livraison"
            checked={state.notifications}
            onChange={() => dispatch({ type: "toggleNotifications" })}
          />
          <ToggleRow
            icon={Moon}
            label="Mode sombre"
            detail="Thème de l’application"
            checked={state.darkMode}
            onChange={() => dispatch({ type: "toggleDarkMode" })}
          />
        </div>
        <span className="eyebrow">SÉCURITÉ</span>
        <div className="settings-group">
          <SettingSoon icon={LockKeyhole} label="Changer de code PIN" />
          <SettingSoon icon={Fingerprint} label="Biométrie" />
        </div>
        <span className="eyebrow">COMPTE</span>
        <div className="settings-group">
          <div className="setting-row">
            <Languages size={19} />
            <div>
              <strong>Langue</strong>
              <small>Français</small>
            </div>
            <span>FR</span>
          </div>
          <button className="setting-row danger" onClick={() => setDeleteOpen(true)}>
            <Trash2 size={19} />
            <div>
              <strong>Supprimer le compte</strong>
              <small>Indisponible dans cette version</small>
            </div>
          </button>
        </div>
        <button className="reset-demo" onClick={() => setResetOpen(true)}>
          <RotateCcw size={17} /> Réinitialiser la démonstration
        </button>
        <DemoNotice />
      </div>

      {resetOpen && (
        <div className="modal-backdrop" onMouseDown={() => setResetOpen(false)}>
          <div className="confirm-dialog" onMouseDown={(event) => event.stopPropagation()}>
            <span>
              <RotateCcw size={22} />
            </span>
            <h2>Réinitialiser la démonstration ?</h2>
            <p>Toutes les données locales de cette démonstration seront effacées.</p>
            <div>
              <button className="secondary-button" onClick={() => setResetOpen(false)}>
                Annuler
              </button>
              <button className="danger-button" onClick={reset}>
                Réinitialiser
              </button>
            </div>
          </div>
        </div>
      )}
      {deleteOpen && (
        <div className="modal-backdrop" onMouseDown={() => setDeleteOpen(false)}>
          <div className="confirm-dialog" onMouseDown={(event) => event.stopPropagation()}>
            <span>
              <Trash2 size={22} />
            </span>
            <h2>Suppression de compte</h2>
            <p>
              La suppression d’un compte distant sera disponible dans une prochaine version
              connectée. Aucune donnée n’est envoyée à un serveur pour le moment.
            </p>
            <div>
              <button className="primary-button full" onClick={() => setDeleteOpen(false)}>
                Compris
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ToggleRow({
  icon: Icon,
  label,
  detail,
  checked,
  onChange,
}: {
  icon: typeof Bell;
  label: string;
  detail: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button className="setting-row" onClick={onChange}>
      <Icon size={19} />
      <div>
        <strong>{label}</strong>
        <small>{detail}</small>
      </div>
      <span className={`switch ${checked ? "on" : ""}`}>
        <i />
      </span>
    </button>
  );
}

function SettingSoon({ icon: Icon, label }: { icon: typeof Bell; label: string }) {
  return (
    <div className="setting-row">
      <Icon size={19} />
      <div>
        <strong>{label}</strong>
        <small>Bientôt disponible</small>
      </div>
      <span className="soon">Bientôt</span>
    </div>
  );
}
