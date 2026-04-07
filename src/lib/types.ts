export type EventStatus = 'Planificat' | 'Confirmat' | 'În desfășurare' | 'Finalizat' | 'Anulat';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  phone: string;
  avatar?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Sunet' | 'Lumini' | 'Ecrane LED' | 'Scenă & Structură' | 'Cablu & Accesorii' | 'Altele';
  totalQuantity: number;
  availableQuantity: number;
  inUseQuantity: number;
}

export interface AllocatedItem {
  id: string;
  name: string;
  quantity: number;
}

export interface XpertEvent {
  id: string;
  title: string;
  client: string;
  location: string;
  description: string;
  startDate: string;
  endDate: string;
  status: EventStatus;
  team: string[]; // IDs
  inventory: AllocatedItem[];
}
