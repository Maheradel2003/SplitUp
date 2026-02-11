
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Expense, Outing, ExpenseCategory } from '../types';
import { formatCurrency } from '../utils';
import { getUnassignedAmount } from '../services/calculationService';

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

  return (
    <div
      onClick={handleClick}
      className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-bold text-lg text-brand-dark dark:text-slate-100">{expense.name}</h3>
          <p className="text-sm text-brand-muted dark:text-slate-400">
            Paid by {payer ? payer.name : 'Unknown'}
          </p>
        </div>
        <div className="text-right">
          <p className="font-bold text-lg text-transparent bg-clip-text bg-gradient-to-r from-brand-primary-500 to-brand-secondary-500">{formatCurrency(expense.totalAmountPiasters)}</p>
          {expense.category === ExpenseCategory.SharedEqual && (
            <span className="text-xs bg-brand-light dark:bg-slate-700 text-brand-primary-600 dark:text-brand-primary-500 font-medium px-2 py-0.5 rounded-full">Shared Equally</span>
          )}
        </div>
      </div>
      {unassignedAmount > 0 && (
         <div className="mt-2 p-2 bg-amber-100 text-amber-800 text-sm rounded-md">
            Warning: {formatCurrency(unassignedAmount)} is unassigned.
        </div>
      )}
    </div>
  );
};

export default ExpenseCard;
