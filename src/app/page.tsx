"use client";

import { useState } from "react";
import { DiagnosticoFinanceiro } from "./components/DiagnosticoFinanceiro";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <DiagnosticoFinanceiro />
    </div>
  );
}
