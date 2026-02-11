
import { create } from 'zustand';
import { AppData, Outing, Expense, Participant } from '../types';
import { loadData, saveData, resetData } from '../services/storageService';
import { generateId } from '../utils';

type Theme = 'light' | 'dark';

interface AppState {
  data: AppData;
  isLoading: boolean;
  theme: Theme;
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
}

const updateLocalStorage = (data: AppData) => {
    saveData(data);
};

export const useAppStore = create<AppState>((set, get) => ({
  data: { version: 1, outings: [] },
  isLoading: true,
  theme: 'light',
  initializeStore: () => {
    const initialData = loadData();
    const savedTheme = localStorage.getItem('splitup-theme') as Theme | null;
    set({ data: initialData, isLoading: false, theme: savedTheme || 'light' });
  },
  toggleTheme: () => {
    const newTheme = get().theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('splitup-theme', newTheme);
    set({ theme: newTheme });
  },
  resetAllData: () => {
    const clearedData = resetData();
    set({ data: clearedData });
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
    set(state => {
      const newData = { ...state.data, outings: [...state.data.outings, newOuting] };
      updateLocalStorage(newData);
      return { data: newData };
    });
    return newId;
  },
  updateOuting: (outingId, updates) => {
    set(state => {
      const updatedOutings = state.data.outings.map(o => 
        o.id === outingId ? { ...o, ...updates } : o
      );
      const newData = { ...state.data, outings: updatedOutings };
      updateLocalStorage(newData);
      return { data: newData };
    });
  },
  deleteOuting: (outingId) => {
    set(state => {
      const updatedOutings = state.data.outings.filter(o => o.id !== outingId);
      const newData = { ...state.data, outings: updatedOutings };
      updateLocalStorage(newData);
      return { data: newData };
    });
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
      expenses: [], // Don't copy expenses
    };

    set(state => {
      const newData = { ...state.data, outings: [...state.data.outings, duplicatedOuting] };
      updateLocalStorage(newData);
      return { data: newData };
    });
    return newId;
  },
  getExpense: (outingId, expenseId) => {
    const outing = get().getOuting(outingId);
    return outing?.expenses.find(e => e.id === expenseId);
  },
  addExpense: (outingId, expenseData) => {
    const newExpense: Expense = { ...expenseData, id: generateId() };
    set(state => {
      const updatedOutings = state.data.outings.map(o => {
        if (o.id === outingId) {
          return { ...o, expenses: [...o.expenses, newExpense] };
        }
        return o;
      });
      const newData = { ...state.data, outings: updatedOutings };
      updateLocalStorage(newData);
      return { data: newData };
    });
  },
  updateExpense: (outingId, expenseId, updates) => {
    set(state => {
      const updatedOutings = state.data.outings.map(o => {
        if (o.id === outingId) {
          const updatedExpenses = o.expenses.map(e => 
            e.id === expenseId ? { ...e, ...updates } : e
          );
          return { ...o, expenses: updatedExpenses };
        }
        return o;
      });
      const newData = { ...state.data, outings: updatedOutings };
      updateLocalStorage(newData);
      return { data: newData };
    });
  },
  deleteExpense: (outingId, expenseId) => {
    set(state => {
      const updatedOutings = state.data.outings.map(o => {
        if (o.id === outingId) {
          return { ...o, expenses: o.expenses.filter(e => e.id !== expenseId) };
        }
        return o;
      });
      const newData = { ...state.data, outings: updatedOutings };
      updateLocalStorage(newData);
      return { data: newData };
    });
  }
}));
