import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { XpertEvent, InventoryItem } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  const d = new Date(date);
  return d.toLocaleDateString('ro-RO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatTime(date: string | Date) {
  const d = new Date(date);
  return d.toLocaleTimeString('ro-RO', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getAvailableQuantityForPeriod(
  item: InventoryItem,
  events: XpertEvent[],
  periodStartStr: string,
  periodEndStr: string,
  excludeEventId?: string
): number {
  if (!periodStartStr || !periodEndStr) return item.totalQuantity;

  const pStart = new Date(periodStartStr).getTime();
  const pEnd = new Date(periodEndStr).getTime();

  if (isNaN(pStart) || isNaN(pEnd)) return item.totalQuantity;

  const overlappingEvents = events.filter(e => {
    if (e.status === 'Anulat') return false;
    if (excludeEventId && e.id === excludeEventId) return false;
    
    const eStart = new Date(e.startDate).getTime();
    const eEnd = new Date(e.endDate).getTime();
    
    if (eStart < pEnd && eEnd > pStart) {
      return e.inventory.some(i => i.id === item.id);
    }
    return false;
  });

  if (overlappingEvents.length === 0) return item.totalQuantity;

  const points: { time: number; type: 'start' | 'end'; qty: number }[] = [];

  for (const e of overlappingEvents) {
    const qty = e.inventory.find(i => i.id === item.id)?.quantity || 0;
    const eStart = new Date(e.startDate).getTime();
    const eEnd = new Date(e.endDate).getTime();
    points.push({ time: eStart, type: 'start', qty });
    points.push({ time: eEnd, type: 'end', qty });
  }

  points.sort((a, b) => {
    if (a.time === b.time) {
      return a.type === 'end' ? -1 : 1;
    }
    return a.time - b.time;
  });

  let currentUsage = 0;
  let maxUsage = 0;

  for (const p of points) {
    if (p.type === 'start') {
      currentUsage += p.qty;
      if (currentUsage > maxUsage) maxUsage = currentUsage;
    } else {
      currentUsage -= p.qty;
    }
  }

  return Math.max(0, item.totalQuantity - maxUsage);
}
