export type VerificationState = "incomplete" | "pending" | "verified";
export type DocumentStatus = "missing" | "added" | "pending" | "verified" | "fix";

export type PilotDocument = {
  id: string;
  name: string;
  required: boolean;
  status: DocumentStatus;
};

export type PilotProfile = {
  name: string;
  phone: string;
  joinedAt: string;
  rating: number;
  reviews: number;
};

export type Ride = {
  id: string;
  date: string;
  service: string;
  amount: number;
  status: "completed" | "cancelled";
};

export type Transaction = {
  id: string;
  label: string;
  amount: number;
  date: string;
  kind: "credit" | "debit";
};

export type MissionStatus =
  | "incoming"
  | "to_pickup"
  | "arrived"
  | "delivering"
  | "completed"
  | "cancelled"
  | "declined";

export type GeoPoint = {
  label: string;
  lat: number;
  lng: number;
};

export type ChatMessage = {
  id: string;
  from: "pilot" | "client";
  text: string;
  at: number;
};

export type Mission = {
  id: string;
  clientName: string;
  clientPhone: string;
  pickup: GeoPoint;
  dropoff: GeoPoint;
  distanceKm: number;
  amount: number;
  service: string;
  status: MissionStatus;
  deliveryCode?: string;
  messages: ChatMessage[];
  createdAt: number;
  statusChangedAt?: number;
};

export type AppState = {
  onboardingDone: boolean;
  profile: PilotProfile;
  verification: VerificationState;
  online: boolean;
  documents: PilotDocument[];
  walletBalance: number;
  transactions: Transaction[];
  rides: Ride[];
  mission: Mission | null;
  missionOffer: Mission | null;
  notifications: boolean;
  darkMode: boolean;
};
