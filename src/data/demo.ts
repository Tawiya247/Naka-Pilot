import type {
  AppState,
  DocumentStatus,
  GeoPoint,
  Mission,
  MissionStatus,
  VerificationState,
} from "@/models/types";

export const initialState: AppState = {
  onboardingDone: false,
  profile: {
    name: "Kossi Ameto",
    phone: "+228 90 12 34 56",
    joinedAt: "Janvier 2026",
    rating: 4.9,
    reviews: 38,
  },
  verification: "pending",
  online: false,
  documents: [
    { id: "identity", name: "Pièce d’identité", required: true, status: "pending" },
    { id: "licence", name: "Permis de conduire", required: false, status: "verified" },
    { id: "address-proof", name: "Preuve de résidence", required: true, status: "added" },
    { id: "residence", name: "Certificat de résidence", required: true, status: "missing" },
    { id: "criminal", name: "Casier judiciaire", required: true, status: "missing" },
    { id: "portrait", name: "Photo de profil", required: true, status: "verified" },
  ],
  walletBalance: 24750,
  transactions: [
    {
      id: "tx-1",
      label: "Course NK-2481",
      amount: 2800,
      date: "Aujourd’hui, 14:32",
      kind: "credit",
    },
    {
      id: "tx-2",
      label: "Retrait simulé",
      amount: 10000,
      date: "12 nov., 09:10",
      kind: "debit",
    },
    {
      id: "tx-3",
      label: "Course NK-2476",
      amount: 1750,
      date: "11 nov., 18:05",
      kind: "credit",
    },
  ],
  rides: [
    {
      id: "NK-2481",
      date: "Aujourd’hui, 14:32",
      service: "Livraison express",
      amount: 2800,
      status: "completed",
    },
    {
      id: "NK-2476",
      date: "11 nov., 18:05",
      service: "Documents",
      amount: 1750,
      status: "completed",
    },
    {
      id: "NK-2468",
      date: "10 nov., 11:24",
      service: "Livraison",
      amount: 0,
      status: "cancelled",
    },
    {
      id: "NK-2455",
      date: "9 nov., 19:41",
      service: "Repas",
      amount: 1600,
      status: "completed",
    },
    {
      id: "NK-2449",
      date: "8 nov., 07:55",
      service: "Transport",
      amount: 5200,
      status: "completed",
    },
  ],
  mission: null,
  missionOffer: null,
  notifications: true,
  darkMode: false,
};

const lome = (label: string, lat: number, lng: number): GeoPoint => ({ label, lat, lng });

export const missionPool: Omit<Mission, "status" | "messages" | "createdAt">[] = [
  {
    id: "MSN-1042",
    clientName: "Affo Mensah",
    clientPhone: "+228 91 45 67 89",
    service: "Course",
    pickup: lome("Rue de la Paix, Lomé", 6.1722, 1.2341),
    dropoff: lome("Cocotiers, Lomé", 6.1508, 1.2134),
    distanceKm: 4.2,
    amount: 2400,
  },
  {
    id: "MSN-1043",
    clientName: "Kossi Dossou",
    clientPhone: "+228 92 33 18 76",
    service: "Livraison express",
    pickup: lome("Marché d’Akodessewa", 6.1667, 1.2289),
    dropoff: lome("Lomé Centre, immeuble Atlas", 6.1319, 1.2087),
    distanceKm: 6.8,
    amount: 3600,
  },
  {
    id: "MSN-1044",
    clientName: "Esi Lawson",
    clientPhone: "+228 93 70 42 15",
    service: "Colis",
    pickup: lome("Bè-Kpota, Lomé", 6.1845, 1.2412),
    dropoff: lome("Adidogome, Lomé", 6.1422, 1.1988),
    distanceKm: 8.1,
    amount: 4200,
  },
  {
    id: "MSN-1045",
    clientName: "Rodrigue Agbeko",
    clientPhone: "+228 90 55 21 34",
    service: "Repas",
    pickup: lome("Maquis Le Plateau, Lomé", 6.1689, 1.231),
    dropoff: lome("Bè, Lomé", 6.1778, 1.2165),
    distanceKm: 3.4,
    amount: 1800,
  },
  {
    id: "MSN-1046",
    clientName: "Gifty Mensah",
    clientPhone: "+228 91 22 64 08",
    service: "Transport",
    pickup: lome("Hôtel 2 Février, Lomé", 6.1642, 1.2138),
    dropoff: lome("Aéroport de Lomé-Tokoin", 6.1734, 1.2544),
    distanceKm: 9.2,
    amount: 5500,
  },
  {
    id: "MSN-1047",
    clientName: "Ahavi Kossi",
    clientPhone: "+228 92 08 77 41",
    service: "Course longue",
    pickup: lome("Adidogome, Lomé", 6.1897, 1.1975),
    dropoff: lome("Lomé Centre, immeuble Atlas", 6.1319, 1.2087),
    distanceKm: 11.4,
    amount: 6800,
  },
];

