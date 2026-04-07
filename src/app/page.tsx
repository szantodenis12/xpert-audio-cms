"use client"

import * as React from "react"
import { 
  addMonths, 
  subMonths, 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  addDays, 
  isToday,
  parseISO
} from "date-fns"
import { ro } from "date-fns/locale"
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Calendar as CalendarIcon,
  MapPin,
  Clock,
  Zap,
  Activity,
  ArrowUpRight,
  Share2
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store"
import { EventModal } from "@/components/events/event-modal"
import { CreateEventModal } from "@/components/events/create-event-modal"
import { XpertEvent } from "@/lib/types"

export default function Dashboard() {
  const { events, isAdmin } = useStore();
  const [currentDate, setCurrentDate] = React.useState(new Date(2026, 3, 7)); // April 2026
  const [selectedEvent, setSelectedEvent] = React.useState<XpertEvent | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  
  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToToday = () => setCurrentDate(new Date(2026, 3, 7));

  const [time, setTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyLink = () => {
    const url = `${window.location.origin}/program`;
    navigator.clipboard.writeText(url);
    toast.success("Link program copiat în clipboard!", {
      description: "Îl poți trimite acum echipei pe WhatsApp."
    });
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const calendarDays = [];
  let day = startDate;

  while (day <= endDate) {
    calendarDays.push(day);
    day = addDays(day, 1);
  }

  const upcomingEvents = events
    .filter(e => parseISO(e.startDate) >= new Date(2026, 3, 7))
    .sort((a, b) => parseISO(a.startDate).getTime() - parseISO(b.startDate).getTime())
    .slice(0, 5);

  const handleEventClick = (event: XpertEvent) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  };

  return (
    <div className="flex h-full flex-col p-4 lg:p-12 gap-6 lg:gap-8 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 relative">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-1 bg-primary w-12 rounded-full glow-blue" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary opacity-80">Comandă</p>
          </div>
          <h1 className="text-xl lg:text-5xl font-black tracking-tighter text-glow-blue leading-none">Panou Control</h1>
          <p className="text-[9px] lg:text-[10px] text-muted-foreground font-bold flex items-center gap-2 opacity-60 uppercase tracking-wider">
            Monitorizare resurse <ChevronRight className="h-3 w-3" /> Ops Hub
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="glass px-6 py-4 rounded-2xl border-white/5 flex flex-col justify-center">
            <p className="text-[9px] font-black uppercase tracking-widest text-primary/50 mb-1">Local Time</p>
            <p className="text-xl font-black tracking-tighter tabular-nums">{format(time, 'HH:mm:ss')}</p>
          </div>
          
          <Button 
            variant="outline"
            size="lg"
            onClick={handleCopyLink}
            className="h-10 lg:h-14 px-4 lg:px-6 rounded-xl text-[9px] lg:text-xs font-black gap-2 lg:gap-3 border-white/5 bg-white/2 hover:bg-white/5 transition-all group"
          >
            <Share2 className="h-3.5 w-3.5 text-primary group-hover:scale-110 transition-transform" />
            Share
          </Button>

          {isAdmin && (
            <Button 
              size="lg" 
              onClick={() => setIsCreateModalOpen(true)}
              className="h-10 lg:h-14 px-5 lg:px-8 rounded-xl text-[10px] lg:text-sm font-black gap-2 lg:gap-3 shadow-2xl glow-blue transition-all hover:scale-[1.02] active:scale-95 group"
            >
              <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
              Eveniment
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 lg:gap-8 flex-1 min-h-0 overflow-y-auto lg:overflow-visible no-scrollbar">
        <div className="hidden lg:flex xl:col-span-3 flex-col glass-card rounded-3xl overflow-hidden border-white/5 shadow-2xl relative">
          <div className="absolute top-0 left-1/4 h-80 w-80 bg-primary/5 blur-[120px] -mt-40 pointer-events-none" />
          
          {/* Calendar Navigation */}
          <div className="flex flex-col md:flex-row items-center justify-between p-10 border-b border-white/5 bg-white/[0.01] gap-6">
            <div className="flex items-center gap-8">
              <div className="space-y-0.5">
                <h2 className="text-2xl font-black tracking-tighter capitalize text-glow-blue leading-none">
                  {format(currentDate, 'MMMM', { locale: ro })}
                </h2>
                <p className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-[0.2em]">{format(currentDate, 'yyyy')}</p>
              </div>
              
              <div className="flex items-center gap-2 glass rounded-xl p-1.5 border-white/5 shadow-xl">
                <Button variant="ghost" size="icon" onClick={prevMonth} className="h-8 w-8 rounded-lg hover:bg-white/5 hover:text-primary transition-all">
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <div className="h-3 w-px bg-white/5 mx-1" />
                <Button variant="ghost" size="sm" onClick={goToToday} className="px-4 text-[9px] font-black uppercase tracking-widest hover:text-primary transition-all active:scale-95">
                  Astăzi
                </Button>
                <div className="h-3 w-px bg-white/5 mx-1" />
                <Button variant="ghost" size="icon" onClick={nextMonth} className="h-8 w-8 rounded-lg hover:bg-white/5 hover:text-primary transition-all">
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
            </div>
            
            <div className="flex items-center gap-6 glass px-8 py-4 rounded-2xl border-white/5 bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="h-2.5 w-2.5 rounded-full bg-primary glow-blue animate-pulse" />
                  <div className="absolute inset-0 bg-primary/40 rounded-full blur-md animate-ping" />
                </div>
                <span className="text-[10px] font-black uppercase text-primary/70 tracking-widest">Live Sync</span>
              </div>
              <div className="h-6 w-px bg-white/10" />
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/5 border border-blue-500/10">
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                  <span className="text-[9px] font-black uppercase text-blue-400/70 tracking-tighter">Draft</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 glow-blue" />
                  <span className="text-[9px] font-black uppercase text-emerald-400/70 tracking-tighter">Confirmat</span>
                </div>
              </div>
            </div>
          </div>

          {/* Week Header */}
          <div className="grid grid-cols-7 border-b border-white/5 bg-white/[0.01]">
            {['Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă', 'Duminică'].map((d) => (
              <div key={d} className="py-4 text-center text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/30 border-r border-white/5 last:border-0">
                {d}
              </div>
            ))}
          </div>

          {/* Grid Container */}
          <div className="grid grid-cols-7 flex-1 min-h-0 divide-x divide-y divide-white/5 border-b border-white/5 bg-black/20">
            {calendarDays.map((day, idx) => {
              const dayEvents = events.filter(e => isSameDay(parseISO(e.startDate), day));
              const isCurrentMonth = isSameMonth(day, monthStart);
              const today = isToday(day);
              
              return (
                <div 
                  key={idx} 
                  className={cn(
                    "min-h-[110px] p-3 transition-all duration-500 relative group cursor-pointer overflow-hidden",
                    !isCurrentMonth ? "bg-white/[0.01] opacity-5" : "bg-transparent hover:bg-white/[0.03]",
                  )}
                >
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <span className={cn(
                      "text-xs font-black flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-500",
                      today 
                        ? "bg-primary text-black shadow-2xl glow-blue scale-105" 
                        : "text-foreground opacity-30 group-hover:opacity-100 group-hover:bg-white/5 border border-transparent group-hover:border-white/10"
                    )}>
                      {format(day, 'd')}
                    </span>
                    {dayEvents.length > 0 && isCurrentMonth && (
                      <div className="h-2 w-2 rounded-full bg-primary glow-blue mt-2" />
                    )}
                  </div>
                  
                  <div className="space-y-1.5 relative z-10">
                    {dayEvents.map(event => (
                      <button 
                        key={event.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEventClick(event);
                        }}
                        className={cn(
                          "w-full text-left px-3 py-2.5 rounded-xl text-[9px] font-black truncate transition-all duration-300 border border-transparent hover:scale-[1.03] active:scale-95 shadow-xl group/btn overflow-hidden relative",
                          event.status === 'Planificat' ? "bg-blue-500/5 text-blue-300 border-blue-500/10 hover:border-blue-500/40" : 
                          (event.status === 'În desfășurare' || event.status === 'Confirmat') ? "bg-emerald-500/5 text-emerald-300 border-emerald-500/10 hover:border-emerald-500/40" :
                          "bg-white/5 text-slate-400 border-white/10"
                        )}
                      >
                        <div className="absolute inset-0 bg-white/1 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                        <div className="flex items-center gap-2 relative z-10">
                          <Activity className={cn(
                            "h-3 w-3",
                          (event.status === 'În desfășurare' || event.status === 'Confirmat') ? "text-emerald-400 animate-pulse" : "text-blue-400"
                          )} />
                          {event.title}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar - Realtime Feed */}
        <div className="flex flex-col gap-8 order-first lg:order-last">
          <div className="glass-card border-white/5 rounded-3xl p-6 lg:p-8 shadow-2xl flex-1 flex flex-col relative overflow-hidden min-h-[500px] lg:min-h-0">
            <div className="absolute top-0 right-0 h-40 w-40 bg-orange-500/5 blur-[100px] -mr-10 -mt-10" />
            
            <div className="flex items-center justify-between mb-8 relative z-10">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20 shadow-xl">
                  <CalendarIcon className="h-5 w-5 text-orange-400" />
                </div>
                <div>
                  <h3 className="text-lg font-black tracking-tighter">Live Feed</h3>
                  <p className="text-[9px] font-bold text-muted-foreground/50 uppercase tracking-widest">Upcoming OPS</p>
                </div>
              </div>
              <Activity className="h-5 w-5 text-primary/30 animate-pulse" />
            </div>
            
            <div className="space-y-6 flex-1 overflow-y-auto pr-4 custom-scrollbar relative z-10">
              {upcomingEvents.length > 0 ? upcomingEvents.map(event => (
                <div 
                  key={event.id} 
                  onClick={() => handleEventClick(event)}
                  className="group relative glass border-white/5 hover:border-primary/20 p-4 lg:p-6 rounded-2xl transition-all cursor-pointer hover:bg-white/[0.03] overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-3 lg:p-4 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                    <ArrowUpRight className="h-3.5 w-3.5 text-primary" />
                  </div>
                  
                  <div className="flex flex-col gap-4 lg:gap-6">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "px-2.5 py-0.5 lg:px-3 lg:py-1 rounded-lg text-[7px] lg:text-[8px] font-black uppercase tracking-[0.2em] border shadow-lg",
                        event.status === 'Planificat' ? "bg-blue-500/10 text-blue-400 border-blue-500/20" : 
                        (event.status === 'În desfășurare' || event.status === 'Confirmat') ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 glow-blue-thin" :
                        "bg-white/10 text-slate-400 border-white/20"
                      )}>
                        {event.status}
                      </span>
                      <div className="h-px w-6 lg:w-8 rounded-full bg-white/5" />
                    </div>
                    
                    <div className="space-y-0.5 lg:space-y-1">
                       <h4 className="font-black text-base lg:text-lg tracking-tighter leading-tight group-hover:text-primary transition-colors">{event.title}</h4>
                       <div className="flex items-center gap-1.5 text-[8px] lg:text-[9px] font-bold text-muted-foreground/40 uppercase tracking-widest">
                          <MapPin className="h-2 w-2 lg:h-2.5 lg:w-2.5" />
                          {event.location}
                       </div>
                    </div>
                    
                    <div className="flex items-center justify-between pt-3 lg:pt-4 border-t border-white/5">
                        <div className="flex items-center gap-2.5 lg:gap-3">
                          <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-lg lg:rounded-xl bg-white/2 flex items-center justify-center border border-white/5 shadow-inner">
                            <Clock className="h-3.5 w-3.5 lg:h-4 lg:w-4 text-primary/60" />
                          </div>
                          <div>
                            <p className="text-[9px] lg:text-[10px] font-black">{format(parseISO(event.startDate), 'dd MMM', { locale: ro })}</p>
                            <p className="text-[8px] lg:text-[9px] font-bold text-muted-foreground/50 uppercase">2026</p>
                          </div>
                        </div>
                        
                        <div className="flex -space-x-1.5 lg:-space-x-2">
                           {[1,2,3].map(i => (
                             <div key={i} className="h-6 w-6 lg:h-8 lg:w-8 rounded-full bg-white/5 border-2 border-slate-950 flex items-center justify-center text-[7px] lg:text-[8px] font-black">X</div>
                           ))}
                        </div>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 opacity-20 py-20">
                  <Activity className="h-16 w-16 mb-6 stroke-[1]" />
                  <p className="font-black uppercase tracking-[0.3em] text-xs">No active telemetry</p>
                </div>
              )}
            </div>

            <div className="mt-8 p-4 rounded-2xl bg-primary/5 border border-primary/10 relative group cursor-help">
              <div className="absolute inset-0 bg-primary/5 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center gap-3 relative z-10">
                <Zap className="h-4 w-4 text-primary animate-pulse" />
                <p className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">System status: Nominal</p>
              </div>
            </div>
          </div>
        </div>
      </div>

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


