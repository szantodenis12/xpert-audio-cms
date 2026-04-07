"use client"

import * as React from "react"
import { useStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { 
  ShieldAlert, 
  Trash2, 
  Database, 
  Settings as SettingsIcon,
  CheckCircle2,
  AlertCircle
} from "lucide-react"
import { toast } from "sonner"

export default function SettingsPage() {
  const { isAdmin, clearAllData } = useStore();
  const [isClearing, setIsClearing] = React.useState(false);

  const handleReset = async () => {
    if (!confirm("Ești sigur că vrei să ștergi TOATE datele? Această acțiune este ireversibilă și va lăsa platforma goală.")) {
      return;
    }

    setIsClearing(true);
    try {
      await clearAllData();
      toast.success("Platformă resetată cu succes. Toate datele mock au fost eliminate.");
    } catch (error) {
      toast.error("Eroare la resetarea platformei.");
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between border-b border-white/5 pb-8">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
            <SettingsIcon className="h-8 w-8 text-primary" />
            Setări Sistem
          </h1>
          <p className="text-muted-foreground font-medium text-sm">Gestionarea configurației și a integrității datelor pentru Xpert Audio.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          {/* General Info Card */}
          <div className="glass-card border-white/5 p-8 rounded-3xl space-y-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" />
              Informații Bază de Date
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white/2 rounded-2xl p-6 border border-white/5 space-y-2">
                <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Sursă Date</p>
                <div className="flex items-center gap-2">
                  <p className="text-lg font-bold">Cloud Firestore</p>
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                </div>
              </div>
              <div className="bg-white/2 rounded-2xl p-6 border border-white/5 space-y-2">
                <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Stare Sincronizare</p>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  <p className="text-lg font-bold">Activă (Real-time)</p>
                </div>
              </div>
            </div>
          </div>

          {!isAdmin && (
            <div className="bg-primary/5 border border-primary/20 rounded-3xl p-8 flex items-start gap-6">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 flex-shrink-0">
                <ShieldAlert className="h-6 w-6 text-primary" />
              </div>
              <div className="space-y-2">
                <h4 className="text-lg font-bold">Acces Restricționat</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Aveți nevoie de privilegii de administrator pentru a accesa setările avansate ale sistemului și opțiunile de mentenanță. Vă rugăm să vă conectați folosind butonul din partea de jos a meniului lateral.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar/Danger Zone */}
        <div className="space-y-6">
          <div className="glass-card border-destructive/20 bg-destructive/5 p-8 rounded-3xl space-y-6">
            <div className="space-y-2 text-center pb-2">
              <div className="h-14 w-14 rounded-2xl bg-destructive/10 flex items-center justify-center border border-destructive/20 mx-auto shadow-[0_0_20px_rgba(239,68,68,0.1)]">
                <ShieldAlert className="h-7 w-7 text-destructive" />
              </div>
              <h3 className="text-xl font-bold text-destructive">Danger Zone</h3>
              <p className="text-[10px] text-destructive/60 uppercase font-black tracking-widest">Acțiuni Ireversibile</p>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-black/20 border border-white/5 space-y-2">
                <div className="flex items-center gap-2 text-destructive font-black text-xs uppercase italic">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Atenție
                </div>
                <p className="text-[11px] text-muted-foreground leading-tight">
                  Ștergerea datelor mock va elimina definitiv toate evenimentele, membrii echipei și obiectele din inventar din baza de date.
                </p>
              </div>

              <Button 
                variant="destructive" 
                className="w-full h-14 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-destructive/10 disabled:opacity-50"
                disabled={!isAdmin || isClearing}
                onClick={handleReset}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {isClearing ? "Se resetează..." : "Resetare Platformă"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
