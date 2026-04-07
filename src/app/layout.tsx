"use client"

import * as React from "react"
import { Outfit } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { Sidebar } from "@/components/layout/sidebar";
import { useStore } from "@/lib/store";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoginPage } from "@/components/auth/login-page";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { initSync, user } = useStore();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isMounted, setIsMounted] = React.useState(false);
  const isPublicRoute = pathname === "/program";

  // Start real-time sync with Firestore on mount
  React.useEffect(() => {
    setIsMounted(true);
    const unsubscribe = initSync();
    return () => unsubscribe();
  }, []);

  // Close menu on route change
  React.useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const showAuthWall = isMounted && !user && !isPublicRoute;

  return (
    <html lang="ro" suppressHydrationWarning>
      <head>
        <title>Xpert Audio - Management Profesionist</title>
        <meta name="description" content="Platformă de management pentru sunet, lumini, ecrane LED și producție evenimente." />
      </head>
      <body className={`${outfit.variable} font-sans antialiased premium-gradient min-h-screen`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          disableTransitionOnChange
        >
          {isMounted ? (
            showAuthWall ? (
              <LoginPage />
            ) : (
              <div className="flex h-screen overflow-hidden bg-transparent relative">
                {!isPublicRoute && user && (
                  <>
                    <Sidebar isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
                    {/* Mobile Header Stickey */}
                    <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-slate-950/80 backdrop-blur-xl border-b border-white/5 z-40 flex items-center justify-between px-4">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => setIsMobileMenuOpen(true)}
                        className="h-10 w-10 rounded-xl hover:bg-white/10"
                      >
                        <Menu className="h-5 w-5 text-primary" />
                      </Button>
                      
                      <img src="/logo-xpert.png" alt="Logo" className="h-10 w-auto brightness-110 drop-shadow-[0_0_15px_rgba(0,191,255,0.3)]" />
                      
                      <div className="w-10" /> 
                    </div>
                  </>
                )}
                <main className={cn(
                  "flex-1 overflow-y-auto w-full relative z-0 transition-all duration-300",
                  (!isPublicRoute && user) ? "lg:pl-[18rem] pt-16 lg:pt-0" : "pl-0"
                )}>
                  {children}
                </main>
              </div>
            )
          ) : (
            /* Loading/Hydration State - Keep body structure to avoid Next.js error */
            <div className="h-screen flex items-center justify-center bg-slate-950">
               <div className="animate-pulse flex flex-col items-center gap-4">
                  <img src="/logo-xpert.png" className="h-16 w-auto opacity-20 grayscale" alt="Loading" />
                  <div className="h-1 w-32 bg-primary/10 rounded-full overflow-hidden">
                    <div className="h-full bg-primary/40 animate-[loading_1.5s_infinite_linear]" />
                  </div>
               </div>
            </div>
          )}
          <Toaster position="top-right" closeButton richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
