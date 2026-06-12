"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Lock, Mail, ShieldAlert, Activity } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      
      // 1. Depuración: Ver qué trae realmente el servidor
      console.log("Respuesta completa del servidor:", data);

      if (!response.ok) {
        throw new Error(data.non_field_errors?.[0] || data.detail || "Credenciales incorrectas");
      }

      // 2. Extracción flexible del token
      // Buscamos en data.token (estándar) o data.key (si usas Django Rest Token nativo)
      const token = data.token || data.key; 

      if (token) {
        console.log("Token capturado exitosamente:", token);
        
        localStorage.setItem("token", token);
        
        // Guardamos usuario si existe
        if (data.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
        }

        // Cookie de respaldo para Next.js (Server Side)
        document.cookie = `session_token=${token}; path=/; max-age=86400; SameSite=Strict`;
        
        router.push("/dashboard");
      } else {
        console.error("El servidor respondió OK pero no envió token en la estructura esperada.");
        throw new Error("No se pudo obtener el token de autenticación.");
      }

    } catch (err: any) {
      console.error("Error en Login:", err);
      setError(err.message || "Ocurrió un error al intentar conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-slate-100 to-teal-50/30 px-4 py-12 sm:px-6 lg:px-8 font-sans">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, type: "spring", stiffness: 90 }}
        className="w-full max-w-md"
      >
        <Card className="border-none shadow-xl shadow-slate-200/80 bg-white/95 backdrop-blur-sm relative overflow-hidden">
          {/* Línea decorativa superior con gradiente dinámico */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-600 to-emerald-500" />
          
          <CardHeader className="space-y-1 text-center pt-8">
            <div className="flex justify-center mb-3 text-teal-600">
              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="p-3 bg-teal-50 rounded-2xl"
              >
                <Activity className="h-8 w-8 text-teal-600" />
              </motion.div>
            </div>
            <CardTitle className="text-2xl font-extrabold tracking-tight text-slate-900">
              Plataforma Hospitalaria
            </CardTitle>
            <CardDescription className="text-slate-500 text-sm max-w-xs mx-auto">
              Introduce tus credenciales autorizadas para acceder al entorno médico.
            </CardDescription>
          </CardHeader>
          
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4 pt-2">
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex items-center gap-2.5 rounded-xl bg-rose-50 p-3.5 text-xs font-medium text-rose-600 border border-rose-100"
                  >
                    <ShieldAlert className="h-4 w-4 shrink-0 text-rose-500" />
                    <p>{error}</p>
                  </motion.div>
                )}
              </AnimatePresence>
              
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-semibold text-slate-700">Correo Electrónico</Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="nombre@hospital.com"
                    className="pl-11 h-10 border-slate-200 focus-visible:ring-teal-600 rounded-lg bg-slate-50/50"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-semibold text-slate-700">Contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-11 h-10 border-slate-200 focus-visible:ring-teal-600 rounded-lg bg-slate-50/50"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            </CardContent>
            
            <CardFooter className="pb-8 pt-2">
              <motion.div whileTap={{ scale: 0.98 }} className="w-full">
                <Button 
                  type="submit" 
                  className="w-full h-10 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-semibold rounded-lg shadow-md shadow-teal-600/10 transition-all duration-300"
                  disabled={loading}
                >
                  {loading ? "Verificando credenciales..." : "Iniciar Sesión"}
                </Button>
              </motion.div>
            </CardFooter>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}