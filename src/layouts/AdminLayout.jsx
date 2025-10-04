import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "@/components/admin/Sidebar";
import { Toaster } from "@/components/ui/toaster";

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        <Outlet /> {/* Aquí se renderizan las subrutas */}
      </main>
      <Toaster />
    </div>
  );
}
