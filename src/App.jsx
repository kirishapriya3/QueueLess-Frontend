import { Routes, Route } from "react-router-dom";

import Home from "./pages/public/Home";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";
import PatientDashboard from "./pages/public/patient/patientDashboard";
import BookAppointment from "./pages/public/patient/BookAppointment";
import MyAppointments from "./pages/public/patient/MyAppointments";
import MyQueue from "./pages/public/patient/MyQueue";
import AdminDashboard from "./pages/public/admin/AdminDashboard";
import ManageAppointments from "./pages/public/admin/ManageAppointments";
import QueueManagement from "./pages/public/admin/QueueManagement";
import ManagePatients from "./pages/public/admin/ManagePatients";


function App() {
  return (
   
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/patient/dashboard"
          element={<PatientDashboard />}
        />
        <Route
          path="/patient/book-appointment"
          element={<BookAppointment />}
        />
        <Route
          path="/patient/appointments"
          element={<MyAppointments />}
        />
        <Route path="/patient/queue" element={<MyQueue />} />
        <Route
          path="/admin/dashboard"
          element={<AdminDashboard />}
        />
        <Route
          path="/admin/appointments"
          element={<ManageAppointments />}
        />
        <Route
          path="/admin/patients"
          element={<ManagePatients />}
        />
        <Route
          path="/admin/queue"
          element={<QueueManagement />}
        />
      </Routes>
   
  );
}

export default App;