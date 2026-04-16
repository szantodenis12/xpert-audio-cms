"use client"

import * as React from "react";
import "./globals.css";
import { Outfit } from "next/font/google";
import { useStore } from "@/lib/store";
import { Sidebar } from "@/components/layout/sidebar";
import { LoginPage } from "@/components/auth/login-page";
import { usePathname } from "next/navigation";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { cn } from "@/lib/utils";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, initSync } = useStore();
  const [isMounted, setIsMounted] = React.useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const pathname = usePathname();

  React.useEffect(() => {
    setIsMounted(true);
    const unsubscribe = initSync();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [initSync]);

  const isPublicRoute = pathname === "/program";
  const showAuthWall = !user && !isPublicRoute;

  // Hydration guard to avoid mismatch between server and client
  if (!isMounted) {
    return (
      <html lang="ro" className="dark">
        <body className={`${outfit.variable} font-sans antialiased bg-slate-950`}>
          <div className="h-screen flex items-center justify-center">
             <div className="animate-pulse flex flex-col items-center gap-6">
                <div className="relative w-24 h-24 opacity-20 grayscale">
                  <Image 
                    src="/logo-xpert.png" 
                    alt="Loading" 
                    fill 
                    className="object-contain"
                    priority
                  />
                </div>
                <div className="h-1 w-40 bg-primary/10 rounded-full overflow-hidden relative">
                  <div className="absolute inset-0 bg-primary/40 animate-[loading_1.5s_infinite_linear]" />
                </div>
             </div>
          </div>
        </body>
      </html>
    );
  }

  return (
    <html lang="ro" className="dark">
      <body className={`${outfit.variable} font-sans antialiased text-foreground selection:bg-primary/20`}>
        <div className="relative min-h-screen bg-[#02040a] selection:bg-primary/30">
          {/* Global Background elements */}
          <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(0,191,255,0.05)_0%,transparent_50%)] pointer-events-none" />
          <div className="fixed inset-0 bg-grid-white/[0.02] bg-[size:40px_40px] pointer-events-none" />
          
          <main className="relative z-10">
            {showAuthWall ? (
              <LoginPage />
            ) : (
              <>
                {!isPublicRoute && user && (
                  <>
                    <Sidebar isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
                    {/* Header Mobile */}
                    <header className="lg:hidden fixed top-0 left-0 right-0 h-16 border-b border-white/5 glass z-40 px-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 p-1 flex items-center justify-center">
                          <Image src="/logo-xpert.png" width={32} height={32} alt="Logo" className="object-contain" />
                        </div>
                        <span className="font-black tracking-tighter text-sm">Xpert Audio</span>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(true)}>
                        <Menu className="h-5 w-5" />
                      </Button>
                    </header>
                  </>
                )}
                <div className={cn(
                  "min-h-screen transition-all duration-500",
                  (!isPublicRoute && user) ? "lg:pl-72 pt-16 lg:pt-0" : "pl-0"
                )}>
                  <div className="p-4 md:p-8">
                    {children}
                  </div>
                </div>
              </>
            )}
          </main>
          <SonnerToaster richColors position="top-right" theme="dark" />
        </div>
      </body>
    </html>
  );
}
