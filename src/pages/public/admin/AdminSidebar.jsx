import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  Users,
  Clock,
  LogOut,
  HeartPulse,
  ListOrdered
} from "lucide-react";

function AdminSidebar({ active }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <aside className="admin-sidebar">

      <div className="admin-brand">
        <HeartPulse size={30} />
        <span>QueueLess</span>
      </div>

      <div className="admin-menu">

        <p className="menu-heading">MAIN MENU</p>

        <div
          className={`menu-item ${active === "dashboard" ? "active" : ""}`}
          onClick={() => navigate("/admin/dashboard")}
        >
          <CalendarDays size={19} />
          Dashboard
        </div>

        <div
          className={`menu-item ${active === "patients" ? "active" : ""}`}
          onClick={() => navigate("/admin/patients")}
        >
          <Users size={19} />
          Patients
        </div>

        <div
          className={`menu-item ${active === "appointments" ? "active" : ""}`}
          onClick={() => navigate("/admin/appointments")}
        >
          <Clock size={19} />
          Appointments
        </div>

        <div
          className={`menu-item ${active === "queue" ? "active" : ""}`}
          onClick={() => navigate("/admin/queue")}
        >
          <ListOrdered size={19} />
          Queue Management
        </div>

      </div>

      <button
        className="admin-logout"
        onClick={handleLogout}
      >
        <LogOut size={18} />
        Logout
      </button>

    </aside>
  );
}

export default AdminSidebar;