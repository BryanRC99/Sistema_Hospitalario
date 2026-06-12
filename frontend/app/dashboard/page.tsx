"use client";

import React, { useEffect, useState } from "react"; // Ajusta la ruta a donde guardaste el archivo
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Calendar, Activity, ClipboardList } from "lucide-react";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const contenedorAnimacion = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const tarjetaAnimacion = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15 } }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-0.5">
        <h1 className="text-3xl font-black tracking-tight text-slate-900 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-600 bg-clip-text text-transparent">
          ¡Bienvenido, {user?.first_name || "Doctor/a"}!
        </h1>
        <p className="text-sm font-medium text-slate-400">
          Balance operativo e indicadores clínicos en tiempo real.
        </p>
      </div>

      {/* Tarjetas Informativas en Cascada */}
      <motion.div 
        variants={contenedorAnimacion}
        initial="hidden"
        animate="show"
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
      >
        {/* Tarjeta 1 */}
        <motion.div variants={tarjetaAnimacion} whileHover={{ y: -4, transition: { duration: 0.2 } }}>
          <Card className="border-none shadow-sm shadow-slate-100 bg-white hover:shadow-md transition-all duration-300 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-teal-600 group-hover:bg-teal-500 transition-colors" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5">
              <CardTitle className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Pacientes Activos</CardTitle>
              <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
                <Users className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold text-slate-900 tracking-tight">1,248</div>
              <p className="text-[11px] text-emerald-600 font-bold mt-1.5">▲ +4.1% desde el mes pasado</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Tarjeta 2 */}
        <motion.div variants={tarjetaAnimacion} whileHover={{ y: -4, transition: { duration: 0.2 } }}>
          <Card className="border-none shadow-sm shadow-slate-100 bg-white hover:shadow-md transition-all duration-300 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-sky-600 group-hover:bg-sky-500 transition-colors" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5">
              <CardTitle className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Citas Programadas</CardTitle>
              <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
                <Calendar className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold text-slate-900 tracking-tight">42</div>
              <p className="text-[11px] text-slate-400 font-medium mt-1.5">12 citas agendadas para esta tarde</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Tarjeta 3 */}
        <motion.div variants={tarjetaAnimacion} whileHover={{ y: -4, transition: { duration: 0.2 } }}>
          <Card className="border-none shadow-sm shadow-slate-100 bg-white hover:shadow-md transition-all duration-300 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-600 group-hover:bg-indigo-500 transition-colors" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5">
              <CardTitle className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Operaciones Hoy</CardTitle>
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                <Activity className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold text-slate-900 tracking-tight">7</div>
              <p className="text-[11px] text-emerald-600 font-bold mt-1.5">✓ 3 intervenciones completadas</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Tarjeta 4 */}
        <motion.div variants={tarjetaAnimacion} whileHover={{ y: -4, transition: { duration: 0.2 } }}>
          <Card className="border-none shadow-sm shadow-slate-100 bg-white hover:shadow-md transition-all duration-300 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-amber-600 group-hover:bg-amber-500 transition-colors" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5">
              <CardTitle className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Historiales Nuevos</CardTitle>
              <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                <ClipboardList className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold text-slate-900 tracking-tight">+18</div>
              <p className="text-[11px] text-slate-400 font-medium mt-1.5">Registros nuevos vía emergencias</p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Espacio reservado para Gráficos de Tremor */}
      <Card className="border-none shadow-sm bg-white p-6">
        <h3 className="font-bold text-slate-900 text-lg tracking-tight mb-1">Análisis de Ocupación Hospitalaria</h3>
        <p className="text-sm text-slate-400">
          Flujo analítico de pacientes y consultas por departamento médico.
        </p>
        <div className="h-56 mt-5 bg-slate-50/60 rounded-xl border border-dashed border-slate-200 flex items-center justify-center text-slate-400 text-xs font-semibold">
          Módulo analítico equipado con Tremor & Charting listo para conectar
        </div>
      </Card>
    </motion.div>
  );
}