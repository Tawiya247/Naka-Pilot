import { FormEvent, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  CalendarDays,
  Check,
  CircleDollarSign,
  History,
  ReceiptText,
  RotateCcw,
  Sparkles,
  Upload,
  Wallet,
} from "lucide-react";
import { useDemoApp } from "@/app/store";
import { DemoNotice, EmptyState, SkeletonList } from "@/components/ui";
import { formatMoney } from "@/data/demo";

type WalletAction = "recharge" | "withdraw" | null;

export function Earnings() {
  const { state, dispatch } = useDemoApp();
  const [action, setAction] = useState<WalletAction>(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState("");
  const numericAmount = Number(amount);
  const invalid =
    !Number.isFinite(numericAmount) ||
    numericAmount < 500 ||
    (action === "withdraw" && numericAmount > state.walletBalance);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 340);
    return () => window.clearTimeout(timer);
  }, []);

  const week = state.rides
    .filter((ride) => ride.status === "completed")
    .reduce((sum, ride) => sum + ride.amount, 0);
  const today = state.rides
    .filter((ride) => ride.status === "completed" && ride.date.startsWith("Aujourd’hui"))
    .reduce((sum, ride) => sum + ride.amount, 0);

  function close() {
    setAction(null);
    setAmount("");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!action || invalid) return;
    const withdrawing = action === "withdraw";
    dispatch({
      type: "transaction",
      payload: {
        id: crypto.randomUUID(),
        label: withdrawing ? "Retrait simulé" : "Recharge simulée",
        amount: numericAmount,
        kind: withdrawing ? "debit" : "credit",
        date: "À l’instant",
      },
    });
    setSuccess(withdrawing ? "Retrait simulé avec succès" : "Recharge simulée avec succès");
    close();
    window.setTimeout(() => setSuccess(""), 2400);
  }

  if (loading) {
    return (
      <div className="pilot-page">
        <div className="earnings-skeleton">
          <span className="skeleton" />
          <span className="skeleton" />
          <SkeletonList />
        </div>
      </div>
    );
  }

  return (
    <div className="pilot-page earnings-page page-enter">
      <header className="simple-head">
        <span className="eyebrow">VOTRE ACTIVITÉ</span>
        <h1>Mes gains</h1>
        <p>Suivez vos revenus de démonstration en un coup d’œil.</p>
      </header>

      <section className="wallet-hero">
        <div className="wallet-top">
          <span>
            <Wallet size={18} /> Solde disponible
          </span>
          <Sparkles size={18} />
        </div>
        <strong>{formatMoney(state.walletBalance)}</strong>
        <small>Solde local de démonstration</small>
        <div className="wallet-actions">
          <button onClick={() => setAction("withdraw")}>
            <Upload size={17} /> Retirer
          </button>
          <button onClick={() => setAction("recharge")}>
            <CircleDollarSign size={17} /> Recharger
          </button>
        </div>
      </section>

      <div className="earning-stats">
        <article>
          <span>
            <CalendarDays size={18} />
          </span>
          <div>
            <small>Aujourd’hui</small>
            <strong>{formatMoney(today).replace(" FCFA", " F")}</strong>
          </div>
        </article>
        <article>
          <span>
            <ReceiptText size={18} />
          </span>
          <div>
            <small>Cette semaine</small>
            <strong>{formatMoney(week).replace(" FCFA", " F")}</strong>
          </div>
        </article>
      </div>

      <div className="section-heading">
        <div>
          <span className="eyebrow">PORTEFEUILLE</span>
          <h2>Activités récentes</h2>
        </div>
      </div>
      {state.transactions.length === 0 ? (
        <EmptyState icon={History} title="Aucune transaction" text="Vos gains s’afficheront ici." />
      ) : (
        <div className="transaction-list">
          {state.transactions.map((transaction) => (
            <div key={transaction.id}>
              <span className={transaction.kind}>
                <RotateCcw size={18} />
              </span>
              <div>
                <strong>{transaction.label}</strong>
                <small>{transaction.date}</small>
              </div>
              <b className={transaction.kind}>
                {transaction.kind === "credit" ? "+" : "−"}{" "}
                {formatMoney(transaction.amount).replace(" FCFA", " F")}
              </b>
            </div>
          ))}
        </div>
      )}
      <DemoNotice>Aucun paiement ni retrait réel n’est effectué.</DemoNotice>

      {action === "withdraw" && (
        <div className="modal-backdrop" onMouseDown={close}>
          <form
            className="bottom-sheet glass-sheet"
            onSubmit={submit}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="sheet-handle" />
            <span className="eyebrow">SIMULATION LOCALE</span>
            <h2>Demander un retrait</h2>
            <p>Solde disponible : {formatMoney(state.walletBalance)}</p>
            <label className="amount-field">
              <span>Montant</span>
              <div>
                <input
                  autoFocus
                  inputMode="numeric"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))}
                  placeholder="0"
                />
                <b>FCFA</b>
              </div>
            </label>
            {amount && invalid && (
              <small className="field-error">
                {numericAmount < 500
                  ? "Le montant minimum est de 500 FCFA."
                  : "Le montant dépasse votre solde disponible."}
              </small>
            )}
            <div className="sheet-actions">
              <button type="button" className="secondary-button" onClick={close}>
                Annuler
              </button>
              <button className="primary-button" disabled={invalid}>
                Valider
              </button>
            </div>
          </form>
        </div>
      )}
      {action === "recharge" && (
        <div className="modal-backdrop" onMouseDown={close}>
          <form
            className="bottom-sheet glass-sheet"
            onSubmit={submit}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="sheet-handle" />
            <span className="eyebrow">SIMULATION LOCALE</span>
            <h2>Recharger mon compte</h2>
            <p>
              Entrez le montant que vous souhaitez recharger sur votre compte {state.profile.name}.
            </p>
            <label className="amount-field">
              <span>Montant</span>
              <div>
                <input
                  autoFocus
                  inputMode="numeric"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))}
                  placeholder="0"
                />
                <b>FCFA</b>
              </div>
            </label>
            {amount && invalid && (
              <small className="field-error">Le montant minimum est de 500 FCFA.</small>
            )}
            <div className="sheet-actions">
              <button type="button" className="secondary-button" onClick={close}>
                Annuler
              </button>
              <button className="primary-button" disabled={invalid}>
                Continuer
              </button>
            </div>
          </form>
        </div>
      )}
      {success &&
        createPortal(
          <div className="toast">
            <Check size={17} /> {success}
          </div>,
          document.querySelector(".mobile-frame") as HTMLElement,
        )}
    </div>
  );
}
