import React, { useEffect, useState } from "react";
import {
  Activity,
  Bell,
  CalendarClock,
  ChartNoAxesCombined,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Syringe,
  UserPlus,
} from "lucide-react";
import bloomLifeLogo from "../assets/bloomlife-logo.png";
import { useAnaesthesia } from "../context/AnaesthesiaContext";
import { useRouter } from "../router";

export const NAV_ITEMS = [
  ["Dashboard", "/dashboard", LayoutDashboard],
  ["Patient Registration", "/patient-registration", UserPlus],
  ["Pre-Assessment", "/pre-assessment", ClipboardCheck],
  ["OT Schedule", "/ot-schedule", CalendarClock],
  ["Anaesthesia Mgmt", "/anaesthesia-management", Syringe],
  ["Monitoring", "/patient-monitoring", Activity],
  ["Records", "/records", FileText],
  ["Reports", "/reports", ChartNoAxesCombined],
];

export function BloomLogo() {
  return <img src={bloomLifeLogo} alt="BloomLife Hospital" style={{ height: 38, width: "auto", display: "block", objectFit: "contain" }} />;
}

export default function HeaderNav() {
  const { selectedProfile, notify } = useAnaesthesia();
  const { pathname, navigate } = useRouter();
  const [mobileNav, setMobileNav] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const activeAlerts = (selectedProfile?.alerts || []).filter((a) => a.status === "Active").length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (route) => pathname === route || pathname.startsWith(`${route}/`);

  const handleGo = (route) => {
    setMobileNav(false);
    navigate(route);
  };

  return (
    <>
      <header className={`topbar ${scrolled ? "topbar-hidden" : ""}`}>
        <button
          type="button"
          className="mobile-menu icon-btn"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileNav((v) => !v)}
        >
          <Menu size={19} />
        </button>

        <div
          className="brand"
          title="BloomLife Hospital — Anaesthesiology"
          onClick={() => handleGo("/dashboard")}
          role="button"
          tabIndex={0}
        >
          <BloomLogo />
        </div>

        <nav className={`topnav ${mobileNav ? "open" : ""}`} aria-label="Primary navigation">
          {NAV_ITEMS.map(([name, route, Icon]) => (
            <button
              key={route}
              type="button"
              className={isActive(route) ? "active" : ""}
              onClick={() => handleGo(route)}
            >
              <Icon size={14} />
              <span>{name}</span>
            </button>
          ))}
        </nav>

        <div className="top-actions">
          <button
            type="button"
            className="user-avatar-btn"
            title="Dr. Aravind Kumar · Chief Anaesthesiologist"
            onClick={() => notify("Signed in as Dr. Aravind Kumar (Anaesthesiology)")}
          >
            AK
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Monitoring Alerts"
            onClick={() => {
              notify(`${activeAlerts} active monitoring alerts for current patient`);
              handleGo("/patient-monitoring");
            }}
          >
            <Bell size={17} />
            {activeAlerts > 0 && <span className="notif-dot" />}
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Department Info"
            onClick={() => notify("BloomLife Hospital · Anaesthesiology & OT Suite")}
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <nav className={`floating-nav ${scrolled ? "visible" : "hidden"}`} aria-label="Floating bottom navigation">
        {NAV_ITEMS.map(([name, route, Icon]) => (
          <button
            key={route}
            type="button"
            className={isActive(route) ? "active" : ""}
            onClick={() => handleGo(route)}
          >
            <Icon size={14} />
            <span>{name}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
