import type {
  AppState,
  DocumentStatus,
  EnterpriseMission,
  GeoPoint,
  Mission,
  MissionStatus,
  PartnerProgram,
  VerificationState,
} from "@/models/types";
import partnerFood from "@/assets/partners/food.jpg";
import partnerHealth from "@/assets/partners/health.jpg";
import partnerRetail from "@/assets/partners/retail.jpg";
import partnerEcommerce from "@/assets/partners/ecommerce.jpg";
import partnerServices from "@/assets/partners/services.jpg";
import partnerLogistics from "@/assets/partners/logistics.jpg";
import partnerCourier from "@/assets/partners/courier.jpg";

const SECTOR_IMAGES: Record<string, string> = {
  Restauration: partnerFood,
  Santé: partnerHealth,
  Commerce: partnerRetail,
  "E-commerce": partnerEcommerce,
  Services: partnerServices,
  Logistique: partnerLogistics,
};

export function partnerImage(sector: string) {
  return SECTOR_IMAGES[sector] ?? partnerLogistics;
}

export const courierImage = partnerCourier;

const partnerProgramsSeed: PartnerProgram[] = [
  {
    id: "PRT-01",
    name: "Chez Maman Restaurant",
    sector: "Restauration",
    zone: "Cocotiers, Lomé",
    depot: { label: "Dépôt restaurant — Cocotiers, Lomé", lat: 6.1495, lng: 1.2118 },
    subscribedUntil: "31 déc. 2026",
    deliveryWindows: ["Dépôts 11h–14h", "Dinners 19h–22h"],
  },
  {
    id: "PRT-02",
    name: "Pharmacie du Centre",
    sector: "Santé",
    zone: "Lomé Centre",
    depot: { label: "Dépôt pharmacie — Lomé Centre", lat: 6.133, lng: 1.21 },
    subscribedUntil: "30 avr. 2027",
    deliveryWindows: ["Permanence 8h–20h", "Commandes urgentes toutes heures"],
  },
  {
    id: "PRT-03",
    name: "Boutique Ada",
    sector: "Commerce",
    zone: "Bè, Lomé",
    depot: { label: "Dépôt boutique — Bè, Lomé", lat: 6.1788, lng: 1.2152 },
    subscribedUntil: "15 mars 2027",
    deliveryWindows: ["Retraits 10h–18h"],
  },
  {
    id: "PRT-04",
    name: "NovaMarket Express",
    sector: "E-commerce",
    zone: "Adidogome, Lomé",
    depot: { label: "Dépôt logistique — Adidogome, Lomé", lat: 6.1935, lng: 1.1955 },
    subscribedUntil: "28 fév. 2027",
    deliveryWindows: ["Expéditions 9h–12h", "Livraisons J+0 / J+1"],
  },
  {
    id: "PRT-05",
    name: "Pressing Lumière",
    sector: "Services",
    zone: "Bè, Lomé",
    depot: { label: "Dépôt pressing — Bè, Lomé", lat: 6.1765, lng: 1.2189 },
    subscribedUntil: "10 juin 2027",
    deliveryWindows: ["Dépôts 8h–18h lun–sam"],
  },
  {
    id: "PRT-06",
    name: "TransLog Togo",
    sector: "Logistique",
    zone: "Lomé Centre",
    depot: { label: "Dépôt transport — Lomé Centre", lat: 6.1355, lng: 1.2168 },
    subscribedUntil: "5 janv. 2027",
    deliveryWindows: ["Collectes 6h–10h", "Livraisons pro 8h–18h"],
  },
];

export const partnerSlotsOptions = ["Matin", "Après-midi", "Soir"] as const;

export const partnerDaysOptions = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"] as const;

export const partnerDayPresets: { label: string; days: string[] }[] = [
  { label: "Semaine", days: ["Lun", "Mar", "Mer", "Jeu", "Ven"] },
  { label: "Week-end", days: ["Sam", "Dim"] },
];

const DAY_KEYS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

export function dayKeyForDate(date: Date): string {
  return DAY_KEYS[date.getDay()];
}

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
  missionOffers: [],
  partnerPrograms: partnerProgramsSeed,
  enterpriseMissions: [],
  enrolledPartners: [],
  partnerSlots: [],
  partnerDays: [],
  partnerEnrolled: false,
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

export type EnterpriseMissionSeed = Omit<
  EnterpriseMission,
  "status" | "messages" | "createdAt" | "statusChangedAt"
>;

