import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import BottomNav from "../components/BottomNav.jsx";

const MainLayout = () => {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="layout-content">
        <div className="content-shell">
          <Outlet />
        </div>
      </main>
      <BottomNav />
    </div>
  );
};

export default MainLayout;
