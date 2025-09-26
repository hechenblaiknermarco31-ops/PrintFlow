import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR'
  }).format(amount);
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('de-DE').format(new Date(dateString));
}

export function formatWeight(grams: number): string {
  if (grams >= 1000) {
    return `${(grams / 1000).toFixed(1)} kg`;
  }
  return `${grams} g`;
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export function getStatusColor(status: string): string {
  const statusColors: Record<string, string> = {
    // Order status
    'Freigabe zur Fertigung': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    'In Konstruktion': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    'In Fertigung': 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300',
    'Prototyp im Test': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
    'Bereit zur Übergabe': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300',
    'Abgeschlossen': 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
    
    // Printer status
    'verfügbar': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    'druckt': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
    'vorbereiten': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    'wartung': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  };
  
  return statusColors[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
}

export function calculateOrderCosts(order: any, part: any, printer: any, costs: any): {
  materialCost: number;
  energyCost: number;
  machineCost: number;
  laborCost: number;
  totalCost: number;
} {
  const materialCost = part ? (part.weightGrams * order.quantity * (costs.materialPricePerGram || 0)) : 0;
  const energyCost = printer && order.printMinutes ? (printer.costPerMinEUR * order.printMinutes) : 0;
  const machineCost = costs.machineEURperHour && order.printMinutes ? (costs.machineEURperHour * (order.printMinutes / 60)) : 0;
  
  let laborCost = 0;
  if (costs.laborEURperHour && order.labor) {
    const totalLaborMinutes = (order.labor.konstruktionMin || 0) + (order.labor.vorarbeitMin || 0) + (order.labor.nacharbeitMin || 0);
    laborCost = costs.laborEURperHour * (totalLaborMinutes / 60);
  }
  
  const totalCost = materialCost + energyCost + machineCost + laborCost;
  
  return {
    materialCost,
    energyCost,
    machineCost,
    laborCost,
    totalCost,
  };
}
