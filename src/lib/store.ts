import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { XpertEvent, TeamMember, InventoryItem } from './types';
import { db, auth } from './firebase';
import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query,
  orderBy,
  getDocs
} from 'firebase/firestore';

interface AppState {
  events: XpertEvent[];
  team: TeamMember[];
  inventory: InventoryItem[];
  isAdmin: boolean;
  user: User | null;
  isSyncing: boolean;
  
  // Actions
  setUser: (user: User | null) => void;
  setIsSyncing: (isSyncing: boolean) => void;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  
  // Real-time Sync
  initSync: () => () => void; // Returns unsubscribe function
  
  // Cloud Actions (Admin Only)
  addEvent: (event: Omit<XpertEvent, 'id'>) => Promise<void>;
  updateEvent: (id: string, event: Partial<XpertEvent>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  
  addMember: (member: Omit<TeamMember, 'id'>) => Promise<void>;
  updateMember: (id: string, member: Partial<TeamMember>) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  
  addInventory: (item: Omit<InventoryItem, 'id'>) => Promise<void>;
  updateInventory: (id: string, updates: Partial<InventoryItem>) => Promise<void>;
  deleteInventory: (id: string) => Promise<void>;
  
  // Danger Zone Actions
  clearAllData: () => Promise<void>;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      events: [],
      team: [],
      inventory: [],
      isAdmin: false,
      user: null,
      isSyncing: false,

      setUser: (user) => set({ user, isAdmin: !!user }),
      setIsSyncing: (isSyncing) => set({ isSyncing }),

      login: async (email, pass) => {
        try {
          await signInWithEmailAndPassword(auth, email, pass);
        } catch (error: any) {
          // Firebase returnează invalid-credential fie dacă parola e greșită, fie dacă user-ul nu există
          if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found') {
            try {
              await createUserWithEmailAndPassword(auth, email, pass);
              console.log("Cont creat automat cu succes.");
            } catch (createError: any) {
              if (createError.code === 'auth/email-already-in-use') {
                throw error; // Parola a fost greșită
              }
              throw createError;
            }
          } else {
            throw error;
          }
        }
      },

      logout: async () => {
        await signOut(auth);
      },

