"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { 
  LayoutDashboard, Users, Calendar, FileText, Settings, LogOut, 
  HeartPulse, ChevronLeft, ChevronRight, ShieldPlus,
  Stethoscope, Activity
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  
  // Estado inicial colapsado por defecto para evitar saltos visuales en SSR
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Leer preferencia de colapso en la carga inicial
  useEffect(() => {
    const savedState = localStorage.getItem("sidebar_collapsed");
    if (savedState !== null) {
      setIsCollapsed(JSON.parse(savedState));
    }
    setIsMounted(true);
  }, []);

  // Guardar estado en localStorage cuando cambie
  const toggleCollapse = () => {
    setIsCollapsed(prev => {
      const newState = !prev;
      localStorage.setItem("sidebar_collapsed", JSON.stringify(newState));
      return newState;
    });
  };

  const handleLogout = () => {
    document.cookie = "session_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Strict";
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  // 🛠️ MENÚ CORREGIDO: Enlaces sincronizados con la estructura física real de carpetas en tu app
  const menuItems = [
    { name: "Panel General", icon: LayoutDashboard, href: "/dashboard" },
    { name: "Pacientes", icon: Users, href: "/dashboard/patients" },
    { name: "Aseguradoras", icon: ShieldPlus, href: "/dashboard/insurance" },
    { name: "Personal Médico", icon: Stethoscope, href: "/dashboard/employees" },
    { name: "Citas Médicas", icon: Calendar, href: "/dashboard/appointments" },
    { name: "Triaje (Signos Vitales)", icon: Activity, href: "/dashboard/triage" },         // <-- CORREGIDO
    { name: "Consultas Médicas", icon: FileText, href: "/dashboard/consultations" }, // <-- CORREGIDO
    { name: "Configuración", icon: Settings, href: "/dashboard/settings" },
  ];

  // Evitar desajustes visuales de renderizado en el servidor si estaba colapsado
  if (!isMounted) {
    return <div className="flex h-screen w-screen bg-slate-950" />;
  }

  return (
    <div className="flex h-screen w-screen bg-slate-50 overflow-hidden font-sans antialiased text-slate-600">
      
      {/* SIDEBAR COMPACTO */}
      <motion.aside 
        initial={false}
        animate={{ width: isCollapsed ? 68 : 220 }}
        className="bg-slate-950 text-slate-300 flex flex-col justify-between border-r border-slate-900 shrink-0 relative z-20"
        transition={{ type: "spring", stiffness: 350, damping: 35 }}
      >
        <div>
          {/* Header del Sidebar */}
          <div className="h-14 flex items-center gap-2 px-5 border-b border-slate-900 text-white overflow-hidden">
            <HeartPulse className="h-5 w-5 text-teal-400 shrink-0" />
            <AnimatePresence mode="wait">
              {!isCollapsed && (
                <motion.span 
                  initial={{ opacity: 0, x: -5 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -5 }}
                  className="font-extrabold text-[11px] uppercase tracking-wider truncate whitespace-nowrap"
                >
                  Hosp. Universitario
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* Menú de Navegación Compacto */}
          <nav className="p-3 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              // Validación estricta para el Panel General '/' para evitar que active todo por error
              const isActive = item.href === "/dashboard" 
                ? pathname === "/dashboard"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
              
              return (
                <Link 
                  key={item.href} 
                  href={item.href} 
                  className="relative flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium transition-all group"
                  title={isCollapsed ? item.name : undefined}
                >
                  {isActive && (
                    <motion.div 
                      layoutId="activeNav" 
                      className="absolute inset-0 bg-gradient-to-r from-teal-600 to-emerald-600 rounded-xl shadow-md shadow-teal-900/10" 
                    />
                  )}
                  <Icon className={`h-4 w-4 z-10 shrink-0 ${isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200"}`} />
                  <AnimatePresence mode="wait">
                    {!isCollapsed && (
                      <motion.span 
                        initial={{ opacity: 0, x: -8 }} 
                        animate={{ opacity: 1, x: 0 }} 
                        exit={{ opacity: 0, x: -8 }} 
                        className="z-10 truncate whitespace-nowrap text-slate-300 group-hover:text-white"
                      >
                        {item.name}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* ACCIONES INFERIORES */}
        <div className="p-3 border-t border-slate-900 space-y-1">
          {/* Logout */}
          <button 
            onClick={handleLogout} 
            className="flex w-full items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 hover:bg-rose-950/20 hover:text-rose-400 transition-all"
            title={isCollapsed ? "Cerrar Sesión" : undefined}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <AnimatePresence mode="wait">
              {!isCollapsed && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  Cerrar Sesión
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* Alternar Colapso */}
          <button 
            onClick={toggleCollapse} 
            className="flex w-full items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-900 transition-all"
            title={isCollapsed ? "Expandir menú" : "Colapsar menú"}
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4 shrink-0" /> : <ChevronLeft className="h-4 w-4 shrink-0" />}
            <AnimatePresence mode="wait">
              {!isCollapsed && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  Colapsar
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.aside>

      {/* ÁREA DE CONTENIDO */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {/* Topbar Compacto */}
        <header className="h-14 border-b border-slate-200 flex items-center justify-between px-6 bg-white/50 backdrop-blur-sm shrink-0">
          <div className="text-xs font-bold text-slate-700 tracking-wide">Panel Administrativo</div>
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-[9px] font-bold text-emerald-700 uppercase tracking-wider">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            En línea
          </div>
        </header>

        {/* Workspace */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50">
          <motion.div 
            initial={{ opacity: 0, y: 8 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}