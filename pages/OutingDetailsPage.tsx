
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useOuting } from '../hooks/useOuting';
import PageWrapper from '../components/common/PageWrapper';
import Header from '../components/common/Header';
import Button from '../components/common/Button';
import ExpenseCard from '../components/ExpenseCard';
import NotFoundPage from './NotFoundPage';
import { hasAnyUnassigned } from '../services/calculationService';

const OutingDetailsPage: React.FC = () => {
  const { outing, outingId } = useOuting();
  const navigate = useNavigate();

  if (!outing) {
    return <NotFoundPage />;
  }
  
  const unassignedWarning = hasAnyUnassigned(outing);

  const EditButton = () => (
      <Button variant="ghost" size="sm" onClick={() => navigate(`/outing/${outingId}/edit`)}>Edit</Button>
  )

  return (
    <>
      <Header title={outing.name} backTo="/" actions={<EditButton />} />
      <PageWrapper footer={
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => navigate(`/outing/${outingId}/expense/new`)} fullWidth size="lg">Add Expense</Button>
          <Button onClick={() => navigate(`/outing/${outingId}/settlement`)} fullWidth size="lg">View Settlement</Button>
        </div>
      }>
        <div className="space-y-8">
          {unassignedWarning && (
            <div className="bg-amber-100 border-l-4 border-amber-500 text-amber-700 p-4 rounded-r-lg" role="alert">
                <p className="font-bold">Incomplete Expenses</p>
                <p>One or more expenses have unassigned amounts. The settlement may be inaccurate.</p>
            </div>
          )}

          <div className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm">
            <h2 className="text-xl font-bold mb-3 text-brand-dark dark:text-slate-100">Participants</h2>
            <div className="flex flex-wrap gap-2">
              {outing.participants.map(p => (
                <span key={p.id} className="bg-gradient-to-r from-brand-primary-500 to-brand-secondary-500 text-white font-semibold px-3 py-1 rounded-full text-sm">
                  {p.name}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-3 px-1 text-brand-dark dark:text-slate-100">Expenses</h2>
            {outing.expenses.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-xl">
                <p className="text-brand-muted dark:text-slate-400">No expenses added yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {outing.expenses.map(expense => (
                  <ExpenseCard key={expense.id} outing={outing} expense={expense} />
                ))}
              </div>
            )}
          </div>
        </div>
      </PageWrapper>
    </>
  );
};

export default OutingDetailsPage;