      initSync: () => {
        set({ isSyncing: true });
        
        // Listen to Auth State
        const unsubAuth = onAuthStateChanged(auth, (user) => {
          set({ user, isAdmin: !!user });
        });
        
        // Listen to Events
        const unsubEvents = onSnapshot(
          query(collection(db, 'events'), orderBy('startDate', 'asc')), 
          (snapshot) => {
            const events = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id } as XpertEvent));
            set({ events });
          }
        );

        // Listen to Team
        const unsubTeam = onSnapshot(collection(db, 'team'), (snapshot) => {
          const team = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id } as TeamMember));
          set({ team });
        });

        // Listen to Inventory
        const unsubInventory = onSnapshot(collection(db, 'inventory'), (snapshot) => {
          const inventory = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id } as InventoryItem));
          set({ inventory, isSyncing: false });
        });

        return () => {
          unsubAuth();
          unsubEvents();
          unsubTeam();
          unsubInventory();
        };
      },

      addEvent: async (event: Omit<XpertEvent, 'id'>) => {
        await addDoc(collection(db, 'events'), event);
      },

      updateEvent: async (id: string, updates: Partial<XpertEvent>) => {
        await updateDoc(doc(db, 'events', id), updates);
      },

      deleteEvent: async (id: string) => {
        console.log(`[Store] Început ștergere eveniment: ${id}`);
        // 1. Update local state immediately
        const previousEvents = get().events;
        set(state => ({
          events: state.events.filter(e => e.id !== id)
        }));

        try {
          await deleteDoc(doc(db, 'events', id));
          console.log(`[Store] Succes ștergere eveniment în Cloud: ${id}`);
        } catch (error) {
          console.error(`[Store] EROARE ștergere eveniment în Cloud:`, error);
          // Rollback local state on error
          set({ events: previousEvents });
          throw error;
        }
      },

      addMember: async (member: Omit<TeamMember, 'id'>) => {
        await addDoc(collection(db, 'team'), member);
      },

      updateMember: async (id: string, updates: Partial<TeamMember>) => {
        await updateDoc(doc(db, 'team', id), updates);
      },

      deleteMember: async (id: string) => {
        console.log(`[Store] Început ștergere membru echipă: ${id}`);
        const previousTeam = get().team;
        const previousEvents = get().events;

        // 1. Optimistic local update
        set(state => ({
          team: state.team.filter(m => m.id !== id),
          events: state.events.map(e => e.team.includes(id) 
            ? { ...e, team: e.team.filter(tid => tid !== id) } 
            : e
          )
        }));

        try {
          // 2. Main deletion from 'team'
          await deleteDoc(doc(db, 'team', id));
          console.log(`[Store] Membru șters din colecția 'team': ${id}`);
          
          // 3. Optional Cascade: Remove from all events (in background/try-catch)
          const affectedEvents = previousEvents.filter(e => e.team.includes(id));
          for (const event of affectedEvents) {
            try {
              const updatedTeam = event.team.filter(tid => tid !== id);
              await updateDoc(doc(db, 'events', event.id), { team: updatedTeam });
              console.log(`[Store] Cleanup reușit pentru evenimentul: ${event.id}`);
            } catch (cascadeError) {
              console.warn(`[Store] Atenție: Cleanup eșuat pentru evenimentul ${event.id}:`, cascadeError);
            }
          }
        } catch (error) {
          console.error(`[Store] EROARE critică la ștergerea membrului:`, error);
          set({ team: previousTeam, events: previousEvents });
          throw error;
        }
      },

      addInventory: async (item: Omit<InventoryItem, 'id'>) => {
        await addDoc(collection(db, 'inventory'), item);
      },

      updateInventory: async (id: string, updates: Partial<InventoryItem>) => {
        await updateDoc(doc(db, 'inventory', id), updates);
      },

      deleteInventory: async (id: string) => {
        console.log(`[Store] Început ștergere item inventar: ${id}`);
        const previousInventory = get().inventory;
        const previousEvents = get().events;

        // 1. Optimistic local update
        set(state => ({
          inventory: state.inventory.filter(i => i.id !== id),
          events: state.events.map(e => e.inventory.some(i => i.id === id)
            ? { ...e, inventory: e.inventory.filter(i => i.id !== id) }
            : e
          )
        }));

        try {
          await deleteDoc(doc(db, 'inventory', id));
          console.log(`[Store] Item șters din 'inventory': ${id}`);
          
          const affectedEvents = previousEvents.filter(e => e.inventory.some(i => i.id === id));
          for (const event of affectedEvents) {
            try {
              const updatedInv = event.inventory.filter(i => i.id !== id);
              await updateDoc(doc(db, 'events', event.id), { inventory: updatedInv });
            } catch (cascadeError) {
              console.warn(`[Store] Cleanup eșuat pentru inventar în evenimentul ${event.id}:`, cascadeError);
            }
          }
        } catch (error) {
          console.error(`[Store] EROARE la ștergerea item-ului din inventar:`, error);
          set({ inventory: previousInventory, events: previousEvents });
          throw error;
        }
      },

      clearAllData: async () => {
        if (!get().isAdmin) return;
        
        try {
          const collections = ['events', 'team', 'inventory'];
          for (const collName of collections) {
            const snap = await getDocs(collection(db, collName));
            for (const d of snap.docs) {
              await deleteDoc(doc(db, collName, d.id));
            }
          }
        } catch (error) {
          console.error("Eroare la ștergerea datelor:", error);
          throw error;
        }
      },
    }),
    {
      name: 'xpert-audio-auth-v2',
      partialize: (state) => ({ }), // Nu persistăm starea de admin, ea vine din Firebase Auth
    }
  )
);
