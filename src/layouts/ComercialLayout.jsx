import React from "react";
import { Outlet } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";

export default function ComercialLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-900 via-teal-900 to-emerald-900 flex">
      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
      <Toaster />
    </div>
  );
}
