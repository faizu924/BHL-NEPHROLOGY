import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const RouterContext = createContext(null);

export const ROUTES = {
  dashboard: "/dashboard",
  registration: "/patient-registration",
  assessment: "/pre-assessment",
  "ot-schedule": "/ot-schedule",
  management: "/anaesthesia-management",
  monitoring: "/patient-monitoring",
  records: "/records",
  reports: "/reports",
};

function normalizePath(path) {
  if (!path || path === "/") return "/dashboard";
  return path.endsWith("/") ? path.slice(0, -1) : path;
}

export function RouterProvider({ children }) {
  const [pathname, setPathname] = useState(() => normalizePath(window.location.pathname));

  useEffect(() => {
    if (window.location.pathname === "/") {
      window.history.replaceState(null, "", "/dashboard");
      setPathname("/dashboard");
    }
    const onPopState = () => {
      setPathname(normalizePath(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to, options = {}) => {
    if (typeof to === "number") {
      window.history.go(to);
      return;
    }
    const target = ROUTES[to] || to;
    const nextPath = normalizePath(target);
    if (nextPath === normalizePath(window.location.pathname)) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (options.replace) {
      window.history.replaceState(null, "", nextPath);
    } else {
      window.history.pushState(null, "", nextPath);
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <RouterContext.Provider value={{ pathname, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error("useRouter must be used inside RouterProvider");
  return ctx;
}
