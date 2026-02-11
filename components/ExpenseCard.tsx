
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Expense, Outing, ExpenseCategory } from '../types';
import { formatCurrency } from '../utils';
import { getUnassignedAmount } from '../services/calculationService';
import Avatar from './common/Avatar';

interface ExpenseCardProps {
  outing: Outing;
  expense: Expense;
}

const ExpenseCard: React.FC<ExpenseCardProps> = ({ outing, expense }) => {
  const navigate = useNavigate();
  const payer = outing.participants.find(p => p.id === expense.payerId);
  const unassignedAmount = getUnassignedAmount(expense);

  const handleClick = () => {
    navigate(`/outing/${outing.id}/expense/${expense.id}/edit`);
  };

  const splitByText = () => {
    if (expense.category === ExpenseCategory.SharedEqual) {
        return `Split by ${outing.participants.length}`;
    }
    const participantIds = new Set<string>();
    expense.items.forEach(item => {
        item.assignedParticipantIds.forEach(id => participantIds.add(id));
    });
    const count = participantIds.size;
    if (count > 0) {
      return `Split by ${count}`;
    }
    return 'Not split';
  };

  return (
    <div
      onClick={handleClick}
      className="bg-brand-surface border border-brand-border p-4 rounded-xl hover:border-brand-primary/50 transition-all duration-300 cursor-pointer"
    >
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
           {payer && <Avatar name={payer.name} size="md" />}
           <div>
            <h3 className="font-bold text-base text-brand-text">{expense.name}</h3>
            <p className="text-xs text-brand-muted">
                Paid by {payer ? payer.name : 'Unknown'}
            </p>
           </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-lg text-brand-primary">{formatCurrency(expense.totalAmountPiasters)}</p>
           <p className="text-xs text-brand-muted">{splitByText()}</p>
        </div>
      </div>
      {unassignedAmount > 0 && (
         <div className="mt-3 text-xs text-brand-warning">
            Unassigned: {formatCurrency(unassignedAmount)}
        </div>
      )}
    </div>
  );
};

export default ExpenseCard;
