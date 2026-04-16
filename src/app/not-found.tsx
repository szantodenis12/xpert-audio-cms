import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#02040a] p-4 text-center">
      <div className="relative">
        {/* Glow effect */}
        <div className="absolute inset-x-0 top-0 h-40 bg-primary/20 blur-[100px] rounded-full opacity-50" />
        
        <div className="relative space-y-8 animate-in fade-in zoom-in duration-700">
          <div className="space-y-2">
            <h1 className="text-8xl md:text-9xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-primary to-primary/20 leading-none">
              404
            </h1>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground/80">
              Pagina nu a fost găsită
            </h2>
          </div>

          <p className="text-muted-foreground max-w-md mx-auto text-sm md:text-base leading-relaxed">
            Ne pare rău, dar pagina pe care o căutați nu există sau a fost mutată. 
            Dacă v-ați logat recent, apăsați pe butonul de mai jos pentru a reveni la Dashboard.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/">
              <Button size="lg" className="rounded-xl px-8 font-bold gap-2 shadow-2xl glow-blue">
                <Home className="h-4 w-4" />
                Înapoi la Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
