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
  Clock,
  Activity,
  Zap,
  LayoutGrid,
  List,
  MapPin,
  Calendar as CalendarIcon
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store"
import { EventModal } from "@/components/events/event-modal"
import { XpertEvent } from "@/lib/types"

export default function PublicProgram() {
  const { events } = useStore();
  const [currentDate, setCurrentDate] = React.useState(new Date(2026, 3, 7)); // April 2026
  const [selectedEvent, setSelectedEvent] = React.useState<XpertEvent | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<'calendar' | 'agenda'>('agenda');
  
  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToToday = () => setCurrentDate(new Date(2026, 3, 7));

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

  const handleEventClick = (event: XpertEvent) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  };

  return (
    <div className="flex h-full flex-col p-4 md:p-8 gap-6 animate-in fade-in duration-700 max-w-[1600px] mx-auto">
      {/* Public Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6 glass-card p-4 md:p-6 rounded-2xl md:rounded-3xl border-white/5 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
        <div className="flex items-center gap-4 md:gap-6">
          <div className="h-12 w-12 md:h-16 md:w-16 rounded-xl md:rounded-2xl bg-white/5 p-2 border border-white/10 flex items-center justify-center shrink-0">
            <img src="/logo-xpert.png" alt="Xpert Audio" className="w-full h-full object-contain" />
          </div>
          <div className="space-y-0.5 md:space-y-1">
            <h1 className="text-xl md:text-3xl font-black tracking-tighter text-glow-blue leading-none">Program Echipă</h1>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse glow-blue shrink-0" />
              <p className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Sincronizat Live</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 justify-between md:justify-end w-full md:w-auto">
          <div className="flex items-center bg-white/5 border border-white/10 rounded-xl p-1">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setViewMode('agenda')}
              className={cn(
                "h-8 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest gap-2 transition-all",
                viewMode === 'agenda' ? "bg-primary text-black shadow-lg glow-blue" : "text-muted-foreground"
              )}
            >
              <List className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Agendă</span>
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setViewMode('calendar')}
              className={cn(
                "h-8 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest gap-2 transition-all",
                viewMode === 'calendar' ? "bg-primary text-black shadow-lg glow-blue" : "text-muted-foreground"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Calendar</span>
            </Button>
          </div>
          <div className="glass px-4 py-2 rounded-xl border-white/5 text-right hidden lg:block">
            <p className="text-[7px] font-black uppercase tracking-widest text-primary/50 mb-0.5">Xpert Audio Ops</p>
            <p className="text-sm font-black tracking-tighter tabular-nums">{format(new Date(), 'HH:mm:ss')}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col glass-card rounded-3xl overflow-hidden border-white/5 shadow-2xl relative flex-1 min-h-0">
        {/* Calendar Navigation */}
        <div className="flex flex-col sm:flex-row items-center justify-between p-4 md:p-6 border-b border-white/5 bg-white/[0.01] gap-4">
          <div className="flex items-center gap-4 md:gap-6 w-full sm:w-auto justify-between sm:justify-start">
            <div className="space-y-0.5">
              <h2 className="text-xl md:text-2xl font-black tracking-tighter capitalize text-glow-blue leading-none">
                {format(currentDate, 'MMMM', { locale: ro })}
              </h2>
              <p className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-[0.2em]">{format(currentDate, 'yyyy')}</p>
            </div>
            
            <div className="flex items-center gap-2 glass rounded-xl p-1 border-white/5">
              <Button variant="ghost" size="icon" onClick={prevMonth} className="h-8 w-8 rounded-lg hover:bg-white/5">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={goToToday} className="px-3 text-[9px] font-black uppercase tracking-widest">
                Azi
              </Button>
              <Button variant="ghost" size="icon" onClick={nextMonth} className="h-8 w-8 rounded-lg hover:bg-white/5">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4 overflow-x-auto no-scrollbar w-full sm:w-auto">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10 shrink-0">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 glow-blue text-xs shrink-0" />
              <span className="text-[9px] font-black uppercase text-emerald-400/70 tracking-tighter whitespace-nowrap">Confirmat</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/5 border border-blue-500/10 shrink-0">
              <div className="h-1.5 w-1.5 rounded-full bg-blue-400 shrink-0" />
              <span className="text-[9px] font-black uppercase text-blue-400/70 tracking-tighter whitespace-nowrap">Planificat</span>
            </div>
          </div>
        </div>

        {viewMode === 'calendar' ? (
          <div className="flex flex-col flex-1 min-h-0">
            {/* Week Header */}
            <div className="grid grid-cols-7 border-b border-white/5 bg-white/[0.01]">
              {['Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm', 'Dum'].map((d) => (
                <div key={d} className="py-3 text-center text-[8px] md:text-[9px] font-black uppercase tracking-[0.1em] md:tracking-[0.2em] text-muted-foreground/30">
                  {d}
                </div>
              ))}
            </div>

            {/* Grid Container */}
            <div className="grid grid-cols-7 flex-1 min-h-0 divide-x divide-y divide-white/5 bg-black/20">
              {calendarDays.map((day, idx) => {
                const dayEvents = events.filter(e => isSameDay(parseISO(e.startDate), day));
                const isCurrentMonth = isSameMonth(day, monthStart);
                const today = isToday(day);
                
                return (
                  <div 
                    key={idx} 
                    className={cn(
                      "min-h-[70px] md:min-h-[100px] p-1.5 md:p-2 transition-all duration-300 relative group overflow-hidden",
                      !isCurrentMonth ? "bg-white/[0.01] opacity-5" : "bg-transparent hover:bg-white/[0.02]",
                    )}
                    onClick={() => {
                      if (dayEvents.length === 1) handleEventClick(dayEvents[0]);
                      else if (dayEvents.length > 1) {
                        // Multi-event click logic could go here, for now it's just dots
                      }
                    }}
                  >
                    <div className="flex justify-between items-start mb-1 md:mb-2 relative z-10">
                      <span className={cn(
                        "text-[9px] md:text-[10px] font-black flex h-5 w-5 md:h-6 md:w-6 items-center justify-center rounded-lg transition-all",
                        today ? "bg-primary text-black shadow-2xl glow-blue scale-110" : "text-foreground opacity-30 group-hover:opacity-100"
                      )}>
                        {format(day, 'd')}
                      </span>
                    </div>
                    
                    <div className="space-y-1 relative z-10 overflow-y-auto max-h-[50px] md:max-h-[80px] no-scrollbar">
                      {/* Desktop: Show Text, Mobile: Show Dots */}
                      <div className="hidden sm:flex flex-col gap-1">
                        {dayEvents.map(event => (
                          <button 
                            key={event.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEventClick(event);
                            }}
                            className={cn(
                              "w-full text-left px-2 py-1 md:py-1.5 rounded-lg text-[8px] md:text-[9px] font-black truncate transition-all border border-transparent shadow-lg hover:scale-[1.02]",
                              (event.status === 'În desfășurare' || event.status === 'Confirmat') ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/10" : "bg-blue-500/10 text-blue-300 border-blue-500/10"
                            )}
                          >
                            {event.title}
                          </button>
                        ))}
                      </div>
                      <div className="flex sm:hidden flex-wrap gap-1 justify-center mt-1">
                        {dayEvents.map(event => (
                          <div 
                            key={event.id}
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              (event.status === 'În desfășurare' || event.status === 'Confirmat') ? "bg-emerald-400 glow-blue" : "bg-blue-400"
                            )}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 custom-scrollbar bg-black/40">
            {/* Agenda View */}
            {calendarDays
              .filter(day => isSameMonth(day, monthStart) && events.some(e => isSameDay(parseISO(e.startDate), day)))
              .map(day => {
                const dayEvents = events.filter(e => isSameDay(parseISO(e.startDate), day));
                return (
                  <div key={day.toISOString()} className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex flex-col items-center justify-center shrink-0">
                        <span className="text-[10px] font-black text-primary uppercase leading-none mb-1">{format(day, 'EEE', { locale: ro })}</span>
                        <span className="text-lg font-black tracking-tighter leading-none">{format(day, 'd')}</span>
                      </div>
                      <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                    </div>
                    
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {dayEvents.map(event => (
                        <div 
                          key={event.id}
                          onClick={() => handleEventClick(event)}
                          className="group glass border-white/5 hover:border-primary/20 p-4 rounded-2xl transition-all cursor-pointer hover:bg-white/[0.03] relative overflow-hidden"
                        >
                          <div className="flex flex-col gap-3">
                            <div className="flex items-center justify-between">
                              <span className={cn(
                                "px-2 py-0.5 rounded-lg text-[7px] font-black uppercase tracking-widest border",
                                event.status === 'Planificat' ? "bg-blue-500/10 text-blue-400 border-blue-500/20" : 
                                (event.status === 'În desfășurare' || event.status === 'Confirmat') ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                                "bg-white/10 text-slate-400 border-white/20"
                              )}>
                                {event.status}
                              </span>
                              <div className="flex items-center gap-1.5 text-[8px] font-bold text-muted-foreground/40">
                                <Clock className="h-3 w-3 text-primary/40" />
                                {format(parseISO(event.startDate), 'HH:mm')}
                              </div>
                            </div>
                            
                            <div className="space-y-1">
                              <h4 className="font-black text-sm tracking-tight leading-tight group-hover:text-primary transition-colors line-clamp-1">{event.title}</h4>
                              <div className="flex items-center gap-1.5 text-[8px] font-bold text-muted-foreground/40 uppercase tracking-widest truncate">
                                <MapPin className="h-2.5 w-2.5" />
                                {event.location}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
              
            {events.filter(e => isSameMonth(parseISO(e.startDate), monthStart)).length === 0 && (
              <div className="h-60 flex flex-col items-center justify-center text-center opacity-20">
                <CalendarIcon className="h-12 w-12 mb-4 stroke-[1]" />
                <p className="font-black uppercase tracking-widest text-xs">Niciun eveniment în această lună</p>
              </div>
            )}
          </div>
        )}
      </div>

      <EventModal 
        event={selectedEvent} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        readOnly={true}
      />
    </div>
  );
}
