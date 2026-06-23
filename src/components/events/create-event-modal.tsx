"use client"

import * as React from "react"
import { useStore } from "@/lib/store"
import { X, Calendar, MapPin, Users, Package, Save, Plus, Trash2, ChevronRight, Info, Clock, Briefcase } from "lucide-react"
import { cn, getAvailableQuantityForPeriod } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export function CreateEventModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { team, inventory, events, addEvent } = useStore();
  const [showAllInventory, setShowAllInventory] = React.useState(false);
  const [formData, setFormData] = React.useState(() => {
    const tzOffset = (new Date()).getTimezoneOffset() * 60000;
    const today = new Date(Date.now() - tzOffset).toISOString().split('T')[0];
    return {
      title: "",
      client: "",
      location: "",
      description: "",
      startDate: `${today}T09:00`,
      endDate: `${today}T18:00`,
      status: "Planificat" as const,
      team: [] as string[],
      inventory: [] as { id: string; name: string; quantity: number }[]
    };
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.client) {
      toast.error("Vă rugăm să completați Titlul și Clientul.");
      return;
    }
    
    addEvent({
      ...formData,
      startDate: formData.startDate,
      endDate: formData.endDate,
    });
    
    toast.success("Evenimentul a fost creat cu succes!");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
      
      <form onSubmit={handleSubmit} className="relative w-full max-w-5xl glass-card border-white/5 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] animate-in zoom-in-95 duration-500">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 h-64 w-64 bg-primary/5 blur-[100px] -mr-20 -mt-20 pointer-events-none" />
        <div className="absolute bottom-0 left-0 h-64 w-64 bg-primary/5 blur-[100px] -ml-20 -mb-20 pointer-events-none" />

        <div className="p-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-1">
              <Plus className="h-4 w-4 text-primary" />
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary opacity-80">Nou Entry</p>
            </div>
            <h2 className="text-2xl font-black tracking-tighter text-glow-blue">Configurare Producție</h2>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose} className="h-10 w-10 rounded-xl bg-white/2 hover:bg-white/5 border border-white/5">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 relative z-10 custom-scrollbar">
          {/* Section: General Info */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3 ml-1">
                <Info className="h-4 w-4 text-primary" />
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Informații Generale</label>
              </div>
              <div className="space-y-4">
                <div className="group relative">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground opacity-30 transition-opacity group-focus-within:opacity-100">
                    <Briefcase className="h-full w-full" />
                  </div>
                  <input 
                    type="text" 
                    placeholder="Nume Eveniment (ex: Gala Xpert 2026)" 
                    className="w-full bg-white/3 border border-white/5 h-14 pl-12 pr-6 rounded-xl font-bold focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder:text-muted-foreground/30 text-sm"
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                  />
                </div>
                <div className="group relative">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground opacity-30 transition-opacity group-focus-within:opacity-100">
                    <Users className="h-full w-full" />
                  </div>
                  <input 
                    type="text" 
                    placeholder="Client / Organizator" 
                    className="w-full bg-white/3 border border-white/5 h-14 pl-12 pr-6 rounded-xl font-bold focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder:text-muted-foreground/30 text-sm"
                    value={formData.client}
                    onChange={e => setFormData({...formData, client: e.target.value})}
                  />
                </div>
                <div className="group relative">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground opacity-30 transition-opacity group-focus-within:opacity-100">
                    <MapPin className="h-full w-full" />
                  </div>
                  <input 
                    type="text" 
                    placeholder="Locație (ex: Complex Snagov)" 
                    className="w-full bg-white/3 border border-white/5 h-14 pl-12 pr-6 rounded-xl font-bold focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder:text-muted-foreground/30 text-sm"
                    value={formData.location}
                    onChange={e => setFormData({...formData, location: e.target.value})}
                  />
                </div>
                <div className="group relative">
                  <textarea 
                    placeholder="Note de producție / Descriere (ex: Acces tehnic prin poarta 2, necesar 63A)" 
                    className="w-full bg-white/3 border border-white/5 min-h-[120px] p-6 rounded-xl font-bold focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder:text-muted-foreground/30 text-sm resize-none"
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-3 ml-1">
                <Clock className="h-4 w-4 text-primary" />
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Programare / Timeline</label>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1.5 border border-white/5 p-4 rounded-xl bg-white/[0.02] group focus-within:border-primary/40 transition-all">
                  <span className="text-[8px] font-black uppercase text-muted-foreground/40 tracking-widest">Setup / Soundcheck Start</span>
                  <input 
                    type="datetime-local" 
                    className="w-full bg-transparent font-black text-base focus:outline-none text-foreground color-scheme-dark"
                    value={formData.startDate}
                    onChange={e => setFormData({...formData, startDate: e.target.value})}
                  />
                </div>
                <div className="space-y-1.5 border border-white/5 p-4 rounded-xl bg-white/[0.02] group focus-within:border-primary/40 transition-all">
                  <span className="text-[8px] font-black uppercase text-muted-foreground/40 tracking-widest">End Event / Loadout Finish</span>
                  <input 
                    type="datetime-local" 
                    className="w-full bg-transparent font-black text-base focus:outline-none text-foreground color-scheme-dark"
                    value={formData.endDate}
                    onChange={e => setFormData({...formData, endDate: e.target.value})}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Section: Team Allocation */}
          <section className="space-y-6">
            <div className="flex items-center justify-between ml-1">
              <div className="flex items-center gap-3">
                <Users className="h-4 w-4 text-primary" />
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Specialiști Alocați</label>
              </div>
              <p className="text-[9px] font-black uppercase text-primary/50 tracking-widest">{formData.team.length} selectați</p>
            </div>
            <div className="flex flex-wrap gap-4">
              {team.map(m => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    const isSelected = formData.team.includes(m.id);
                    setFormData({
                      ...formData,
                      team: isSelected ? formData.team.filter(id => id !== m.id) : [...formData.team, m.id]
                    });
                  }}
                  className={cn(
                    "group flex items-center gap-3 px-4 py-2 rounded-xl border transition-all duration-300",
                    formData.team.includes(m.id) 
                      ? "bg-primary border-primary text-black shadow-lg shadow-primary/20 scale-105" 
                      : "bg-white/3 border-white/5 text-muted-foreground hover:bg-white/5 hover:border-white/10"
                  )}
                >
                  {m.avatar ? (
                    <img src={m.avatar} className="h-7 w-7 rounded-full border border-slate-900 group-hover:scale-110 transition-transform" />
                  ) : (
                    <div className="h-7 w-7 rounded-full border border-slate-900 bg-white/10 flex items-center justify-center text-[8px] font-black group-hover:scale-110 transition-transform">
                      {m.name.charAt(0)}
                    </div>
                  )}
                  <span className="text-[11px] font-black tracking-tight">{m.name}</span>
                </button>
              ))}
              <Button type="button" variant="outline" className="h-10 rounded-xl border-white/5 border-dashed px-4 hover:bg-white/5 hover:text-primary transition-all group">
                <Plus className="h-4 w-4 mr-2 group-hover:rotate-90 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-widest">Căutare Globală</span>
              </Button>
            </div>
          </section>

          {/* Section: Equipment Requirement */}
          <section className="space-y-6">
            <div className="flex items-center justify-between ml-1">
              <div className="flex items-center gap-3">
                <Package className="h-4 w-4 text-primary" />
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Configurație Tehnică (Inventory)</label>
              </div>
              <Button type="button" variant="ghost" onClick={() => setShowAllInventory(!showAllInventory)} className="text-primary font-black text-[9px] uppercase tracking-widest hover:bg-primary/10 rounded-xl px-4 h-10">
                {showAllInventory ? "Ascunde" : "Explorer Inventar"} <ChevronRight className={cn("h-3 w-3 ml-2 transition-transform", showAllInventory && "rotate-90")} />
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(showAllInventory ? inventory : inventory.slice(0, 6)).map(item => {
                const allocated = formData.inventory.find(i => i.id === item.id);
                const isActive = (allocated?.quantity || 0) > 0;
                const availableQty = getAvailableQuantityForPeriod(item, events, formData.startDate, formData.endDate);
                
                return (
                  <div 
                    key={item.id} 
                    className={cn(
                      "flex items-center justify-between p-3 rounded-xl transition-all duration-300 border",
                      isActive ? "bg-white/5 border-primary/30 shadow-xl" : "bg-white/2 border-white/5 opacity-60 hover:opacity-100"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "h-10 w-10 rounded-lg flex items-center justify-center transition-colors",
                        isActive ? "bg-primary text-black" : "bg-white/2 text-muted-foreground"
                      )}>
                        <Package className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-black tracking-tight">{item.name}</p>
                        <p className="text-[8px] uppercase font-black text-muted-foreground/60">
                          {item.category} • <span className={availableQty === 0 ? "text-destructive" : "text-emerald-400"}>{availableQty}/{item.totalQuantity} disp.</span>
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                       <input 
                        type="number" 
                        min="0"
                        max={availableQty}
                        placeholder="0"
                        className={cn(
                          "w-16 bg-black/40 border border-white/10 rounded-xl h-10 text-center text-xs font-black transition-all focus:border-primary focus:ring-0",
                          isActive && "border-primary/40 text-primary"
                        )}
                        value={allocated?.quantity || ""}
                        onChange={(e) => {
                          let qty = parseInt(e.target.value) || 0;
                          if (qty > availableQty) {
                            qty = availableQty;
                            if (qty === 0) toast.error("Echipamentul nu este disponibil în această perioadă.");
                          }
                          if (qty > 0) {
                            setFormData({
                              ...formData,
                              inventory: allocated 
                                ? formData.inventory.map(i => i.id === item.id ? { ...i, quantity: qty } : i)
                                : [...formData.inventory, { id: item.id, name: item.name, quantity: qty }]
                            });
                          } else {
                            setFormData({
                              ...formData,
                              inventory: formData.inventory.filter(i => i.id !== item.id)
                            });
                          }
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="p-6 border-t border-white/5 bg-white/[0.02] flex items-center justify-end gap-4 relative z-10">
          <Button type="button" variant="ghost" onClick={onClose} className="h-11 rounded-xl font-black px-8 text-muted-foreground hover:bg-white/5 uppercase tracking-widest text-[10px] transition-all">
            Anulare Ops
          </Button>
          <Button type="submit" className="h-11 rounded-lg font-black px-10 gap-3 shadow-2xl glow-blue transition-all hover:scale-[1.02] active:scale-95 group text-xs">
            <Save className="h-4 w-4 transition-transform group-hover:scale-110" />
            Inițiază Evenimentul
          </Button>
        </div>
      </form>
    </div>
  );
}

