import { NavLink, Outlet } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Sidebar from "../components/Sidebar.jsx";

const MainLayout = () => {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="layout-content">
        <Navbar />
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
