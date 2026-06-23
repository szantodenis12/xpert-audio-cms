"use client"

import * as React from "react"
import { useStore } from "@/lib/store"
import { XpertEvent, TeamMember, InventoryItem } from "@/lib/types"
import { 
  X, 
  Calendar, 
  MapPin, 
  Users, 
  Package, 
  FileText, 
  Download,
  Trash2,
  Save,
  Clock,
  Plus,
  ShieldCheck,
  ChevronRight,
  Info,
  Pencil,
  Check
} from "lucide-react"
import { cn, formatDate, formatTime, getAvailableQuantityForPeriod } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { exportClientSummary, exportTechnicalLoadout } from "@/lib/pdf-export"
import { toast } from "sonner"

interface EventModalProps {
  event: XpertEvent | null;
  isOpen: boolean;
  onClose: () => void;
  readOnly?: boolean;
}

export function EventModal({ event: propEvent, isOpen, onClose, readOnly = false }: EventModalProps) {
  const { events, team, inventory, isAdmin: storeIsAdmin, updateEvent, deleteEvent } = useStore();
  const event = events.find(e => e.id === propEvent?.id) || propEvent;
  const isAdmin = storeIsAdmin && !readOnly;
  const [activeTab, setActiveTab] = React.useState<'info' | 'team' | 'inventory'>('info');
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [showResourceSelector, setShowResourceSelector] = React.useState(false);
  const [isEditingDescription, setIsEditingDescription] = React.useState(false);
  const [tempDescription, setTempDescription] = React.useState("");

  React.useEffect(() => {
    if (event) {
      setTempDescription(event.description || "");
    }
  }, [event]);

  if (!isOpen || !event) return null;

  const handleExportClient = () => {
    try {
      exportClientSummary(event);
      toast.success("Sumar Client exportat cu succes!");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Eroare la generarea PDF-ului. Verificați titlul evenimentului.");
    }
  };

  const handleExportTechnical = () => {
    try {
      exportTechnicalLoadout(event, team);
      toast.success("Load-out Tehnic exportat cu succes!");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Eroare la generarea fișei tehnice.");
    }
  };

  const handleUpdateStatus = async (status: string) => {
    if (!isAdmin) return;
    try {
      await updateEvent(event.id, { status: status as XpertEvent['status'] });
      toast.success(`Status actualizat la: ${status}`);
    } catch (error) {
      toast.error("Eroare la actualizarea statusului.");
    }
  };

  const handleDelete = async () => {
    if (!isAdmin) return;
    if (!confirm("Sigur doriți să ștergeți acest eveniment? Această acțiune este ireversibilă.")) return;
    
    setIsDeleting(true);
    try {
      await deleteEvent(event.id);
      toast.success("Evenimentul a fost șters.");
      onClose();
    } catch (error) {
      toast.error("Eroare la ștergerea evenimentului.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = () => {
    toast.success("Schimbările au fost sincronizate în cloud.");
    onClose();
  };
  
  const handleRemoveTeamMember = async (memberId: string) => {
    if (!isAdmin) return;
    try {
      const updatedTeam = event.team.filter(id => id !== memberId);
      await updateEvent(event.id, { team: updatedTeam });
      toast.success("Membru eliminat din eveniment.");
    } catch (error) {
      toast.error("Eroare la actualizarea echipei.");
    }
  };

  const handleRemoveInventoryItem = async (itemId: string) => {
    if (!isAdmin) return;
    try {
      const updatedInventory = event.inventory.filter(i => i.id !== itemId);
      await updateEvent(event.id, { inventory: updatedInventory });
      toast.success("Echipament eliminat din eveniment.");
    } catch (error) {
      toast.error("Eroare la actualizarea inventarului.");
    }
  };

  const handleAddTeamMember = async (memberId: string) => {
    if (!isAdmin || event.team.includes(memberId)) return;
    try {
      const updatedTeam = [...event.team, memberId];
      await updateEvent(event.id, { team: updatedTeam });
      toast.success("Tehnician adăugat la eveniment.");
    } catch (error) {
      toast.error("Eroare la adăugarea în echipă.");
    }
  };

  const handleAddInventoryItem = async (item: InventoryItem) => {
    if (!isAdmin) return;
    try {
      const availableQty = getAvailableQuantityForPeriod(item, events, event.startDate, event.endDate, event.id);
      const existing = event.inventory.find(i => i.id === item.id);
      
      if (existing && existing.quantity >= availableQty) {
        toast.error(`Doar ${availableQty} buc. disponibile în această perioadă.`);
        return;
      }
      if (!existing && availableQty < 1) {
        toast.error("Echipamentul nu este disponibil în această perioadă.");
        return;
      }

      let updatedInventory;
      if (existing) {
        updatedInventory = event.inventory.map(i => 
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      } else {
        updatedInventory = [...event.inventory, { id: item.id, name: item.name, quantity: 1 }];
      }
      await updateEvent(event.id, { inventory: updatedInventory });
      toast.success(`${item.name} adăugat.`);
    } catch (error) {
      toast.error("Eroare la modificarea inventarului.");
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-8 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative w-full h-full md:h-auto md:max-w-5xl md:glass-card md:rounded-3xl border-transparent md:border-white/5 bg-slate-950 md:bg-transparent glow-blue overflow-hidden flex flex-col md:max-h-[95vh] shadow-[0_0_100px_rgba(0,191,255,0.1)]">
        {/* Premium Header */}
        <div className="p-4 md:p-6 border-b border-white/5 bg-white/2 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          
          <div className="flex items-center gap-3 md:gap-6 relative z-10 w-full md:w-auto">
            <div className="h-10 w-10 md:h-12 md:w-12 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl glow-blue group transition-all">
              <Calendar className="h-5 w-5 md:h-6 md:w-6 text-primary group-hover:scale-110 transition-transform" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-1">
                <span className="text-[7px] md:text-[10px] font-black text-primary uppercase tracking-[0.3em] bg-primary/10 px-2 md:px-3 py-0.5 md:py-1 rounded-full border border-primary/20">Eveniment</span>
                {isAdmin && (
                  <span className="flex items-center gap-1 text-[7px] md:text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] bg-emerald-400/10 px-2 md:px-3 py-0.5 md:py-1 rounded-full border border-emerald-400/20">
                    <ShieldCheck className="h-2 w-2 md:h-3 md:w-3" /> Mod Admin
                  </span>
                )}
              </div>
              <h2 className="text-base md:text-xl font-black tracking-tighter text-glow-blue break-words leading-tight">{event.title}</h2>
              <p className="text-[10px] md:text-sm font-bold text-muted-foreground uppercase tracking-widest opacity-60 flex items-center gap-1.5 md:gap-2 truncate">
                {event.client} <ChevronRight className="h-2.5 w-2.5 md:h-3 md:w-3 opacity-30" /> {event.location}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="md:hidden rounded-full h-9 w-9 hover:bg-white/5 hover:text-destructive shrink-0">
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-3 md:gap-4 relative z-10 w-full md:w-auto justify-between md:justify-end">
            <div className="flex items-center bg-white/5 border border-white/10 rounded-xl md:rounded-2xl p-1 backdrop-blur-xl w-full md:w-auto">
              {['info', 'team', 'inventory'].map((tab) => (
                <Button 
                  key={tab}
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setActiveTab(tab as 'info' | 'team' | 'inventory')}
                  className={cn(
                    "rounded-lg md:rounded-xl px-4 md:px-6 h-8 md:h-10 font-black text-[9px] md:text-sm uppercase tracking-wider md:tracking-normal flex-1 md:flex-none transition-all",
                    activeTab === tab ? "bg-primary text-white shadow-lg glow-blue hover:bg-primary" : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                  )}
                >
                  {tab === 'info' ? 'Info' : tab === 'team' ? 'Echipă' : 'Stoc'}
                </Button>
              ))}
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="hidden md:flex rounded-full h-10 w-10 hover:bg-white/5 hover:text-destructive group transition-all">
              <X className="h-5 w-5 group-hover:rotate-90 transition-transform" />
            </Button>
          </div>
        </div>

        {/* Premium Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-none bg-slate-950/20">
          {activeTab === 'info' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="lg:col-span-7 space-y-8">
                <section className="space-y-4 md:space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-primary glow-blue" />
                    <h3 className="text-[10px] md:text-sm font-black uppercase tracking-[0.2em] text-primary">Detalii Logistice</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6">
                    <div className="bg-white/3 p-4 md:p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-all group">
                      <div className="flex items-center gap-3 text-muted-foreground text-[8px] md:text-[10px] font-black mb-2 md:mb-3 uppercase tracking-widest opacity-60">
                        <Calendar className="h-3 w-3 md:h-4 md:w-4 text-primary" />
                        Data Eveniment
                      </div>
                      <p className="font-black text-lg md:text-xl tracking-tighter group-hover:text-primary transition-colors">{formatDate(event.startDate)}</p>
                    </div>
                    <div className="bg-white/3 p-4 md:p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-all group">
                      <div className="flex items-center gap-3 text-muted-foreground text-[8px] md:text-[10px] font-black mb-2 md:mb-3 uppercase tracking-widest opacity-60">
                        <Clock className="h-3 w-3 md:h-4 md:w-4 text-primary" />
                        Interval Orar
                      </div>
                      <p className="font-black text-lg md:text-xl tracking-tighter group-hover:text-primary transition-colors">
                        {formatTime(event.startDate)} <span className="opacity-20 mx-1">—</span> {formatTime(event.endDate)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="bg-white/3 p-4 md:p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-all group">
                    <div className="flex items-center gap-3 text-muted-foreground text-[8px] md:text-[10px] font-black mb-2 md:mb-3 uppercase tracking-widest opacity-60">
                      <MapPin className="h-3 w-3 md:h-4 md:w-4 text-primary" />
                      Locația Desfășurării
                    </div>
                    <p className="font-black text-lg md:text-xl tracking-tighter group-hover:text-primary transition-colors">{event.location}</p>
                    <p className="text-[8px] md:text-[10px] text-muted-foreground font-bold mt-2 opacity-60 italic">Verifică accesul tehnic pentru camioane și sursa de curent.</p>
                  </div>
                </section>

                <section className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-2 rounded-full bg-primary glow-blue" />
                      <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary">Sarcini & Note Producție</h3>
                    </div>
                    {isAdmin && !readOnly && !isEditingDescription && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => setIsEditingDescription(true)}
                        className="h-8 rounded-lg font-black text-[9px] uppercase tracking-widest gap-2 hover:bg-white/5"
                      >
                        <Pencil className="h-3 w-3" /> Modifică
                      </Button>
                    )}
                  </div>
                  <div className="bg-white/2 p-6 rounded-2xl border border-white/5 min-h-[150px] relative overflow-hidden border-dashed group transition-all">
                    <Info className="absolute -top-10 -right-10 h-32 w-32 text-primary/5 rotate-12" />
                    
                    {isEditingDescription ? (
                      <div className="space-y-4 relative z-10 animate-in fade-in duration-300">
                        <textarea 
                          className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-sm font-bold min-h-[120px] focus:outline-none focus:ring-1 focus:ring-primary transition-all resize-none"
                          value={tempDescription}
                          onChange={(e) => setTempDescription(e.target.value)}
                          placeholder="Adaugă note de producție aici..."
                        />
                        <div className="flex items-center gap-2 justify-end">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => {
                              setIsEditingDescription(false);
                              setTempDescription(event?.description || "");
                            }}
                            className="h-9 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest"
                          >
                            Anulează
                          </Button>
                          <Button 
                            size="sm" 
                            onClick={async () => {
                              if (!event) return;
                              try {
                                await updateEvent(event.id, { description: tempDescription });
                                setIsEditingDescription(false);
                                toast.success("Notă salvată!");
                              } catch (e) {
                                toast.error("Eroare la salvare.");
                              }
                            }}
                            className="h-9 px-6 rounded-xl text-[10px] font-black uppercase tracking-widest glow-blue"
                          >
                            <Check className="h-3.5 w-3.5 mr-2" /> Salvează
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground font-medium leading-relaxed italic relative z-10">
                        {event.description || "Nicio descriere adăugată de administrator."}
                      </p>
                    )}
                  </div>
                </section>
              </div>

              <div className="lg:col-span-5 space-y-8">
                <section className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-primary glow-blue" />
                    <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary">Centru de Comandă</h3>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    <Button onClick={handleExportClient} className="h-14 md:h-16 rounded-xl font-black text-base gap-3 shadow-xl glow-blue border border-white/10 relative overflow-hidden group">
                      <Download className="h-4 w-4 md:h-5 md:w-5 transition-all group-hover:-translate-y-1" />
                      <div className="text-left">
                        <p className="text-xs md:text-sm">Sumar Client</p>
                        <p className="text-[8px] md:text-[9px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">Export PDF profesional</p>
                      </div>
                      <ChevronRight className="ml-auto h-3 w-3 md:h-4 md:w-4 opacity-40 group-hover:translate-x-1 transition-transform" />
                    </Button>
                    <Button onClick={handleExportTechnical} variant="secondary" className="h-14 md:h-16 rounded-xl font-black text-base gap-3 bg-white/5 border border-white/10 hover:bg-white/10 transition-all group">
                      <FileText className="h-4 w-4 md:h-5 md:w-5 transition-all group-hover:scale-110" />
                      <div className="text-left">
                        <p className="text-xs md:text-sm">Load-out Tehnic</p>
                        <p className="text-[8px] md:text-[9px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">Documentație echipă</p>
                      </div>
                      <ChevronRight className="ml-auto h-3 w-3 md:h-4 md:w-4 opacity-40 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </section>

                <section className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-primary glow-blue" />
                    <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary">Status Operațional</h3>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {['Planificat', 'Confirmat', 'În desfășurare', 'Finalizat', 'Anulat'].map((s) => (
                        <Button 
                          key={s}
                          disabled={!isAdmin}
                           onClick={() => handleUpdateStatus(s)}
                          variant={event.status === s ? 'default' : 'outline'}
                          className={cn(
                            "rounded-lg font-bold h-10 px-4 text-xs transition-all border-white/10",
                            event.status === s && "shadow-xl glow-blue",
                            event.status === s && (s === 'În desfășurare' || s === 'Confirmat') && "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20 glow-emerald",
                            !isAdmin && "opacity-50 cursor-not-allowed"
                          )}
                        >
                          {s}
                        </Button>
                    ))}
                  </div>
                  {!isAdmin && (
                    <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest flex items-center gap-2">
                       Doar administratorii pot modifica statusul.
                    </p>
                  )}
                </section>
              </div>
            </div>
          )}

          {activeTab === 'team' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary glow-blue" />
                  <h3 className="text-[10px] md:text-sm font-black uppercase tracking-[0.2em] text-primary">Echipa Alocată</h3>
                </div>
                {isAdmin && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowResourceSelector(!showResourceSelector)}
                    className="h-9 md:h-10 rounded-xl font-bold gap-2 border-white/10 hover:bg-white/5 w-full sm:w-auto"
                  >
                    <Plus className={cn("h-4 w-4 transition-transform", showResourceSelector && "rotate-45")} /> 
                    {showResourceSelector ? "Închide Selector" : "Adaugă Membru"}
                  </Button>
                )}
              </div>
              
              {showResourceSelector && isAdmin && (
                <div className="bg-white/3 border border-white/5 rounded-2xl md:rounded-3xl p-4 md:p-6 grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 md:gap-4 animate-in slide-in-from-top-4 duration-300">
                  {team.filter(m => !event.team.includes(m.id)).map(member => (
                    <button 
                      key={member.id}
                      onClick={() => handleAddTeamMember(member.id)}
                      className="group flex flex-col items-center gap-1.5 md:gap-2 p-2 md:p-3 rounded-lg md:rounded-2xl bg-white/2 border border-white/5 hover:border-primary/50 hover:bg-primary/10 transition-all"
                    >
                      <div className="h-8 w-8 md:h-10 md:w-10 rounded-lg md:rounded-xl bg-white/5 flex items-center justify-center text-[10px] md:text-xs font-black group-hover:scale-110 transition-transform">
                        {member.name.charAt(0)}
                      </div>
                      <span className="text-[8px] md:text-[10px] font-bold truncate w-full text-center">{member.name}</span>
                    </button>
                  ))}
                  {team.filter(m => !event.team.includes(m.id)).length === 0 && (
                    <p className="col-span-full text-center text-[8px] md:text-[10px] uppercase font-black text-muted-foreground py-2 md:py-4">Toți membrii echipei sunt deja alocați.</p>
                  )}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
                {team.filter(m => event.team.includes(m.id)).map(member => (
                  <div key={member.id} className="group flex items-center gap-3 md:gap-4 glass-card p-3 md:p-4 rounded-xl md:rounded-2xl border-white/5 hover:border-primary/20 transition-all hover:scale-[1.02] relative">
                    <div className="relative">
                      <div className="h-10 w-10 md:h-12 md:w-12 rounded-lg md:rounded-xl bg-primary/20 border-2 border-white/10 flex items-center justify-center text-xs md:text-base font-black group-hover:border-primary transition-all">
                        {member.name.charAt(0)}
                      </div>
                      <div className="absolute -bottom-1 -right-1 h-2.5 w-2.5 md:h-3 md:w-3 rounded-full bg-emerald-500 border-2 border-slate-950" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-black text-[11px] md:text-sm tracking-tight truncate">{member.name}</p>
                      <p className="text-[8px] md:text-[9px] font-extrabold uppercase tracking-[0.2em] text-primary/80 mb-0.5">{member.role}</p>
                      <p className="text-[8px] md:text-[9px] text-muted-foreground font-bold opacity-60 truncate">{member.phone}</p>
                    </div>
                    {isAdmin && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleRemoveTeamMember(member.id)}
                        className="h-7 w-7 rounded-lg group-hover:bg-destructive/10 group-hover:text-destructive md:opacity-0 md:group-hover:opacity-100 transition-all"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary glow-blue" />
                  <h3 className="text-[10px] md:text-sm font-black uppercase tracking-[0.2em] text-primary">Load-out Echipament</h3>
                </div>
                {isAdmin && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowResourceSelector(!showResourceSelector)}
                    className="h-9 md:h-10 rounded-xl font-bold gap-2 border-white/10 hover:bg-white/5 w-full sm:w-auto"
                  >
                    <Package className="h-4 w-4" /> {showResourceSelector ? "Închide" : "Adaugă Inventar"}
                  </Button>
                )}
              </div>

              {showResourceSelector && isAdmin && (
                <div className="bg-white/3 border border-white/5 rounded-3xl p-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-in slide-in-from-top-4 duration-300">
                  {inventory.map(item => {
                    const availableQty = getAvailableQuantityForPeriod(item, events, event.startDate, event.endDate, event.id);
                    return (
                    <button 
                      key={item.id}
                      onClick={() => handleAddInventoryItem(item)}
                      className="group flex flex-col items-start p-4 rounded-2xl bg-white/2 border border-white/5 hover:border-primary/50 hover:bg-primary/10 transition-all text-left"
                    >
                      <div className="flex items-center gap-3 w-full justify-between">
                        <div className="flex items-center gap-3">
                          <Package className="h-4 w-4 text-primary" />
                          <span className="text-xs font-bold truncate max-w-[100px]">{item.name}</span>
                        </div>
                        <Plus className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <span className={cn("text-[9px] uppercase font-black mt-2", availableQty === 0 ? "text-destructive" : "text-emerald-400")}>
                        {availableQty}/{item.totalQuantity} disp.
                      </span>
                    </button>
                    );
                  })}
                </div>
              )}
              <div className="glass-card rounded-2xl overflow-hidden border-white/5 overflow-x-auto">
                <table className="w-full text-left min-w-[300px]">
                  <thead className="bg-white/5 border-b border-white/5">
                    <tr>
                      <th className="px-3 md:px-10 py-3 md:py-6 text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Articol</th>
                      <th className="px-3 md:px-10 py-3 md:py-6 text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Cant.</th>
                      {isAdmin && <th className="px-3 md:px-10 py-3 md:py-6 text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground text-right">Acțiuni</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {event.inventory.map(item => {
                      const fullItem = inventory.find(i => i.id === item.id);
                      const availableQty = fullItem ? getAvailableQuantityForPeriod(fullItem, events, event.startDate, event.endDate, event.id) : 0;
                      return (
                      <tr key={item.id} className="group hover:bg-white/2 transition-all">
                        <td className="px-3 md:px-6 py-2 md:py-4">
                          <div className="flex items-center gap-2 md:gap-4">
                            <div className="h-8 w-8 md:h-10 md:w-10 rounded-lg md:rounded-xl bg-white/5 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                              <Package className="h-3 w-3 md:h-5 md:w-5" />
                            </div>
                            <p className="font-bold tracking-tight text-xs md:text-lg truncate max-w-[120px] md:max-w-none">{item.name}</p>
                          </div>
                        </td>
                        <td className="px-3 md:px-6 py-2 md:py-4">
                          <div className="flex items-center gap-2">
                            <input 
                              type="number" 
                              min="1"
                              max={availableQty}
                              className={cn(
                                "w-16 bg-black/40 border border-white/10 rounded-xl h-8 md:h-10 text-center text-xs md:text-sm font-black focus:border-primary focus:ring-0 transition-all text-primary",
                                !isAdmin && "opacity-50 cursor-not-allowed"
                              )}
                              value={item.quantity}
                              disabled={!isAdmin}
                              onChange={async (e) => {
                                let qty = parseInt(e.target.value) || 1;
                                if (qty > availableQty) {
                                  qty = availableQty;
                                  toast.error(`Doar ${availableQty} buc. disponibile.`);
                                }
                                if (!isAdmin || !event) return;
                                const updatedInventory = event.inventory.map(i => 
                                  i.id === item.id ? { ...i, quantity: qty } : i
                                );
                                await updateEvent(event.id, { inventory: updatedInventory });
                              }}
                            />
                            <span className="text-[7px] md:text-[8px] uppercase font-bold text-muted-foreground opacity-60">buc.</span>
                          </div>
                        </td>
                        {isAdmin && (
                          <td className="px-3 md:px-6 py-2 md:py-4 text-right">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleRemoveInventoryItem(item.id)}
                              className="rounded-full h-8 w-8 md:h-10 md:w-10 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"
                            >
                              <Trash2 className="h-3 w-3 md:h-4 md:w-4" />
                            </Button>
                          </td>
                        )}
                      </tr>
                      );
                    })}
                    {event.inventory.length === 0 && (
                      <tr>
                        <td colSpan={3} className="px-10 py-20 text-center text-muted-foreground font-bold italic">
                          Nu au fost alocate echipamente pentru acest eveniment.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Premium Footer */}
        <div className="p-4 md:p-6 border-t border-white/5 bg-white/2 flex flex-col sm:flex-row items-center justify-between gap-3 relative">
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
          
          {isAdmin ? (
            <>
              <Button 
                variant="ghost" 
                onClick={handleDelete}
                disabled={isDeleting}
                className="h-10 md:h-11 rounded-xl font-black px-4 md:px-6 gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive border border-transparent hover:border-destructive/20 transition-all text-[10px] md:text-xs w-full sm:w-auto order-2 sm:order-1"
              >
                <Trash2 className="h-3.5 w-3.5 md:h-4 md:w-4" />
                {isDeleting ? "Se șterge..." : "Șterge Eveniment"}
              </Button>
              <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto order-1 sm:order-2">
                <Button variant="ghost" onClick={onClose} className="h-10 md:h-11 rounded-xl font-black px-4 md:px-6 hover:bg-white/5 border border-white/10 text-[10px] md:text-xs flex-1 sm:flex-none">Închide</Button>
                <Button 
                  onClick={handleSave}
                  className="h-10 md:h-11 rounded-xl font-black px-6 md:px-8 gap-2 bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-95 text-[10px] md:text-xs flex-1 sm:flex-none"
                >
                  <Save className="h-3.5 w-3.5 md:h-4 md:w-4" />
                  Confirmă
                </Button>
              </div>
            </>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-between w-full gap-3">
              <div className="flex items-center gap-3 md:gap-4 text-muted-foreground w-full sm:w-auto">
                <div className="h-8 w-8 md:h-10 md:w-10 rounded-lg md:rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                  <Info className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                </div>
                <p className="text-[10px] md:text-xs font-bold italic opacity-70">Mod vizualizare activat. Schimbările nu se salvează.</p>
              </div>
              <Button onClick={onClose} className="h-10 md:h-11 rounded-xl font-black px-6 md:px-8 bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-[11px] md:text-xs w-full sm:w-auto">
                Am înțeles
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

