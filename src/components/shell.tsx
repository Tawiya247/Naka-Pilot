import { Bike, CircleDollarSign, House, UserRound } from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router";

const items = [
  { to: "/home", label: "Accueil", icon: House },
  { to: "/rides", label: "Courses", icon: Bike },
  { to: "/earnings", label: "Gains", icon: CircleDollarSign },
  { to: "/profile", label: "Profil", icon: UserRound },
];

export function MobileFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-stage">
      <div className="mobile-frame">{children}</div>
    </div>
  );
}

export function AppShell() {
  const location = useLocation();
  const showNav = ["/home", "/rides", "/earnings", "/profile"].includes(location.pathname);
  return (
    <MobileFrame>
      <main className={showNav ? "screen with-nav" : "screen"}>
        <Outlet />
      </main>
      {showNav && (
        <nav className="bottom-nav glass-bar" aria-label="Navigation principale">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to}>
              {({ isActive }) => (
                <>
                  <span className={isActive ? "nav-icon active" : "nav-icon"}>
                    <Icon size={20} strokeWidth={2.2} />
                  </span>
                  <small>{label}</small>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      )}
    </MobileFrame>
  );
}
