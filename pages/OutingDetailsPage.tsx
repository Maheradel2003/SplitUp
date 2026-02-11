
import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useOuting } from '../hooks/useOuting';
import PageWrapper from '../components/common/PageWrapper';
import Header from '../components/common/Header';
import Button from '../components/common/Button';
import ExpenseCard from '../components/ExpenseCard';
import { hasAnyUnassigned, calculateTotalOutingExpense } from '../services/calculationService';
import { formatCurrency } from '../utils';
import SegmentedControl from '../components/common/SegmentedControl';
import Avatar from '../components/common/Avatar';

const OutingDetailsPage: React.FC = () => {
  const { outing, outingId } = useOuting();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'expenses' | 'participants'>('expenses');

  if (!outing) {
    // This page is now theoretically unreachable due to the fallback route,
    // but it's good practice to keep the check.
    return <Navigate to="/home" replace />;
  }
  
  const unassignedWarning = hasAnyUnassigned(outing);
  const totalExpense = calculateTotalOutingExpense(outing);

  const EditButton = () => (
      <button onClick={() => navigate(`/outing/${outingId}/edit`)} className="text-brand-muted hover:text-white p-2 rounded-full transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>
  );

  return (
    <>
      <Header title={outing.name} backTo="/home" actions={<EditButton />} showUndoRedo />
      <PageWrapper footer={
        <Button onClick={() => navigate(`/outing/${outingId}/settlement`)} fullWidth size="lg">View Settlement</Button>
      }>
        <div className="space-y-6">
          <div className="text-center">
            <p className="text-sm text-brand-muted">Total spent across all members</p>
            <p className="text-5xl font-extrabold text-brand-text mt-1 text-shadow-glow">{formatCurrency(totalExpense)}</p>
          </div>

          <SegmentedControl
            options={[ { label: 'Expenses', value: 'expenses' }, { label: 'Participants', value: 'participants' }]}
            value={activeTab}
            onChange={(value) => setActiveTab(value)}
          />
          
          {unassignedWarning && (
            <div className="bg-brand-warning-bg border border-brand-warning/50 text-brand-warning p-3 rounded-lg flex items-start gap-2 text-sm" role="alert">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.636-1.21 2.351-1.21 2.988 0l4.313 8.23c.636 1.21-.29 2.671-1.494 2.671H5.438c-1.204 0-2.13-1.461-1.494-2.671l4.313-8.23zM9 11a1 1 0 112 0v2a1 1 0 11-2 0v-2zm1-4a1 1 0 00-1 1v1a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <p>You have unassigned items. Please assign them to settle up.</p>
            </div>
          )}

          {activeTab === 'expenses' ? (
             <div>
                <div className="flex justify-between items-center mb-3">
                    <h2 className="text-sm font-bold uppercase text-brand-muted tracking-wider">Recent Transactions</h2>
                    <Button variant="ghost" size="sm" onClick={() => navigate(`/outing/${outingId}/expense/new`)}>+ Add</Button>
                </div>
                {outing.expenses.length === 0 ? (
                <div className="text-center py-12 bg-brand-surface rounded-xl border border-brand-border">
                    <p className="text-brand-muted">No expenses added yet. Time to add one!</p>
                </div>
                ) : (
                <div className="space-y-3">
                    {outing.expenses.map(expense => (
                    <ExpenseCard key={expense.id} outing={outing} expense={expense} />
                    ))}
                </div>
                )}
            </div>
          ) : (
            <div>
                 <h2 className="text-sm font-bold uppercase text-brand-muted tracking-wider mb-3">Group Members</h2>
                <div className="bg-brand-surface rounded-xl border border-brand-border p-4 space-y-3">
                {outing.participants.map(p => (
                    <div key={p.id} className="flex items-center gap-3">
                        <Avatar name={p.name} size="md" />
                        <span className="font-semibold text-brand-text">{p.name}</span>
                    </div>
                ))}
                </div>
            </div>
          )}
        </div>
      </PageWrapper>
    </>
  );
};

export default OutingDetailsPage;
