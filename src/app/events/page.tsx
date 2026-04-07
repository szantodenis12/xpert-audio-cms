"use client"

import * as React from "react"
import { useStore } from "@/lib/store"
import { 
  Search, 
  Filter, 
  LayoutGrid, 
  List, 
  MapPin, 
  Calendar, 
  Users, 
  Plus,
  ExternalLink,
  MoreHorizontal
} from "lucide-react"
import { cn, formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { EventModal } from "@/components/events/event-modal"
import { CreateEventModal } from "@/components/events/create-event-modal"
import { XpertEvent } from "@/lib/types"

export default function EventsPage() {
  const { events } = useStore();
  const [view, setView] = React.useState<'grid' | 'table'>('grid');
  const [search, setSearch] = React.useState("");
  const [selectedEvent, setSelectedEvent] = React.useState<XpertEvent | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);

  const filteredEvents = events.filter(e => 
    e.title.toLowerCase().includes(search.toLowerCase()) || 
    e.client.toLowerCase().includes(search.toLowerCase())
  );

  const handleEventClick = (event: XpertEvent) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  };

  return (
    <div className="p-4 lg:p-12 space-y-8 lg:space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-xl lg:text-4xl font-black tracking-tight mb-1 lg:mb-3 text-glow-blue leading-none">Evenimente</h1>
          <p className="text-muted-foreground italic uppercase tracking-wider font-bold text-[8px] lg:text-[11px] opacity-60">
            Logistica și planificarea pro-audio
          </p>
        </div>
        
        <div className="flex items-center gap-3 lg:gap-4">
          <div className="hidden lg:flex items-center glass border border-white/10 rounded-xl p-1 shadow-sm">
            <Button 
              variant={view === 'grid' ? 'secondary' : 'ghost'} 
              size="icon" 
              onClick={() => setView('grid')}
              className="h-10 w-10"
            >
              <LayoutGrid className="h-5 w-5" />
            </Button>
            <Button 
              variant={view === 'table' ? 'secondary' : 'ghost'} 
              size="icon" 
              onClick={() => setView('table')}
              className="h-10 w-10"
            >
              <List className="h-5 w-5" />
            </Button>
          </div>
          <Button 
            size="lg" 
            onClick={() => setIsCreateModalOpen(true)}
            className="h-10 lg:h-14 px-5 lg:px-8 rounded-xl lg:rounded-2xl text-xs lg:text-md font-black gap-2 lg:gap-3 shadow-2xl glow-blue transition-all hover:scale-[1.02] flex-1 lg:flex-none"
          >
            <Plus className="h-4 w-4 lg:h-5 lg:w-5" />
            Creează
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full lg:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Caută..." 
            className="w-full bg-white/3 border border-white/10 h-10 lg:h-14 pl-10 pr-4 rounded-xl lg:rounded-2xl text-xs lg:text-sm focus:ring-2 focus:ring-primary focus:outline-none transition-all font-bold placeholder:opacity-50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-8">
          {filteredEvents.map(event => (
            <div 
              key={event.id} 
              onClick={() => handleEventClick(event)}
              className="group glass-card border-white/5 rounded-2xl lg:rounded-[2rem] p-4 lg:p-8 shadow-sm hover:shadow-2xl transition-all duration-300 relative overflow-hidden cursor-pointer"
            >
              <div className="flex flex-col h-full space-y-3 lg:space-y-6">
                <div>
                  <span className={cn(
                    "inline-flex items-center px-2.5 py-0.5 lg:px-4 lg:py-1.5 rounded-full text-[7px] lg:text-[10px] font-black uppercase tracking-widest mb-2 lg:mb-4 border shadow-sm",
                    event.status === 'Planificat' ? "bg-blue-500/10 text-blue-400 border-blue-500/20" : 
                    event.status === 'În desfășurare' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 glow-blue-thin" :
                    "bg-slate-500/10 text-slate-500 border-white/10"
                  )}>
                    {event.status}
                  </span>
                  <h3 className="text-lg lg:text-2xl font-black leading-tight group-hover:text-glow-blue transition-all tracking-tight">{event.title}</h3>
                  <p className="text-muted-foreground text-[10px] lg:text-xs font-bold mt-0.5 lg:mt-2 opacity-50 italic">{event.client}</p>
                </div>

                <div className="space-y-3 lg:space-y-4 pt-4 border-t border-white/5">
                  <div className="flex items-center gap-3 text-muted-foreground/80 font-medium">
                    <Calendar className="h-3.5 lg:h-4 lg:w-4 text-primary" />
                    <span className="text-xs lg:text-sm">{formatDate(event.startDate)}</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground/80 font-medium">
                    <MapPin className="h-3.5 lg:h-4 lg:w-4 text-primary/60" />
                    <span className="text-xs lg:text-sm truncate">{event.location}</span>
                  </div>
                </div>

                <div className="pt-3 lg:pt-4 mt-auto">
                  <Button variant="outline" className="w-full h-9 lg:h-12 rounded-xl font-black text-[9px] lg:text-xs uppercase tracking-widest gap-2 hover:bg-primary hover:text-white transition-all border-white/10 shadow-inner bg-white/2">
                    Detalii Eveniment
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Eveniment</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Client</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Acțiuni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredEvents.map(event => (
                <tr 
                  key={event.id} 
                  onClick={() => handleEventClick(event)}
                  className="hover:bg-muted/20 transition-colors group cursor-pointer"
                >
                  <td className="px-8 py-6">
                    <p className="font-bold group-hover:text-primary transition-colors">{event.title}</p>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-sm font-semibold">{event.client}</p>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <Button variant="ghost" size="icon" className="rounded-xl">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <EventModal 
        event={selectedEvent} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />

      <CreateEventModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
      />
    </div>
  );
}
