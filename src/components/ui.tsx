import { ArrowLeft, ChevronRight, PackageOpen, type LucideIcon } from "lucide-react";
import { useNavigate } from "react-router";

export function NakaMark({ size = 42 }: { size?: number }) {
  return (
    <div className="naka-mark" style={{ width: size, height: size }} aria-label="NAKA">
      <span />
      <span />
    </div>
  );
}

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const navigate = useNavigate();
  return (
    <header className="page-header">
      <button className="icon-button" onClick={() => navigate(-1)} aria-label="Retour">
        <ArrowLeft size={21} />
      </button>
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <span />
    </header>
  );
}

export function MenuRow({
  icon: Icon,
  label,
  detail,
  onClick,
  danger,
}: {
  icon: LucideIcon;
  label: string;
  detail?: string;
  onClick?: () => void;
  danger?: boolean;
}) {
  return (
    <button className={`menu-row ${danger ? "danger" : ""}`} onClick={onClick}>
      <span className="menu-icon">
        <Icon size={19} />
      </span>
      <span>
        <strong>{label}</strong>
        {detail && <small>{detail}</small>}
      </span>
      <ChevronRight size={17} />
    </button>
  );
}

export function DemoNotice({
  children = "Données locales de démonstration · aucune opération réelle",
}: {
  children?: string;
}) {
  return <p className="demo-notice">{children}</p>;
}

export function EmptyState({
  icon: Icon = PackageOpen,
  title,
  text,
}: {
  icon?: LucideIcon;
  title: string;
  text: string;
}) {
  return (
    <div className="empty-state">
      <span>
        <Icon size={27} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

export function SkeletonList({ rows = 3 }: { rows?: number }) {
  return (
    <div className="skeleton-list" aria-label="Chargement">
      {Array.from({ length: rows }).map((_, index) => (
        <span className="skeleton" key={index} />
      ))}
    </div>
  );
}
