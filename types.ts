
export enum ExpenseCategory {
  PersonalItems = 'PERSONAL_ITEMS',
  SharedEqual = 'SHARED_EQUAL',
}

export interface Participant {
  id: string;
  name: string;
}

export interface Item {
  id: string;
  name: string;
  pricePiasters: number;
  assignedParticipantIds: string[];
}

export interface Expense {
  id: string;
  name: string;
  category: ExpenseCategory;
  payerId: string;
  totalAmountPiasters: number;
  items: Item[];
}

export interface Outing {
  id: string;
  name: string;
  date: string; // ISO string format
  participants: Participant[];
  expenses: Expense[];
}

export interface AppData {
  version: number;
  outings: Outing[];
}

export interface Balance {
  participantId: string;
  paid: number;
  owed: number;
  balance: number;
}

export interface Transaction {
  fromId: string;
  toId: string;
  amountPiasters: number;
}
