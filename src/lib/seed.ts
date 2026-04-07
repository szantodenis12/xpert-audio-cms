import { db } from "./firebase";
import { collection, getDocs, addDoc } from "firebase/firestore";

const initialTeam = [
  { name: 'Alex Ionescu', role: 'Tehnician Sunet (FOH)', phone: '0722 123 456', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex' },
  { name: 'Mihai Popescu', role: 'Design de Lumini (LD)', phone: '0733 456 789', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mihai' },
  { name: 'Denis Radu', role: 'Inginer Video / LED', phone: '0744 789 012', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Denis' },
  { name: 'Elena Stan', role: 'Project Manager Evenimente', phone: '0711 000 111', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena' },
  { name: 'Cristian Vasile', role: 'Rigging Specialist', phone: '0755 111 222', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Cristian' },
];

const initialInventory = [
  { name: 'Sistem L-Acoustics K2', category: 'Sunet', totalQuantity: 24, availableQuantity: 24, inUseQuantity: 0 },
  { name: 'Console MA Lighting grandMA3 full-size', category: 'Lumini', totalQuantity: 2, availableQuantity: 2, inUseQuantity: 0 },
  { name: 'Panel LED P2.6 UHD Outdoor', category: 'Ecrane LED', totalQuantity: 300, availableQuantity: 300, inUseQuantity: 0 },
  { name: 'Moving Head Robe MegaPointe', category: 'Lumini', totalQuantity: 36, availableQuantity: 36, inUseQuantity: 0 },
  { name: 'Mixer DiGiCo SD12 + SD Rack', category: 'Sunet', totalQuantity: 2, availableQuantity: 2, inUseQuantity: 0 },
  { name: 'Structură Aluminiu Global Truss', category: 'Scenă & Structură', totalQuantity: 150, availableQuantity: 150, inUseQuantity: 0 },
];

const initialEvents = [
  {
    title: 'Gala Business Premium 2026',
    client: 'Camera de Comerț',
    location: 'Palatul Parlamentului, București',
    description: 'Setup audio-vizual complet pentru gală corporate. Necesită ecrane LED de înaltă rezoluție și lumini ambientale de tip wash.',
    startDate: '2026-05-12T09:00:00',
    endDate: '2026-05-12T23:00:00',
    status: 'Planificat',
    team: [], 
    inventory: []
  },
  {
    title: 'Concert Lansare Album - Live @ Romană',
    client: 'Global Records',
    location: 'Piața Romană, București',
    description: 'Producție scenă outdoor. Sistem PA mare, regie video multi-cam și setup complex de lumini.',
    startDate: '2026-04-10T08:00:00',
    endDate: '2026-04-11T02:00:00',
    status: 'În desfășurare',
    team: [], 
    inventory: []
  }
];

export async function seedInitialData() {
  const eventsSnap = await getDocs(collection(db, 'events'));
  if (!eventsSnap.empty) {
    console.log("Datele există deja în Firestore.");
    return;
  }

  console.log("Seeding Firestore...");
  
  // Seed Team
  const teamIds = [];
  for (const member of initialTeam) {
    const docRef = await addDoc(collection(db, 'team'), member);
    teamIds.push(docRef.id);
  }

  // Seed Inventory
  const inventoryIds = [];
  for (const item of initialInventory) {
    const docRef = await addDoc(collection(db, 'inventory'), item);
    inventoryIds.push(docRef.id);
  }

  // Seed Events with related IDs
  for (const event of initialEvents) {
    await addDoc(collection(db, 'events'), {
      ...event,
      team: teamIds.slice(0, 4),
      inventory: [
        { id: inventoryIds[0], name: initialInventory[0].name, quantity: 1 }
      ]
    });
  }

  console.log("Seeding complet!");
}
