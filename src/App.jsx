import React from "react";
import { CheckCircle2 } from "lucide-react";
import { RouterProvider, useRouter } from "./router";
import { AnaesthesiaProvider, useAnaesthesia } from "./context/AnaesthesiaContext";
import HeaderNav from "./components/HeaderNav";
import DashboardView from "./components/DashboardView";
import PatientRegistrationView from "./components/PatientRegistrationView";
import PreAssessmentView from "./components/PreAssessmentView";
import OtScheduleView from "./components/OtScheduleView";
import AnaesthesiaManagementView from "./components/AnaesthesiaManagementView";
import PatientMonitoringView from "./components/PatientMonitoringView";
import AnaesthesiaRecordsView from "./components/AnaesthesiaRecordsView";
import ReportsView from "./components/ReportsView";

function AppShell() {
  const { pathname } = useRouter();
  const { toast } = useAnaesthesia();

  return (
    <div className="app">
      <HeaderNav />

      {toast && (
        <div className="toast-banner" role="status">
          <CheckCircle2 size={16} color="#6dc8b6" />
          <span>{toast}</span>
        </div>
      )}

      <main className="main">
        {(pathname === "/dashboard" || pathname === "/") && <DashboardView />}
        {pathname === "/patient-registration" && <PatientRegistrationView />}
        {pathname === "/pre-assessment" && <PreAssessmentView />}
        {pathname === "/ot-schedule" && <OtScheduleView />}
        {pathname === "/anaesthesia-management" && <AnaesthesiaManagementView />}
        {pathname === "/patient-monitoring" && <PatientMonitoringView />}
        {pathname === "/records" && <AnaesthesiaRecordsView />}
        {pathname === "/reports" && <ReportsView />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AnaesthesiaProvider>
        <AppShell />
      </AnaesthesiaProvider>
    </RouterProvider>
  );
}
