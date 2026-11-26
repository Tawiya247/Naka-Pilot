export type ServiceKind = "transport" | "package" | "food" | "course" | "route" | "enterprise";

export function serviceKind(service: string): ServiceKind {
  const value = service.toLowerCase();
  if (value.includes("entreprise")) return "enterprise";
  if (value.includes("repas") || value.includes("nourriture") || value.includes("food"))
    return "food";
  if (value.includes("colis") || value.includes("document") || value.includes("express"))
    return "package";
  if (value.includes("transport") || value.includes("navette") || value.includes("personne"))
    return "transport";
  if (value.includes("longue") || value.includes("long")) return "route";
  return "course";
}

const MINT = "#7CC4A6";
const GREEN = "#20C887";
const GREEN_DARK = "#109966";
const FOREST = "#0A2E24";
const GOLD = "#E8B64C";
const WHITE = "#FFFFFF";

function TransportArt() {
  return (
    <g>
      <circle cx="46" cy="14" r="7" fill={MINT} />
      <path d="M18 44c0-9 7-15 15-15h10c8 0 14 6 14 15v4H18v-4Z" fill={GREEN} />
      <circle cx="20" cy="46" r="6" fill={FOREST} />
      <circle cx="44" cy="46" r="6" fill={FOREST} />
      <path d="M20 46h24" stroke={FOREST} strokeWidth="3" strokeLinecap="round" />
      <path
        d="M14 30c3-8 12-8 15 0M32 22c4-6 12-5 14 1"
        stroke={MINT}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity="0.8"
      />
    </g>
  );
}

function PackageArt() {
  return (
    <g>
      <rect x="14" y="20" width="36" height="30" rx="5" fill={GREEN} />
      <path d="M14 30h36v6H14z" fill={GREEN_DARK} />
      <path d="M32 20v30M14 35h36" stroke={WHITE} strokeWidth="4" opacity="0.85" />
      <path
        d="M12 14c2-5 8-5 10 0M42 14c2-5 8-5 10 0"
        stroke={MINT}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

function FoodArt() {
  return (
    <g>
      <path d="M12 30h40c0 12-8 20-20 20S12 42 12 30Z" fill={GREEN} />
      <ellipse cx="32" cy="30" rx="20" ry="5" fill={GREEN_DARK} />
      <path
        d="M24 22c-2-4 2-6 0-10M32 22c-2-4 2-6 0-10M40 22c-2-4 2-6 0-10"
        stroke={MINT}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M46 40c4 3 8 3 11-1"
        stroke={GOLD}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

function CourseArt() {
  return (
    <g>
      <path d="M20 52V20" stroke={FOREST} strokeWidth="4" strokeLinecap="round" />
      <path d="M20 20h22l-6 7 6 7H20z" fill={GREEN} />
      <circle cx="44" cy="44" r="9" fill={MINT} />
      <circle cx="44" cy="44" r="4" fill={FOREST} />
      <path
        d="M14 52c6-6 12-6 18 0"
        stroke={GOLD}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        strokeDasharray="3 5"
      />
    </g>
  );
}

function RouteArt() {
  return (
    <g>
      <circle cx="18" cy="18" r="7" fill={GREEN} />
      <circle cx="46" cy="46" r="7" fill={GOLD} />
      <path
        d="M22 22c10-6 18 4 26 0s8 8 14 4"
        stroke={MINT}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        strokeDasharray="4 6"
      />
      <circle cx="18" cy="18" r="3" fill={WHITE} />
      <circle cx="46" cy="46" r="3" fill={FOREST} />
    </g>
  );
}

function EnterpriseArt() {
  return (
    <g>
      <rect x="16" y="14" width="20" height="42" rx="3" fill={GREEN} />
      <rect x="28" y="26" width="22" height="30" rx="3" fill={GREEN_DARK} />
      <rect x="20" y="20" width="5" height="5" rx="1" fill={MINT} />
      <rect x="27" y="20" width="5" height="5" rx="1" fill={MINT} />
      <rect x="34" y="32" width="5" height="5" rx="1" fill={WHITE} opacity="0.8" />
      <rect x="41" y="32" width="5" height="5" rx="1" fill={WHITE} opacity="0.8" />
      <rect x="20" y="32" width="5" height="5" rx="1" fill={WHITE} opacity="0.8" />
      <rect x="34" y="44" width="5" height="5" rx="1" fill={MINT} />
      <rect x="41" y="44" width="5" height="5" rx="1" fill={MINT} />
      <path
        d="M50 50c3 2 5 2 7-1"
        stroke={GOLD}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

const arts: Record<ServiceKind, () => React.ReactElement> = {
  transport: TransportArt,
  package: PackageArt,
  food: FoodArt,
  course: CourseArt,
  route: RouteArt,
  enterprise: EnterpriseArt,
};

export function ServiceVisual({ service, size = 64 }: { service: string; size?: number }) {
  const Art = arts[serviceKind(service)];
  return (
    <svg
      className="service-visual"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
    >
      <Art />
    </svg>
  );
}