export const enterpriseMissionPool: EnterpriseMissionSeed[] = [
  {
    id: "ENT-2041",
    kind: "enterprise",
    partnerId: "PRT-01",
    clientName: "Chez Maman Restaurant",
    clientPhone: "+228 22 21 45 67",
    service: "Livraison entreprise",
    pickup: { label: "Dépôt restaurant — Cocotiers, Lomé", lat: 6.1495, lng: 1.2118 },
    dropoff: { label: "Rue de la Paix, Lomé", lat: 6.1722, lng: 1.2341 },
    distanceKm: 5.1,
    amount: 3000,
    scheduledAt: 0,
    deliverBefore: 0,
    recipientName: "Affo Mensah",
    trackingRef: "ENT-2041",
    packageLabel: "Commande repas — 2 plats + dessert",
    pickupCode: "",
    trackingEvents: [],
  },
  {
    id: "ENT-2042",
    kind: "enterprise",
    partnerId: "PRT-02",
    clientName: "Pharmacie du Centre",
    clientPhone: "+228 22 21 88 10",
    service: "Livraison entreprise",
    pickup: { label: "Dépôt pharmacie — Lomé Centre", lat: 6.133, lng: 1.21 },
    dropoff: { label: "Cocotiers, Lomé", lat: 6.1508, lng: 1.2134 },
    distanceKm: 3.6,
    amount: 2600,
    scheduledAt: 0,
    deliverBefore: 0,
    recipientName: "Kossi Dossou",
    trackingRef: "ENT-2042",
    packageLabel: "Colis pharma — ordonnance",
    pickupCode: "",
    trackingEvents: [],
  },
  {
    id: "ENT-2043",
    kind: "enterprise",
    partnerId: "PRT-03",
    clientName: "Boutique Ada",
    clientPhone: "+228 90 33 77 12",
    service: "Livraison entreprise",
    pickup: { label: "Dépôt boutique — Bè, Lomé", lat: 6.1788, lng: 1.2152 },
    dropoff: { label: "Adidogome, Lomé", lat: 6.1422, lng: 1.1988 },
    distanceKm: 7.4,
    amount: 3400,
    scheduledAt: 0,
    deliverBefore: 0,
    recipientName: "Esi Lawson",
    trackingRef: "ENT-2043",
    packageLabel: "Sac shopping — 3 articles",
    pickupCode: "",
    trackingEvents: [],
  },
  {
    id: "ENT-2044",
    kind: "enterprise",
    partnerId: "PRT-04",
    clientName: "NovaMarket Express",
    clientPhone: "+228 90 44 12 90",
    service: "Livraison entreprise",
    pickup: { label: "Dépôt logistique — Adidogome, Lomé", lat: 6.1935, lng: 1.1955 },
    dropoff: { label: "Rue de la Paix, Lomé", lat: 6.1722, lng: 1.2341 },
    distanceKm: 9.8,
    amount: 4800,
    scheduledAt: 0,
    deliverBefore: 0,
    recipientName: "Rodrigue Agbeko",
    trackingRef: "ENT-2044",
    packageLabel: "Commande e-commerce — 3 articles",
    pickupCode: "",
    trackingEvents: [],
  },
  {
    id: "ENT-2045",
    kind: "enterprise",
    partnerId: "PRT-05",
    clientName: "Pressing Lumière",
    clientPhone: "+228 91 55 30 21",
    service: "Livraison entreprise",
    pickup: { label: "Dépôt pressing — Bè, Lomé", lat: 6.1765, lng: 1.2189 },
    dropoff: { label: "Cocotiers, Lomé", lat: 6.1508, lng: 1.2134 },
    distanceKm: 4.7,
    amount: 2200,
    scheduledAt: 0,
    deliverBefore: 0,
    recipientName: "Gifty Mensah",
    trackingRef: "ENT-2045",
    packageLabel: "Vêtements pressés — 4 pièces",
    pickupCode: "",
    trackingEvents: [],
  },
  {
    id: "ENT-2046",
    kind: "enterprise",
    partnerId: "PRT-06",
    clientName: "TransLog Togo",
    clientPhone: "+228 22 30 66 45",
    service: "Livraison entreprise",
    pickup: { label: "Dépôt transport — Lomé Centre", lat: 6.1355, lng: 1.2168 },
    dropoff: { label: "Aéroport de Lomé-Tokoin", lat: 6.1734, lng: 1.2544 },
    distanceKm: 8.9,
    amount: 6200,
    scheduledAt: 0,
    deliverBefore: 0,
    recipientName: "Affo Mensah",
    trackingRef: "ENT-2046",
    packageLabel: "Documents professionnels — urgent",
    pickupCode: "",
    trackingEvents: [],
  },
];

export function isEnterpriseMission(mission: Mission): mission is EnterpriseMission {
  return (mission as EnterpriseMission).kind === "enterprise";
}

export function slotForHour(hour: number): string {
  if (hour < 12) return "Matin";
  if (hour < 18) return "Après-midi";
  return "Soir";
}

export const enterpriseBotReplies: Record<MissionStatus, string[]> = {
  incoming: ["Votre livraison entreprise est planifiée."],
  to_pickup: [
    "Le colis est prêt au dépôt, vous pouvez passer le récupérer.",
    "L’entreprise vous attend au point de dépôt.",
  ],
  arrived: ["Parfait, le colis vous est remis. Bonne livraison !"],
  delivering: [
    "Le client final attend la livraison.",
    "Merci de confirmer l’heure d’arrivée estimée.",
  ],
  completed: ["Livraison confirmée, merci pour la réactivité."],
  cancelled: ["La livraison a été signalée en retard."],
  declined: ["La prise en charge a été réassignée."],
};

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
