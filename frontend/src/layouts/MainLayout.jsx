import { Outlet, useLocation } from "react-router-dom";
import { useState } from "react";
import Navbar from "../components/Navbar.jsx";
import Sidebar from "../components/Sidebar.jsx";

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const titleMap = {
    "/": "Home",
    "/dashboard": "Dashboard",
    "/subscriptions": "Subscriptions",
    "/analytics": "Analytics",
    "/reports": "Reports",
    "/notifications": "Notifications",
    "/settings": "Settings",
  };
  const title = titleMap[location.pathname] || "SubTrack";

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <main className="layout-content">
        <Navbar title={title} onMenu={() => setSidebarOpen(true)} />
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
