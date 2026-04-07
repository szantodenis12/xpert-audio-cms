"use client"

import * as React from "react"
import { useStore } from "@/lib/store"
import { Trash2, Plus, ChevronRight, Search, Package, TrendingUp, Zap, Speaker, Lightbulb, Tv, Warehouse, BoxSelect, AlertCircle, Settings2, Layers, ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { AddItemModal } from "@/components/inventory/add-item-modal"
import { toast } from "sonner"

const categoryIcons: Record<string, React.ElementType> = {
  'Sunet': Speaker,
  'Lumini': Lightbulb,
  'Ecrane LED': Tv,
  'Scenă & Structură': Warehouse,
  'Cablu & Accesorii': BoxSelect,
  'Altele': Package
};

export default function InventoryPage() {
  const { inventory, isAdmin, deleteInventory } = useStore();
  const [search, setSearch] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState("Toate");
  const [filterStatus, setFilterStatus] = React.useState("Toate");
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState<string | null>(null);

  const filteredInventory = inventory.filter(i => {
    const matchesSearch = i.name.toLowerCase().includes(search.toLowerCase()) || 
                         i.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "Toate" || i.category === selectedCategory;
    const matchesStatus = filterStatus === "Toate" || 
                         (filterStatus === "Disponibil" && i.availableQuantity > 0) ||
                         (filterStatus === "În Producție" && i.inUseQuantity > 0);
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Sunteți sigur că doriți să eliminați ${name} din inventarul Xpert?`)) {
      setIsDeleting(id);
      try {
        await deleteInventory(id);
        toast.success(`${name} a fost eliminat.`);
      } catch (error) {
        toast.error("Eroare la eliminarea din bază.");
      } finally {
        setIsDeleting(null);
      }
    }
  };

  const stats = [
    { label: 'Echipamente Totale', value: inventory.reduce((acc, i) => acc + i.totalQuantity, 0), icon: Package, color: 'text-primary', glow: 'shadow-primary/20' },
    { label: 'În Producție', value: inventory.reduce((acc, i) => acc + i.inUseQuantity, 0), icon: TrendingUp, color: 'text-emerald-400', glow: 'shadow-emerald-400/20' },
    { label: 'Disponibil Acum', value: inventory.reduce((acc, i) => acc + i.availableQuantity, 0), icon: Zap, color: 'text-orange-400', glow: 'shadow-orange-400/20' },
  ];

  return (
    <div className="p-4 lg:p-12 space-y-8 lg:space-y-16 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 relative">
        <div className="space-y-3 lg:space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-1 bg-primary w-12 rounded-full glow-blue" />
            <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.4em] text-primary opacity-80">Logistica</p>
          </div>
          <h1 className="text-xl lg:text-6xl font-black tracking-tighter text-glow-blue leading-none">Inventar Global</h1>
          <p className="text-[10px] lg:text-sm text-muted-foreground font-bold flex items-center gap-2 opacity-60">
            Gestionare logistică <ChevronRight className="h-3 w-3" /> Depozit
          </p>
        </div>
        
        {isAdmin && (
          <Button 
            size="lg" 
            onClick={() => setIsAddModalOpen(true)}
            className="h-10 lg:h-16 px-5 lg:px-10 rounded-xl lg:rounded-2xl text-xs lg:text-md font-black gap-2 lg:gap-4 shadow-2xl glow-blue transition-all hover:scale-[1.02] active:scale-95 group"
          >
            <Plus className="h-4 w-4 lg:h-6 lg:w-6 transition-transform group-hover:rotate-90" />
            Adaugă
          </Button>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 lg:gap-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="glass-card rounded-2xl lg:rounded-[2.5rem] p-4 lg:p-10 border-white/5 hover:border-white/10 transition-all group relative overflow-hidden">
            <div className={`absolute top-0 right-0 h-24 w-24 lg:h-32 lg:w-32 ${stat.color} opacity-5 blur-[60px] -mr-6 -mt-6 lg:-mr-10 lg:-mt-10`} />
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-[8px] lg:text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-1 lg:mb-4 opacity-60">{stat.label}</p>
                <p className={cn("text-2xl lg:text-6xl font-black tabular-nums tracking-tighter", stat.color)}>{stat.value}</p>
              </div>
              <div className={cn("h-10 w-10 lg:h-20 lg:w-20 rounded-xl lg:rounded-[2rem] bg-white/2 border border-white/5 flex items-center justify-center shadow-2xl transition-all group-hover:scale-110", stat.glow)}>
                {stat.label === 'În Producție' ? <TrendingUp className={cn("h-5 w-5 lg:h-10 lg:w-10", stat.color)} /> : <stat.icon className={cn("h-5 w-5 lg:h-10 lg:w-10", stat.color)} />}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-center justify-between mt-8">
        <div className="relative w-full lg:w-[400px] group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Caută..." 
            className="w-full bg-white/3 border border-white/5 h-10 lg:h-14 pl-10 pr-6 rounded-xl lg:rounded-2xl text-xs focus:ring-2 focus:ring-primary focus:outline-none font-bold transition-all placeholder:opacity-50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 no-scrollbar w-full lg:w-auto">
          {['Toate', ...Object.keys(categoryIcons)].map((cat) => (
            <Button 
              key={cat}
              variant={selectedCategory === cat ? "default" : "outline"}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "h-10 px-4 rounded-xl font-black transition-all border-white/10 text-[10px] lg:text-xs uppercase tracking-widest shrink-0 whitespace-nowrap",
                selectedCategory === cat ? "glow-blue shadow-lg" : "hover:bg-white/5 opacity-60"
              )}
            >
              {cat}
            </Button>
          ))}
        </div>
        
        <div className="flex items-center gap-3 shrink-0 w-full lg:w-auto">
          <Button 
            variant="outline" 
            onClick={() => setFilterStatus(prev => prev === "Toate" ? "Disponibil" : prev === "Disponibil" ? "În Producție" : "Toate")}
            className={cn(
              "h-10 lg:h-14 px-5 lg:px-8 rounded-xl lg:rounded-2xl gap-2 font-black border-white/10 hover:bg-white/5 transition-all text-[9px] lg:text-xs uppercase tracking-widest flex-1 lg:flex-none",
              filterStatus !== "Toate" && "border-primary/50 bg-primary/5"
            )}
          >
            <Settings2 className={cn("h-4 w-4 lg:h-5 lg:w-5", filterStatus !== "Toate" ? "text-primary" : "text-muted-foreground")} />
            {filterStatus === "Toate" ? "Filtre" : filterStatus}
          </Button>
        </div>
      </div>

      <div className="glass-card rounded-2xl lg:rounded-[3rem] overflow-hidden border-white/5 shadow-2xl relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        
        {/* Mobile Card View */}
        <div className="lg:hidden divide-y divide-white/5">
          {filteredInventory.map(item => {
            const Icon = categoryIcons[item.category] || Package;
            const availabilityPercent = (item.availableQuantity / item.totalQuantity) * 100;
            return (
              <div key={item.id} className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-white/2 border border-white/5 flex items-center justify-center">
                      <Icon className="h-6 w-6 text-primary/80" />
                    </div>
                    <div>
                      <p className="font-black text-sm tracking-tight">{item.name}</p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">{item.category}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isAdmin && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDelete(item.id, item.name)}
                        className="h-9 w-9 rounded-lg bg-destructive/10 text-destructive border border-destructive/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/2 rounded-xl p-3 border border-white/5">
                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">Total</p>
                    <p className="text-lg font-black">{item.totalQuantity} buc</p>
                  </div>
                  <div className="bg-white/2 rounded-xl p-3 border border-white/5">
                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">Disponibil</p>
                    <p className={cn("text-lg font-black", item.availableQuantity > 0 ? "text-emerald-400" : "text-destructive")}>
                      {item.availableQuantity}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-black px-1 text-muted-foreground/60">
                    <span className="uppercase tracking-widest">Stare Stoc</span>
                    <span>{Math.round(availabilityPercent)}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className={cn("h-full rounded-full transition-all", 
                        availabilityPercent > 50 ? "bg-emerald-400 glow-emerald" : 
                        availabilityPercent > 10 ? "bg-orange-400 glow-orange" : "bg-destructive glow-red")
                      } 
                      style={{ width: `${availabilityPercent}%` }} 
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table View */}
        <table className="w-full text-left border-collapse hidden lg:table">
          <thead>
            <tr className="bg-white/2 border-b border-white/5">
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Articol</th>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Total</th>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Disponibil</th>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 text-right">Acțiuni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredInventory.map(item => {
              const Icon = categoryIcons[item.category] || Package;
              const availabilityPercent = (item.availableQuantity / item.totalQuantity) * 100;
              
              return (
                <tr key={item.id} className="hover:bg-white/2 transition-all group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-white/2 border border-white/5 flex items-center justify-center">
                        <Icon className="h-6 w-6 text-primary/80" />
                      </div>
                      <div>
                        <p className="font-black text-lg tracking-tight leading-none mb-1 group-hover:text-glow-blue transition-all">{item.name}</p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">{item.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 uppercase">
                    <p className="text-xl font-black tracking-tight">{item.totalQuantity} <span className="text-[10px] opacity-40">buc</span></p>
                  </td>
                  <td className="px-8 py-6">
                    <div className="space-y-2 max-w-[150px]">
                      <p className={cn(
                        "text-xl font-black tracking-tight",
                        item.availableQuantity > 0 ? "text-emerald-400" : "text-destructive"
                      )}>
                        {item.availableQuantity}
                      </p>
                      <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className={cn("h-full rounded-full transition-all duration-1000", 
                            availabilityPercent > 50 ? "bg-emerald-400 glow-emerald" : 
                            availabilityPercent > 10 ? "bg-orange-400 glow-orange" : "bg-destructive glow-red")
                          } 
                          style={{ width: `${availabilityPercent}%` }} 
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {isAdmin && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDelete(item.id, item.name)}
                          className="h-10 w-10 rounded-xl bg-white/2 border border-white/5 hover:border-destructive/50 hover:bg-destructive/10 transition-all text-muted-foreground"
                        >
                          <Trash2 className="h-5 w-5 group-hover:text-destructive transition-all" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <AddItemModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
      />
    </div>
  );
}

