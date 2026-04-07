"use client"

import * as React from "react"
import { useStore } from "@/lib/store"
import { Trash2, UserPlus, ChevronRight, Search, Phone, Mail, BadgeCheck, MoreVertical } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { AddMemberModal } from "@/components/team/add-member-modal"
import { toast } from "sonner"

export default function TeamPage() {
  const { team, isAdmin, deleteMember } = useStore();
  const [search, setSearch] = React.useState("");
  const [selectedRole, setSelectedRole] = React.useState("Toți");
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState<string | null>(null);

  const filteredTeam = team.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) || 
                         m.role.toLowerCase().includes(search.toLowerCase());
    const matchesRole = selectedRole === "Toți" || 
                       m.role.toLowerCase().includes(selectedRole.toLowerCase());
    return matchesSearch && matchesRole;
  });

  const roles = ["Toți", "Sunet", "Lumini", "Video", "Logistică", "Manager"];

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Sunteți sigur că doriți să eliminați pe ${name} din echipa Xpert?`)) {
      setIsDeleting(id);
      try {
        await deleteMember(id);
        toast.success(`${name} a fost eliminat.`);
      } catch (error) {
        toast.error("Eroare la eliminarea din bază.");
      } finally {
        setIsDeleting(null);
      }
    }
  };

  return (
    <div className="p-4 lg:p-12 space-y-8 lg:space-y-16 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 relative">
        <div className="space-y-3 lg:space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-1 bg-primary w-12 rounded-full glow-blue" />
            <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.4em] text-primary opacity-80">Echipă</p>
          </div>
          <h1 className="text-xl lg:text-6xl font-black tracking-tighter text-glow-blue leading-none">Echipa Xpert</h1>
          <p className="text-[10px] lg:text-sm text-muted-foreground font-bold flex items-center gap-2 opacity-60">
            Crew sunet & logistică <ChevronRight className="h-3 w-3" /> Crew
          </p>
        </div>
        
        {isAdmin && (
          <Button 
            size="lg" 
            onClick={() => setIsAddModalOpen(true)}
            className="h-10 lg:h-16 px-5 lg:px-10 rounded-xl lg:rounded-2xl text-xs lg:text-md font-black gap-2 lg:gap-4 shadow-2xl glow-blue transition-all hover:scale-[1.02] active:scale-95 group"
          >
            <UserPlus className="h-4 w-4 lg:h-6 lg:w-6 transition-transform group-hover:scale-110" />
            Înrolează
          </Button>
        )}
      </div>

        <div className="flex flex-wrap items-center gap-3">
          {roles.map((role) => (
            <Button
              key={role}
              variant={selectedRole === role ? "default" : "outline"}
              onClick={() => setSelectedRole(role)}
              className={cn(
                "h-10 px-6 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all border-white/10",
                selectedRole === role ? "glow-blue shadow-lg scale-105" : "hover:bg-white/5 opacity-60 hover:opacity-100"
              )}
            >
              {role}
            </Button>
          ))}
          <div className="h-4 w-px bg-white/10 mx-2 hidden md:block" />
          <div className="flex -space-x-3">
            {team.slice(0, 5).map((m, i) => (
              <div key={i} className="h-10 w-10 rounded-full bg-primary/20 border-2 border-slate-950 shadow-2xl flex items-center justify-center">
                <span className="text-[10px] font-black">{m.name.charAt(0)}</span>
              </div>
            ))}
          </div>
        </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-8">
        {filteredTeam.map((member) => (
          <div key={member.id} className="group relative glass-card rounded-2xl lg:rounded-[3rem] p-5 lg:p-10 border-white/5 hover:border-primary/20 transition-all duration-500 hover:scale-[1.02] overflow-hidden">
            <div className="absolute top-0 right-0 h-24 lg:h-40 w-24 lg:w-40 bg-primary/5 blur-[50px] lg:blur-[80px] -mr-10 -mt-10 group-hover:bg-primary/10 transition-all duration-500" />
            
            <div className="flex flex-col items-center text-center relative z-10">
              <div className="relative mb-4 lg:mb-8">
                <div className="h-16 w-16 lg:h-32 lg:w-32 rounded-xl lg:rounded-[2.5rem] border-2 lg:border-4 border-white/5 bg-primary/10 flex items-center justify-center relative z-10 shadow-2xl group-hover:border-primary transition-all duration-500 transform group-hover:rotate-3 overflow-hidden">
                  <span className="text-2xl lg:text-4xl font-black text-primary/40 group-hover:text-primary transition-colors">{member.name.charAt(0)}</span>
                  <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="absolute -bottom-1.5 -right-1.5 h-7 w-7 lg:h-12 lg:w-12 bg-primary rounded-lg lg:rounded-2xl z-20 flex items-center justify-center border-2 lg:border-4 border-slate-950 text-white shadow-xl glow-blue">
                  <BadgeCheck className="h-3.5 w-3.5 lg:h-6 lg:w-6" />
                </div>
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-all duration-700 scale-150" />
              </div>

              <h3 className="text-lg lg:text-2xl font-black mb-1 leading-tight tracking-tighter group-hover:text-glow-blue transition-all">{member.name}</h3>
              <div className="flex items-center gap-1.5 lg:gap-2 mb-4 lg:mb-8">
                <span className="h-1 w-1 lg:h-1.5 lg:w-1.5 rounded-full bg-primary glow-blue animate-pulse" />
                <p className="text-primary font-black text-[8px] lg:text-[10px] uppercase tracking-[0.25em]">{member.role}</p>
              </div>
              
              <div className="w-full space-y-3 lg:space-y-4 mb-8 lg:mb-10">
                <div className="flex items-center gap-3 lg:gap-4 p-3 lg:p-4 bg-white/2 rounded-xl lg:rounded-2xl group-hover:bg-white/5 transition-all border border-white/2 group-hover:border-white/5">
                  <div className="h-8 lg:h-10 w-8 lg:w-10 rounded-lg lg:rounded-xl bg-white/2 flex items-center justify-center shadow-lg">
                    <Phone className="h-3.5 lg:h-4 lg:w-4 text-primary" />
                  </div>
                  <span className="text-xs lg:text-sm font-black text-muted-foreground group-hover:text-foreground transition-colors tracking-tight">{member.phone}</span>
                </div>
                <div className="flex items-center gap-3 lg:gap-4 p-3 lg:p-4 bg-white/2 rounded-xl lg:rounded-2xl group-hover:bg-white/5 transition-all border border-white/2 group-hover:border-white/5">
                  <div className="h-8 lg:h-10 w-8 lg:w-10 rounded-lg lg:rounded-xl bg-white/2 flex items-center justify-center shadow-lg">
                    <Mail className="h-3.5 lg:h-4 lg:w-4 text-primary" />
                  </div>
                  <span className="text-xs lg:text-sm font-black text-muted-foreground group-hover:text-foreground transition-colors truncate tracking-tight">
                    {member.name.toLowerCase().split(' ')[0]}@xpert.ro
                  </span>
                </div>
              </div>

              <div className="flex gap-2 lg:gap-3 w-full">
                <Button variant="ghost" className="flex-1 h-10 lg:h-14 rounded-xl lg:rounded-2xl font-black text-[9px] lg:text-xs uppercase tracking-widest bg-white/3 border border-white/5 hover:bg-primary hover:text-white hover:glow-blue transition-all">
                  Fișă
                </Button>
                {isAdmin && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleDelete(member.id, member.name)}
                    className="h-10 w-10 lg:h-14 lg:w-14 rounded-xl lg:rounded-2xl bg-white/3 border border-white/5 hover:border-destructive/50 hover:bg-destructive/10 transition-all text-muted-foreground group"
                  >
                    <Trash2 className="h-3.5 lg:h-5 lg:w-5 group-hover:text-destructive transition-colors" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {/* Add Member Link (Admin Only) */}
        {isAdmin && (
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="group glass-card border-2 border-dashed border-white/5 hover:border-primary/50 rounded-2xl lg:rounded-[3rem] flex flex-col items-center justify-center p-8 lg:p-12 gap-4 lg:gap-6 transition-all hover:bg-primary/5 min-h-[300px] lg:min-h-[500px] relative overflow-hidden text-left w-full"
          >
            <div className="absolute inset-0 bg-primary/2 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="h-16 lg:h-24 w-16 lg:w-24 rounded-2xl bg-white/2 border border-white/5 group-hover:border-primary/50 group-hover:bg-primary/10 flex items-center justify-center transition-all group-hover:scale-110 shadow-2xl relative z-10">
              <UserPlus className="h-8 lg:h-12 w-8 lg:w-12 text-muted-foreground group-hover:text-primary transition-all group-hover:rotate-12" />
            </div>
            <div className="text-center relative z-10">
              <p className="font-black text-lg lg:text-xl text-muted-foreground group-hover:text-primary transition-colors tracking-tighter">Recrutare</p>
              <p className="text-[9px] lg:text-[10px] text-muted-foreground/60 mt-2 font-bold uppercase tracking-widest max-w-[200px]">Înrolați un nou tehnician</p>
            </div>
          </button>
        )}
      </div>

      <AddMemberModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
      />
    </div>
  );
}

