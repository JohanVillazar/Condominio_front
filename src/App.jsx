import React from "react";
import { Helmet } from "react-helmet";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";

// Páginas
import Login from "@/components/Pages/Login";
import Dashboard from "@/components/admin/Dashboard";
import Excursions from "@/components/admin/Excursions";
import Sellers from "@/components/admin/Sellers";
import Reservations from "@/components/admin/Reservations";
import Reports from "@/components/admin/Reports";
import Usersadmin from "@/components/admin/Usersadmin";
import CommercialDashboard from "@/components/Pages/CommercialDashboard";
import CarteraDashboard from "@/components/Pages/CarteraDashboard";
import ReservaDashboard from "@/components/Pages/ReservaDashboard";

// Layouts
import AdminLayout from "@/layouts/AdminLayout";
import ComercialLayout from "@/layouts/ComercialLayout";
import CarteraLayout from "@/layouts/CarteraLayout";
import ReservaLayout from "@/layouts/ReservaLayout";

function App() {
  return (
    <>
      <Helmet>
        <title>Condominio Vistamar</title>
        <meta
          name="description"
          content="Sistema de administración completo para gestionar excursiones a la playa, vendedores y reservas"
        />
      </Helmet>

      <Routes>
        {/* Login */}
        <Route path="/login" element={<Login />} />

        {/* Admin */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="excursions" element={<Excursions />} />
          <Route path="sellers" element={<Sellers />} />
          <Route path="reservations" element={<Reservations />} />
          <Route path="reports" element={<Reports />} />
          <Route path="users" element={<Usersadmin />} />
          {/* Redirección por defecto */}
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* Comercial */}
        <Route path="/comercial" element={<ComercialLayout />}>
          <Route path="dashboard" element={<CommercialDashboard />} />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* Cartera */}
        <Route path="/cartera" element={<CarteraLayout />}>
          <Route path="dashboard" element={<CarteraDashboard />} />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* Reservas */}
        <Route path="/reservas" element={<ReservaLayout />}>
          <Route path="dashboard" element={<ReservaDashboard />} />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* Redirección por defecto al login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}

export default App;



