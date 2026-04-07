"use client"

import * as React from "react"
import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  CalendarDays, 
  LayoutDashboard, 
  Users, 
  Package, 
  Settings, 
  LogOut, 
  User,
  LogIn,
  ShieldCheck,
  X
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store"
import { toast } from "sonner"

const sidebarItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Evenimente", href: "/events", icon: CalendarDays },
  { name: "Echipă", href: "/team", icon: Users },
  { name: "Inventar Global", href: "/inventory", icon: Package },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { isAdmin, user, logout } = useStore();


  return (
    <div className={cn(
      "fixed inset-y-0 left-0 z-50 flex w-72 flex-col p-4 transition-transform duration-300 lg:translate-x-0",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm lg:hidden z-[-1]" 
          onClick={onClose}
        />
      )}
      <div className="flex flex-col h-full glass-card rounded-[1.5rem] pointer-events-auto overflow-hidden border-white/5 glow-blue relative">
        {/* Close Button Mobile */}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onClose}
          className="absolute top-4 right-4 h-8 w-8 lg:hidden z-50 rounded-lg hover:bg-white/10"
        >
          <X className="h-4 w-4" />
        </Button>
        {/* ... (Logo section remains same) */}
        <div className="flex px-6 py-12 items-center justify-center border-b border-white/5 bg-white/2 overflow-hidden relative">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent opacity-50" />
          <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full scale-150 opacity-20" />
          
          <Link href="/" className="relative hover:opacity-90 transition-all active:scale-95 group">
            <img 
              src="/logo-xpert.png" 
              alt="Xpert Audio Logo" 
              className="h-32 w-auto object-contain brightness-110 drop-shadow-[0_0_25px_rgba(0,191,255,0.4)]" 
            />
          </Link>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-6">
          {sidebarItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-bold transition-all duration-300 relative overflow-hidden",
                  isActive 
                    ? "text-primary shadow-[inset_0_0_20px_rgba(0,191,255,0.02)] bg-white/5" 
                    : "text-muted-foreground hover:bg-white/2 hover:text-foreground"
                )}
              >
                <div className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-300",
                  isActive ? "bg-primary/20 text-primary glow-blue" : "bg-white/5 text-muted-foreground group-hover:text-foreground"
                )}>
                  <item.icon className="h-3.5 w-3.5" />
                </div>
                <span className="tracking-tight">{item.name}</span>
                {isActive && (
                  <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary glow-blue" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 space-y-4 bg-white/2 border-t border-white/5">
          <Link
            href="/settings"
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-bold transition-all group",
              pathname === "/settings" 
                ? "bg-primary/10 text-primary" 
                : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
            )}
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 group-hover:bg-primary/10 transition-all">
              <Settings className="h-3.5 w-3.5" />
            </div>
            Setări
          </Link>

          <div className="rounded-2xl bg-white/4 p-4 border border-white/8 backdrop-blur-md">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-xl glow-blue">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black truncate">{user?.email?.split('@')[0] || 'Admin'}</p>
                  <p className="text-[9px] text-primary truncate uppercase font-extrabold tracking-wider">Sesiune Activă</p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={async () => {
                  await logout();
                  toast.success("V-ați deconectat de la platformă.");
                }}
                className="w-full h-9 rounded-lg justify-start font-bold text-[11px] text-destructive hover:text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/20 transition-all"
              >
                <LogOut className="h-3.5 w-3.5 mr-2" />
                Deconectare
              </Button>
            </div>
          </div>
        </div>
      </div>


    </div>
  );
}
