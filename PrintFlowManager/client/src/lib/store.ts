import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Part, Order, Printer, Material, Costs, Settings } from '@shared/schema';

interface AppState {
  // Current user
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;

  // Users
  users: User[];
  addUser: (user: User) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // Parts
  parts: Part[];
  addPart: (part: Part) => void;
  updatePart: (id: string, part: Partial<Part>) => void;
  deletePart: (id: string) => void;
  getNextPartNumber: () => string;

  // Orders
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrder: (id: string, order: Partial<Order>) => void;
  deleteOrder: (id: string) => void;
  getNextOrderNumber: () => string;
  getNextFreeStorageSlot: () => string | null;

  // Printers
  printers: Printer[];
  addPrinter: (printer: Printer) => void;
  updatePrinter: (id: string, printer: Partial<Printer>) => void;
  deletePrinter: (id: string) => void;

  // Material
  material: Material;
  updateMaterial: (material: Material) => void;

  // Costs
  costs: Costs;
  updateCosts: (costs: Costs) => void;

  // Settings
  settings: Settings;
  updateSettings: (settings: Settings) => void;

  // Helper functions
  getAvailableMaterialGrams: () => number;
  getReservedMaterialGrams: () => number;
  getTotalMaterialGrams: () => number;
  getMaterialPricePerGram: () => number;

  // Backup functions
  exportData: () => string;
  importData: (data: string) => void;
}

// Storage slots B001-B050
const STORAGE_SLOTS = Array.from({ length: 50 }, (_, i) => 
  `B${String(i + 1).padStart(3, '0')}`
);

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentUser: null,
      users: [],
      parts: [],
      orders: [],
      printers: [],
      material: {
        pa12: {
          totalKg: 10,
          packagePriceEUR: 450,
        },
      },
      costs: {},
      settings: {},

      // User actions
      setCurrentUser: (user) => set({ currentUser: user }),
      addUser: (user) => set((state) => ({ users: [...state.users, user] })),
      updateUser: (id, user) => set((state) => ({
        users: state.users.map(u => u.id === id ? { ...u, ...user } : u)
      })),
      deleteUser: (id) => set((state) => ({
        users: state.users.filter(u => u.id !== id)
      })),

      // Part actions
      addPart: (part) => set((state) => ({ parts: [...state.parts, part] })),
      updatePart: (id, part) => set((state) => ({
        parts: state.parts.map(p => p.id === id ? { ...p, ...part } : p)
      })),
      deletePart: (id) => set((state) => ({
        parts: state.parts.filter(p => p.id !== id)
      })),
      getNextPartNumber: () => {
        const parts = get().parts;
        const maxNumber = parts.reduce((max, part) => {
          const match = part.number.match(/P-(\d+)/);
          return match ? Math.max(max, parseInt(match[1])) : max;
        }, 0);
        return `P-${String(maxNumber + 1).padStart(4, '0')}`;
      },

      // Order actions
      addOrder: (order) => set((state) => ({ orders: [...state.orders, order] })),
      updateOrder: (id, order) => set((state) => ({
        orders: state.orders.map(o => o.id === id ? { ...o, ...order } : o)
      })),
      deleteOrder: (id) => set((state) => ({
        orders: state.orders.filter(o => o.id !== id)
      })),
      getNextOrderNumber: () => {
        const orders = get().orders;
        const maxNumber = orders.reduce((max, order) => {
          const match = order.number.match(/ORD-(\d+)/);
          return match ? Math.max(max, parseInt(match[1])) : max;
        }, 0);
        return `ORD-${String(maxNumber + 1).padStart(4, '0')}`;
      },
      getNextFreeStorageSlot: () => {
        const orders = get().orders;
        const usedSlots = orders
          .filter(o => o.status !== 'Abgeschlossen' && o.storageSlot)
          .map(o => o.storageSlot);
        return STORAGE_SLOTS.find(slot => !usedSlots.includes(slot)) || null;
      },

      // Printer actions
      addPrinter: (printer) => set((state) => ({ printers: [...state.printers, printer] })),
      updatePrinter: (id, printer) => set((state) => ({
        printers: state.printers.map(p => p.id === id ? { ...p, ...printer } : p)
      })),
      deletePrinter: (id) => set((state) => ({
        printers: state.printers.filter(p => p.id !== id)
      })),

      // Material actions
      updateMaterial: (material) => set({ material }),

      // Costs actions
      updateCosts: (costs) => set({ costs }),

      // Settings actions
      updateSettings: (settings) => set({ settings }),

      // Helper functions
      getTotalMaterialGrams: () => get().material.pa12.totalKg * 1000,
      getMaterialPricePerGram: () => {
        const { material } = get();
        const totalGrams = material.pa12.totalKg * 1000;
        return totalGrams > 0 ? material.pa12.packagePriceEUR / totalGrams : 0;
      },
      getReservedMaterialGrams: () => {
        const { orders, parts } = get();
        return orders
          .filter(o => o.status !== 'Abgeschlossen' && o.partId)
          .reduce((total, order) => {
            const part = parts.find(p => p.id === order.partId);
            return total + (part ? part.weightGrams * order.quantity : 0);
          }, 0);
      },
      getAvailableMaterialGrams: () => {
        const total = get().getTotalMaterialGrams();
        const reserved = get().getReservedMaterialGrams();
        return total - reserved;
      },

      // Backup functions
      exportData: () => {
        const state = get();
        return JSON.stringify({
          users: state.users,
          parts: state.parts,
          orders: state.orders,
          printers: state.printers,
          material: state.material,
          costs: state.costs,
          settings: state.settings,
        }, null, 2);
      },
      importData: (data) => {
        try {
          const parsed = JSON.parse(data);
          set({
            users: parsed.users || [],
            parts: parsed.parts || [],
            orders: parsed.orders || [],
            printers: parsed.printers || [],
            material: parsed.material || get().material,
            costs: parsed.costs || {},
            settings: parsed.settings || {},
          });
        } catch (error) {
          console.error('Failed to import data:', error);
        }
      },
    }),
    {
      name: '3d-print-storage',
      version: 1,
    }
  )
);