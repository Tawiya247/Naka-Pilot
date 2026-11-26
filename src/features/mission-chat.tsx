import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MessageCircle, Phone, Send } from "lucide-react";
import { useDemoApp } from "@/app/store";
import {
  clientBotReplies,
  enterpriseBotReplies,
  isEnterpriseMission,
  pilotFallbackReplies,
  quickReplies,
} from "@/data/demo";
import type { ChatMessage, Mission } from "@/models/types";
import { serviceKind } from "@/features/mission-visual";

export function MissionChat({ mission }: { mission: Mission }) {
  const { dispatch } = useDemoApp();
  const [draft, setDraft] = useState("");
  const [callState, setCallState] = useState<"idle" | "calling" | "ended">("idle");
  const [callSeconds, setCallSeconds] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const replies = quickReplies[mission.status];

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [mission.messages.length]);

  useEffect(() => {
    if (callState !== "calling") return;
    const id = window.setInterval(() => setCallSeconds((s) => s + 1), 1000);
    const end = window.setTimeout(() => setCallState("ended"), 30000);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(end);
    };
  }, [callState]);

  function botReply() {
    const pool = isEnterpriseMission(mission)
      ? enterpriseBotReplies[mission.status]
      : clientBotReplies[mission.status];
    const text =
      pool[Math.floor(Math.random() * pool.length)] ??
      pilotFallbackReplies[Math.floor(Math.random() * pilotFallbackReplies.length)];
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      from: "client",
      text,
      at: Date.now(),
    };
    dispatch({ type: "receiveChatMessage", payload: message });
  }

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    dispatch({ type: "sendChatMessage", payload: trimmed });
    setDraft("");
    const delay = 1300 + Math.random() * 1400;
    timers.current.push(window.setTimeout(botReply, delay));
  }

  function hangUp() {
    setCallState("ended");
    window.setTimeout(() => {
      setCallState("idle");
      setCallSeconds(0);
    }, 1800);
  }

  const callModal =
    callState !== "idle" &&
    createPortal(
      <div className="modal-backdrop" onMouseDown={hangUp}>
        <div
          className="call-modal glass-sheet"
          role="dialog"
          aria-label="Appel simulé"
          onMouseDown={(event) => event.stopPropagation()}
        >
          <span className={`call-avatar kind-${serviceKind(mission.service)}`}>
            {mission.clientName
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </span>
          <strong>{mission.clientName}</strong>
          <p>
            {callState === "calling"
              ? "Appel en cours… (simulation)"
              : "Appel terminé — démonstration"}
          </p>
          {callState === "calling" && (
            <span className="call-timer">
              {String(Math.floor(callSeconds / 60)).padStart(2, "0")}:
              {String(callSeconds % 60).padStart(2, "0")}
            </span>
          )}
          {callState === "calling" && (
            <button className="secondary-button" onClick={hangUp}>
              <Phone size={15} /> Raccrocher
            </button>
          )}
        </div>
      </div>,
      document.querySelector(".mobile-frame") as HTMLElement,
    );

  return (
    <section className="chat-card glass-card">
      <div className="chat-head">
        <span className="chat-icon">
          <MessageCircle size={18} />
        </span>
        <div>
          <strong>{isEnterpriseMission(mission) ? "Traçabilité" : "Messages"}</strong>
          <small>
            {isEnterpriseMission(mission)
              ? `Conversation enregistrée — ${mission.recipientName}`
              : `Conversation simulée avec ${mission.clientName}`}
          </small>
        </div>
        <button
          className="icon-button chat-call"
          onClick={() => setCallState("calling")}
          aria-label="Appeler le client (simulation)"
        >
          <Phone size={17} />
        </button>
      </div>
      <div className="chat-list" ref={listRef}>
        {mission.messages.length === 0 && (
          <p className="chat-empty">
            {isEnterpriseMission(mission)
              ? "Le chat de traçabilité est obligatoire pour cette livraison entreprise."
              : "Aucun message pour l’instant. Dites bonjour au client !"}
          </p>
        )}
        {mission.messages.map((message) => (
          <div key={message.id} className={`chat-bubble ${message.from}`}>
            {message.text}
          </div>
        ))}
      </div>
      {replies.length > 0 && (
        <div className="quick-replies">
          {replies.map((reply) => (
            <button key={reply} className="quick-reply" onClick={() => send(reply)}>
              {reply}
            </button>
          ))}
        </div>
      )}
      <form
        className="chat-input"
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Écrire un message…"
          aria-label="Message au client"
        />
        <button type="submit" disabled={!draft.trim()} aria-label="Envoyer">
          <Send size={17} />
        </button>
      </form>
      {callModal}
    </section>
  );
}
