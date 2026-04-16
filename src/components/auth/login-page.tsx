"use client"

import * as React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { ShieldCheck, LogIn, Activity, Zap, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export function LoginPage() {
  const router = useRouter();
  const { login } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Vă rugăm să introduceți email-ul și parola.");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      toast.success("Acces autorizat. Bine ai revenit!");
      router.push("/");
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Credențiale invalide sau eroare de conexiune.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950 overflow-hidden font-sans">
      {/* Cinematic Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[150px] rounded-full animate-pulse [animation-delay:2s]" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-50 contrast-150 mix-blend-overlay" />
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-950/90 to-slate-900/80" />
      </div>

      <div className="relative w-full max-w-md animate-in fade-in zoom-in-95 duration-1000">
        {/* Branding Top */}
        <div className="flex flex-col items-center mb-10 space-y-4">
          <div className="relative group">
            <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full scale-110 group-hover:bg-primary/40 transition-all duration-700" />
            <div className="relative h-24 md:h-32 w-auto p-4 glass rounded-3xl border-white/5 shadow-2xl overflow-hidden backdrop-blur-xl">
              <img 
                src="/logo-xpert.png" 
                alt="Xpert Audio Logo" 
                className="h-full w-auto object-contain brightness-125 drop-shadow-[0_0_20px_rgba(0,191,255,0.5)]" 
              />
            </div>
          </div>
          <div className="text-center space-y-1">
             <h1 className="text-2xl md:text-3xl font-black tracking-tighter text-white">XPERT OPS <span className="text-primary">HUB</span></h1>
             <p className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-50">Sistem Management Securizat</p>
          </div>
        </div>

        {/* Login Card */}
        <div className="glass-card border-white/5 rounded-[2rem] p-8 md:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <ShieldCheck className="h-16 w-16 text-primary" />
          </div>

          <div className="relative z-10 space-y-8">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="h-1 bg-primary w-8 rounded-full glow-blue" />
                <p className="text-[10px] font-black uppercase tracking-widest text-primary/70">Protocol Identitate</p>
              </div>
              <h2 className="text-xl font-black tracking-tight text-white">Autorizarea Sesiunii</h2>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-1">Cod Identificare (Email)</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/40 group-focus-within:text-primary transition-colors">
                    <Activity className="h-4 w-4" />
                  </div>
                  <input 
                    autoFocus
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@xpertaudio.ro" 
                    className="w-full bg-white/3 border border-white/5 h-14 pl-12 pr-6 rounded-2xl font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary/30 focus:outline-none transition-all placeholder:text-muted-foreground/20 text-sm autofill:bg-transparent"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-1">Cheie Acces (Parolă)</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/40 group-focus-within:text-primary transition-colors">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••" 
                    className="w-full bg-white/3 border border-white/5 h-14 pl-12 pr-6 rounded-2xl font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary/30 focus:outline-none transition-all placeholder:text-muted-foreground/20 text-sm"
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                disabled={loading}
                className="w-full h-14 rounded-2xl font-black uppercase tracking-[0.2em] text-xs glow-blue transition-all active:scale-95 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 pointer-events-none" />
                <span className="relative z-10 flex items-center justify-center gap-3">
                  {loading ? "Verificare Protocol..." : (
                    <>
                      Inițiază Sesiunea
                      <LogIn className="h-4 w-4" />
                    </>
                  )}
                </span>
              </Button>
            </form>

            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="flex items-center gap-2 p-3 rounded-xl bg-white/2 border border-white/5">
                <Zap className="h-3 w-3 text-primary animate-pulse" />
                <span className="text-[8px] font-black uppercase text-muted-foreground/60 tracking-tighter">Status: Nominal</span>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-xl bg-white/2 border border-white/5">
                <Lock className="h-3 w-3 text-emerald-400" />
                <span className="text-[8px] font-black uppercase text-muted-foreground/60 tracking-tighter">SSL: Encriptat</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <p className="mt-8 text-[9px] text-center font-bold text-muted-foreground/30 uppercase tracking-[0.3em]">
          &copy; 2026 Xpert Audio Control Platform. Restricted Access.
        </p>
      </div>
    </div>
  );
}
