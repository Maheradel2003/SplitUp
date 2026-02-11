
import { AppData, Outing, ExpenseCategory } from '../types';
import { generateId } from '../utils';

const STORAGE_KEY = 'splitup_app_data';
const CURRENT_VERSION = 1;

const createSampleData = (): AppData => {
  const participant1Id = generateId();
  const participant2Id = generateId();
  const participant3Id = generateId();

  const sampleOuting: Outing = {
    id: generateId(),
    name: "Cairo Cafe Trip",
    date: new Date().toISOString(),
    participants: [
      { id: participant1Id, name: "Ahmed" },
      { id: participant2Id, name: "Fatima" },
      { id: participant3Id, name: "Youssef" },
    ],
    expenses: [
      {
        id: generateId(),
        name: "Coffee & Pastries",
        // FIX: Use ExpenseCategory enum instead of string literal.
        category: ExpenseCategory.PersonalItems,
        payerId: participant1Id,
        totalAmountPiasters: 28500,
        items: [
          { id: generateId(), name: "Latte", pricePiasters: 7500, assignedParticipantIds: [participant1Id] },
          { id: generateId(), name: "Cappuccino", pricePiasters: 8000, assignedParticipantIds: [participant2Id] },
          { id: generateId(), name: "Croissant", pricePiasters: 6000, assignedParticipantIds: [participant1Id, participant2Id] },
          { id: generateId(), name: "Tea", pricePiasters: 7000, assignedParticipantIds: [participant3Id] },
        ]
      },
      {
        id: generateId(),
        name: "Taxi",
        // FIX: Use ExpenseCategory enum instead of string literal.
        category: ExpenseCategory.SharedEqual,
        payerId: participant3Id,
        totalAmountPiasters: 12000,
        items: [],
      }
    ]
  };

  return {
    version: CURRENT_VERSION,
    outings: [sampleOuting],
  };
};

export const loadData = (): AppData => {
  try {
    const serializedData = localStorage.getItem(STORAGE_KEY);
    if (!serializedData) {
      const sampleData = createSampleData();
      saveData(sampleData);
      return sampleData;
    }
    const data: AppData = JSON.parse(serializedData);
    
    // Simple migration logic
    if (data.version < CURRENT_VERSION) {
      // In a real app, you would add migration logic here.
      // For now, we just update the version.
      data.version = CURRENT_VERSION;
      saveData(data);
    }

    return data;
  } catch (error) {
    console.error("Failed to load data from localStorage", error);
    // Fallback to sample data if loading fails
    const sampleData = createSampleData();
    saveData(sampleData);
    return sampleData;
  }
};

export const saveData = (data: AppData) => {
  try {
    const serializedData = JSON.stringify(data);
    localStorage.setItem(STORAGE_KEY, serializedData);
  } catch (error) {
    console.error("Failed to save data to localStorage", error);
  }
};

export const resetData = (): AppData => {
    localStorage.removeItem(STORAGE_KEY);
    return loadData();
}