
import { Outing, Expense, Balance, Transaction, ExpenseCategory } from '../types';

export const calculateBalances = (outing: Outing): Balance[] => {
  const balances: { [key: string]: { paid: number; owed: number } } = {};

  outing.participants.forEach(p => {
    balances[p.id] = { paid: 0, owed: 0 };
  });

  outing.expenses.forEach(expense => {
    // Add to paid amount for the payer
    if (balances[expense.payerId]) {
      balances[expense.payerId].paid += expense.totalAmountPiasters;
    }

    // Distribute owed amounts
    if (expense.category === ExpenseCategory.SharedEqual) {
      const share = Math.floor(expense.totalAmountPiasters / outing.participants.length);
      outing.participants.forEach(p => {
        if (balances[p.id]) {
          balances[p.id].owed += share;
        }
      });
      // Handle remainder
      let remainder = expense.totalAmountPiasters % outing.participants.length;
      let i = 0;
      while (remainder > 0) {
        if (balances[outing.participants[i % outing.participants.length].id]) {
          balances[outing.participants[i % outing.participants.length].id].owed += 1;
          remainder--;
        }
        i++;
      }
    } else if (expense.category === ExpenseCategory.PersonalItems) {
      expense.items.forEach(item => {
        const numAssigned = item.assignedParticipantIds.length;
        if (numAssigned > 0) {
          const share = Math.floor(item.pricePiasters / numAssigned);
          item.assignedParticipantIds.forEach(pid => {
            if (balances[pid]) {
              balances[pid].owed += share;
            }
          });
          // Handle remainder
           let remainder = item.pricePiasters % numAssigned;
           let i = 0;
           while (remainder > 0) {
             if (balances[item.assignedParticipantIds[i % numAssigned]]) {
                balances[item.assignedParticipantIds[i % numAssigned]].owed += 1;
                remainder--;
             }
             i++;
           }
        }
      });
    }
  });

  return outing.participants.map(p => ({
    participantId: p.id,
    paid: balances[p.id].paid,
    owed: balances[p.id].owed,
    balance: balances[p.id].paid - balances[p.id].owed,
  }));
};

export const generateSettlementTransactions = (balances: Balance[]): Transaction[] => {
  const transactions: Transaction[] = [];
  let debtors = balances.filter(b => b.balance < 0).map(b => ({ ...b, balance: -b.balance }));
  let creditors = balances.filter(b => b.balance > 0).map(b => ({ ...b }));

  debtors.sort((a, b) => b.balance - a.balance);
  creditors.sort((a, b) => b.balance - a.balance);

  while (debtors.length > 0 && creditors.length > 0) {
    const debtor = debtors[0];
    const creditor = creditors[0];
    const amount = Math.min(debtor.balance, creditor.balance);
    
    if (amount > 0) {
        transactions.push({
            fromId: debtor.participantId,
            toId: creditor.participantId,
            amountPiasters: Math.round(amount),
        });
    }

    debtor.balance -= amount;
    creditor.balance -= amount;

    if (Math.round(debtor.balance) === 0) {
      debtors.shift();
    }
    if (Math.round(creditor.balance) === 0) {
      creditors.shift();
    }
  }

  return transactions;
};

export const getUnassignedAmount = (expense: Expense): number => {
  if (expense.category !== ExpenseCategory.PersonalItems) {
    return 0;
  }
  const itemsTotal = expense.items.reduce((sum, item) => sum + item.pricePiasters, 0);
  return expense.totalAmountPiasters - itemsTotal;
}

export const hasAnyUnassigned = (outing: Outing): boolean => {
    return outing.expenses.some(exp => getUnassignedAmount(exp) > 0);
}

export const calculateTotalOutingExpense = (outing: Outing): number => {
    return outing.expenses.reduce((total, expense) => total + expense.totalAmountPiasters, 0);
}
