"use client"

import * as React from "react"
import { useStore } from "@/lib/store"
import { X, UserPlus, Save, Phone, Briefcase, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export function AddMemberModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { addMember } = useStore();
  const [loading, setLoading] = React.useState(false);
  const [formData, setFormData] = React.useState({
    name: "",
    role: "",
    phone: "",
    status: "Activ" as const
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.role) {
      toast.error("Vă rugăm să completați Numele și Rolul.");
      return;
    }

    setLoading(true);
    try {
      await addMember(formData);
      
      toast.success(`${formData.name} a fost înrolat cu succes!`);
      setFormData({ name: "", role: "", phone: "", status: "Activ" });
      onClose();
    } catch (error) {
      console.error("Error adding member:", error);
      toast.error("Eroare la salvarea datelor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
      
      <form onSubmit={handleSubmit} className="relative w-full max-w-md glass-card border-white/5 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
        <div className="absolute top-0 right-0 h-32 w-32 bg-primary/5 blur-3xl pointer-events-none" />
        
        <div className="p-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-xl font-black tracking-tighter text-glow-blue flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" />
              Recrutare Specialist
            </h2>
            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Protocol Resurse Umane</p>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 rounded-lg">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-1">Nume Complet</label>
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40 group-focus-within:text-primary transition-colors">
                <ShieldCheck className="h-full w-full" />
              </div>
              <input 
                autoFocus
                type="text" 
                required
                placeholder="Ex: Alexandru Popescu" 
                className="w-full bg-white/3 border border-white/5 h-12 pl-12 pr-5 rounded-xl font-bold focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder:text-muted-foreground/30 text-sm"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-1">Rol / Specializare</label>
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40 group-focus-within:text-primary transition-colors">
                <Briefcase className="h-full w-full" />
              </div>
              <input 
                type="text" 
                required
                placeholder="Ex: Inginer Sunet / Light Designer" 
                className="w-full bg-white/3 border border-white/5 h-12 pl-12 pr-5 rounded-xl font-bold focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder:text-muted-foreground/30 text-sm"
                value={formData.role}
                onChange={e => setFormData({...formData, role: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-1">Telefon Contact</label>
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40 group-focus-within:text-primary transition-colors">
                <Phone className="h-full w-full" />
              </div>
              <input 
                type="tel" 
                placeholder="Ex: 0722 000 000" 
                className="w-full bg-white/3 border border-white/5 h-12 pl-12 pr-5 rounded-xl font-bold focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder:text-muted-foreground/30 text-sm"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-white/5 bg-white/[0.02] flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" onClick={onClose} className="text-[10px] font-black uppercase tracking-widest h-11 px-6 rounded-xl">
            Abandonează
          </Button>
          <Button 
            type="submit" 
            disabled={loading}
            className="h-11 px-8 rounded-xl font-black uppercase tracking-widest text-[10px] glow-blue gap-2"
          >
            {loading ? "Se salvează..." : (
              <>
                <Save className="h-3.5 w-3.5" />
                Înrolează Membru
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
