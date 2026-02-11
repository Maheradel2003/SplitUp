import { create } from 'zustand';
import { AppData, Outing, Expense, Participant } from '../types';
import { loadData, saveData, resetData } from '../services/storageService';
import { generateId } from '../utils';

type Theme = 'light' | 'dark';

interface AppState {
  data: AppData;
  isLoading: boolean;
  theme: Theme;
  past: AppData[];
  future: AppData[];

  initializeStore: () => void;
  toggleTheme: () => void;
  resetAllData: () => void;
  // Outing actions
  getOuting: (id: string) => Outing | undefined;
  addOuting: (outing: Omit<Outing, 'id' | 'expenses'>) => string;
  updateOuting: (outingId: string, updates: Partial<Pick<Outing, 'name' | 'date' | 'participants'>>) => void;
  deleteOuting: (outingId: string) => void;
  duplicateOuting: (outingId: string) => string | null;
  // Expense actions
  getExpense: (outingId: string, expenseId: string) => Expense | undefined;
  addExpense: (outingId: string, expense: Omit<Expense, 'id'>) => void;
  updateExpense: (outingId: string, expenseId: string, updates: Partial<Expense>) => void;
  deleteExpense: (outingId: string, expenseId: string) => void;
  
  // Undo/Redo actions
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

const updateLocalStorage = (data: AppData) => {
    saveData(data);
};

export const useAppStore = create<AppState>((set, get) => {
  
  const setDataWithHistory = (updater: (data: AppData) => AppData) => {
    const oldData = get().data;
    const newData = updater(oldData);
    set(state => ({
      data: newData,
      past: [...state.past, oldData],
      future: [],
    }));
    updateLocalStorage(newData);
  };
  
  return {
    data: { version: 1, outings: [] },
    isLoading: true,
    theme: 'dark',
    past: [],
    future: [],

    // --- Undo/Redo Actions ---
    undo: () => {
        const { past, future, data } = get();
        if (past.length === 0) return;

        const newPast = past.slice(0, past.length - 1);
        const previousData = past[past.length - 1];

        set({
          data: previousData,
          past: newPast,
          future: [data, ...future],
        });
        updateLocalStorage(previousData);
    },
    redo: () => {
        const { past, future, data } = get();
        if (future.length === 0) return;

        const newFuture = future.slice(1);
        const nextData = future[0];

        set({
          data: nextData,
          past: [...past, data],
          future: newFuture,
        });
        updateLocalStorage(nextData);
    },
    canUndo: () => get().past.length > 0,
    canRedo: () => get().future.length > 0,
    
    // --- Actions that DON'T affect history ---
    initializeStore: () => {
        const initialData = loadData();
        const savedTheme = localStorage.getItem('splitup-theme') as Theme | null;
        // Clear history on initial load
        set({ data: initialData, isLoading: false, theme: savedTheme || 'dark', past: [], future: [] });
    },
    toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('splitup-theme', newTheme);
        set({ theme: newTheme }); // This doesn't modify `data`, so no history
    },
    
    // --- Data-mutating actions that DO affect history ---
    resetAllData: () => {
        // resetData() saves to localStorage itself
        setDataWithHistory(() => resetData());
    },
    getOuting: (id) => {
        return get().data.outings.find(o => o.id === id);
    },
    addOuting: (outingData) => {
        const newId = generateId();
        const newOuting: Outing = {
        ...outingData,
        id: newId,
        expenses: [],
        };
        setDataWithHistory(data => ({
            ...data,
            outings: [...data.outings, newOuting]
        }));
        return newId;
    },
    updateOuting: (outingId, updates) => {
        setDataWithHistory(data => ({
            ...data,
            outings: data.outings.map(o => 
                o.id === outingId ? { ...o, ...updates } : o
            )
        }));
    },
    deleteOuting: (outingId) => {
        setDataWithHistory(data => ({
            ...data,
            outings: data.outings.filter(o => o.id !== outingId)
        }));
    },
    duplicateOuting: (outingId) => {
        const outingToDuplicate = get().getOuting(outingId);
        if (!outingToDuplicate) return null;
        
        const newId = generateId();
        const duplicatedOuting: Outing = {
        ...outingToDuplicate,
        id: newId,
        name: `${outingToDuplicate.name} (Copy)`,
        date: new Date().toISOString(),
        expenses: [],
        };

        setDataWithHistory(data => ({
            ...data,
            outings: [...data.outings, duplicatedOuting]
        }));
        return newId;
    },
    getExpense: (outingId, expenseId) => {
        const outing = get().getOuting(outingId);
        return outing?.expenses.find(e => e.id === expenseId);
    },
    addExpense: (outingId, expenseData) => {
        const newExpense: Expense = { ...expenseData, id: generateId() };
        setDataWithHistory(data => ({
            ...data,
            outings: data.outings.map(o => {
                if (o.id === outingId) {
                    return { ...o, expenses: [...o.expenses, newExpense] };
                }
                return o;
            })
        }));
    },
    updateExpense: (outingId, expenseId, updates) => {
        setDataWithHistory(data => ({
            ...data,
            outings: data.outings.map(o => {
                if (o.id === outingId) {
                    const updatedExpenses = o.expenses.map(e => 
                    e.id === expenseId ? { ...e, ...updates } : e
                    );
                    return { ...o, expenses: updatedExpenses };
                }
                return o;
            })
        }));
    },
    deleteExpense: (outingId, expenseId) => {
        setDataWithHistory(data => ({
            ...data,
            outings: data.outings.map(o => {
                if (o.id === outingId) {
                    return { ...o, expenses: o.expenses.filter(e => e.id !== expenseId) };
                }
                return o;
            })
        }));
    }
}});
