import { useEffect, useState } from "react";
import { ShieldCheck, SlidersHorizontal, Upload } from "lucide-react";
import { useDemoApp } from "@/app/store";
import { DemoNotice, PageHeader, SkeletonList } from "@/components/ui";
import { documentLabels } from "@/data/demo";
import type { VerificationState } from "@/models/types";
import { documentIcons } from "@/features/document-icons";

export function Verification() {
  const { state, dispatch } = useDemoApp();
  const [loading, setLoading] = useState(true);
  const complete = state.documents.filter((document) => document.status !== "missing").length;
  const percent = Math.round((complete / state.documents.length) * 100);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 320);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div>
      <PageHeader title="Centre de vérification" subtitle="Dossier de démonstration" />
      <div className="page-pad verification-page">
        <section className="verification-progress">
          <div>
            <span className="eyebrow">PROGRESSION DU DOSSIER</span>
            <strong>{percent}%</strong>
          </div>
          <div className="progress-track">
            <i style={{ width: `${percent}%` }} />
          </div>
          <p>
            {complete} document{complete > 1 ? "s" : ""} ajouté{complete > 1 ? "s" : ""} sur{" "}
            {state.documents.length}
          </p>
        </section>
        <div className="demo-scenario">
          <SlidersHorizontal size={18} />
          <label>
            <span>Scénario de présentation</span>
            <select
              value={state.verification}
              onChange={(event) =>
                dispatch({
                  type: "setVerification",
                  payload: event.target.value as VerificationState,
                })
              }
            >
              <option value="incomplete">Profil incomplet</option>
              <option value="pending">Vérification en cours</option>
              <option value="verified">Profil vérifié</option>
            </select>
          </label>
        </div>
        <div className="verification-info">
          <ShieldCheck size={19} />
          <p>
            Complétez les éléments requis pour simuler l’accès aux missions. Aucun fichier n’est
            transmis.
          </p>
        </div>
        <div className="profile-section-title">
          <span className="eyebrow">DOCUMENTS REQUIS</span>
          <small>{state.documents.filter((document) => document.required).length} requis</small>
        </div>
        {loading ? (
          <SkeletonList rows={6} />
        ) : (
          <div className="verification-list">
            {state.documents.map((document, index) => {
              const Icon = documentIcons[index];
              return (
                <article key={document.id}>
                  <span className="document-icon">
                    <Icon size={19} />
                  </span>
                  <div>
                    <strong>{document.name}</strong>
                    <small>{document.required ? "Obligatoire" : "Optionnel"}</small>
                  </div>
                  {document.status === "missing" ? (
                    <button onClick={() => dispatch({ type: "addDocument", payload: document.id })}>
                      <Upload size={16} /> Ajouter
                    </button>
                  ) : (
                    <span className={`doc-status ${document.status}`}>
                      {documentLabels[document.status]}
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        )}
        <DemoNotice>
          Les statuts et ajouts sont des simulations locales, sans contrôle administratif.
        </DemoNotice>
      </div>
    </div>
  );
}
