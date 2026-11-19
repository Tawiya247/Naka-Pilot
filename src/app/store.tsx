import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import { clientBotReplies, initialState, pilotFallbackReplies } from "@/data/demo";
import type {
  AppState,
  ChatMessage,
  Mission,
  MissionStatus,
  PilotProfile,
  Ride,
  Transaction,
  VerificationState,
} from "@/models/types";

type Action =
  | { type: "completeOnboarding" }
  | { type: "setOnline"; payload: boolean }
  | { type: "setVerification"; payload: VerificationState }
  | { type: "addDocument"; payload: string }
  | { type: "setProfile"; payload: PilotProfile }
  | { type: "transaction"; payload: Transaction }
  | { type: "addMissionOffer"; payload: Mission }
  | { type: "acceptMissionOffer"; payload: string }
  | { type: "declineMissionOffer"; payload: string }
  | { type: "advanceMission"; payload: MissionStatus }
  | { type: "sendChatMessage"; payload: string }
  | { type: "receiveChatMessage"; payload: ChatMessage }
  | { type: "completeMission" }
  | { type: "cancelMission" }
  | { type: "clearMission" }
  | { type: "toggleNotifications" }
  | { type: "toggleDarkMode" }
  | { type: "reset" };

type Store = { state: AppState; dispatch: React.Dispatch<Action> };
const StoreContext = createContext<Store | null>(null);
const STORAGE_KEY = "naka-pilot-demo-v2";

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const saved = JSON.parse(raw) as Partial<AppState>;
    return {
      ...initialState,
      ...saved,
      profile: { ...initialState.profile, ...saved.profile },
      documents: saved.documents ?? initialState.documents,
      rides: saved.rides ?? initialState.rides,
      transactions: saved.transactions ?? initialState.transactions,
      mission: saved.mission ?? null,
      missionOffers: Array.isArray((saved as { missionOffers?: unknown }).missionOffers)
        ? (((saved as { missionOffers?: (Mission | null)[] }).missionOffers ?? []).filter(
            (offer): offer is Mission => offer != null,
          ) as Mission[])
        : (saved as { missionOffer?: Mission | null }).missionOffer
          ? [(saved as { missionOffer: Mission }).missionOffer]
          : [],
    };
  } catch {
    return initialState;
  }
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "completeOnboarding":
      return { ...state, onboardingDone: true };
    case "setOnline":
      return {
        ...state,
        online: state.verification === "verified" ? action.payload : false,
      };
    case "setVerification":
      return { ...state, verification: action.payload, online: false };
    case "addDocument":
      return {
        ...state,
        documents: state.documents.map((document) =>
          document.id === action.payload ? { ...document, status: "added" } : document,
        ),
      };
    case "setProfile":
      return { ...state, profile: action.payload };
    case "transaction":
      return {
        ...state,
        walletBalance:
          state.walletBalance +
          (action.payload.kind === "credit" ? action.payload.amount : -action.payload.amount),
        transactions: [action.payload, ...state.transactions],
      };
    case "addMissionOffer":
      return { ...state, missionOffers: [...state.missionOffers, action.payload] };
    case "acceptMissionOffer": {
      const offer = state.missionOffers.find((item) => item.id === action.payload);
      if (!offer) return state;
      return {
        ...state,
        missionOffers: state.missionOffers.filter((item) => item.id !== action.payload),
        mission: { ...offer, status: "to_pickup", statusChangedAt: Date.now() },
      };
    }
    case "declineMissionOffer":
      return {
        ...state,
        missionOffers: state.missionOffers.filter((item) => item.id !== action.payload),
      };
    case "advanceMission": {
      if (!state.mission) return state;
      const status = action.payload;
      const mission = { ...state.mission, status, statusChangedAt: Date.now() };
      if (status === "arrived" && !mission.deliveryCode) {
        mission.deliveryCode = String(Math.floor(1000 + Math.random() * 9000));
      }
      const pool = clientBotReplies[status];
      const text =
        pool[Math.floor(Math.random() * pool.length)] ??
        pilotFallbackReplies[Math.floor(Math.random() * pilotFallbackReplies.length)];
      const message: ChatMessage = {
        id: crypto.randomUUID(),
        from: "client",
        text,
        at: Date.now(),
      };
      return { ...state, mission: { ...mission, messages: [...mission.messages, message] } };
    }
    case "sendChatMessage": {
      if (!state.mission || !action.payload.trim()) return state;
      const message: ChatMessage = {
        id: crypto.randomUUID(),
        from: "pilot",
        text: action.payload.trim(),
        at: Date.now(),
      };
      return {
        ...state,
        mission: { ...state.mission, messages: [...state.mission.messages, message] },
      };
    }
    case "receiveChatMessage":
      if (!state.mission) return state;
      return {
        ...state,
        mission: {
          ...state.mission,
          messages: [...state.mission.messages, action.payload],
        },
      };
    case "completeMission": {
      const mission = state.mission;
      if (!mission) return state;
      const time = new Date().toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const transaction: Transaction = {
        id: crypto.randomUUID(),
        label: `Course ${mission.id} — ${mission.clientName}`,
        amount: mission.amount,
        date: `Aujourd’hui, ${time}`,
        kind: "credit",
      };
      const ride: Ride = {
        id: `NK-${mission.id.slice(4)}`,
        date: `Aujourd’hui, ${time}`,
        service: mission.service,
        amount: mission.amount,
        status: "completed",
      };
      return {
        ...state,
        walletBalance: state.walletBalance + mission.amount,
        transactions: [transaction, ...state.transactions],
        rides: [ride, ...state.rides],
        mission: { ...mission, status: "completed" },
      };
    }
    case "cancelMission": {
      const mission = state.mission;
      if (!mission) return state;
      const time = new Date().toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const ride: Ride = {
        id: `NK-${mission.id.slice(4)}`,
        date: `Aujourd’hui, ${time}`,
        service: mission.service,
        amount: 0,
        status: "cancelled",
      };
      return { ...state, mission: null, rides: [ride, ...state.rides] };
    }
    case "clearMission":
      return { ...state, mission: null };
    case "toggleNotifications":
      return { ...state, notifications: !state.notifications };
    case "toggleDarkMode":
      return { ...state, darkMode: !state.darkMode };
    case "reset":
      return { ...initialState, onboardingDone: true };
  }
}

export function DemoAppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    document.documentElement.dataset.theme = state.darkMode ? "dark" : "light";
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useDemoApp() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useDemoApp must be used inside DemoAppProvider");
  return store;
}