export const missionStatusLabel: Record<MissionStatus, string> = {
  incoming: "Nouvelle demande",
  to_pickup: "Vers le client",
  arrived: "Sur place",
  delivering: "En livraison",
  completed: "Terminée",
  cancelled: "Annulée",
  declined: "Refusée",
};

export const clientBotReplies: Record<MissionStatus, string[]> = {
  incoming: ["Bonjour, êtes-vous disponible ?"],
  to_pickup: [
    "Je vous attends à l’adresse indiquée.",
    "Prenez votre temps, je ne suis pas pressé.",
  ],
  arrived: ["Parfait, je vous apporte le colis.", "Super, le code PIN vous a été communiqué."],
  delivering: ["Tout se passe bien ?", "Je suis chez moi, vous pouvez venir."],
  completed: ["Merci beaucoup pour la course !", "À bientôt sur NAKA."],
  cancelled: ["Pas de problème, merci."],
  declined: ["D’accord, merci quand même."],
};

export const quickReplies: Record<MissionStatus, string[]> = {
  incoming: [],
  to_pickup: ["Je suis en route", "J’arrive dans 5 min"],
  arrived: ["Je suis arrivé", "J’attends près de l’entrée", "Code reçu"],
  delivering: ["Je suis au point de dépôt", "Livré, merci"],
  completed: [],
  cancelled: [],
  declined: [],
};

export const pilotFallbackReplies = [
  "Bien reçu, merci !",
  "D’accord, je vous tiens informé.",
  "Parfait, à tout à l’heure.",
];

export function serviceIcon(service: string): "bike" | "package" | "food" {
  const value = service.toLowerCase();
  if (value.includes("repas") || value.includes("nourriture") || value.includes("food"))
    return "food";
  if (value.includes("colis") || value.includes("document") || value.includes("express"))
    return "package";
  return "bike";
}

export const verificationCopy: Record<
  VerificationState,
  { label: string; title: string; text: string }
> = {
  incomplete: {
    label: "Dossier incomplet",
    title: "Des documents sont requis",
    text: "Complétez votre dossier pour pouvoir passer en ligne.",
  },
  pending: {
    label: "En cours d’examen",
    title: "Votre dossier est à l’étude",
    text: "Vous serez averti dès que la vérification simulée sera terminée.",
  },
  verified: {
    label: "Profil vérifié",
    title: "Votre profil est prêt",
    text: "Vous pouvez maintenant passer en ligne.",
  },
};

export const documentLabels: Record<DocumentStatus, string> = {
  missing: "À fournir",
  added: "Ajouté",
  pending: "À vérifier",
  verified: "Validé",
  fix: "À corriger",
};

export const verificationBadge: Record<VerificationState, string> = {
  incomplete: "Dossier incomplet",
  pending: "Profil en attente de validation",
  verified: "Profil vérifié",
};

export function formatMoney(value: number) {
  return `${new Intl.NumberFormat("fr-FR").format(value)} FCFA`;
}
