
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Expense, Item, ExpenseCategory } from '../types';
import PageWrapper from '../components/common/PageWrapper';
import Header from '../components/common/Header';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Button from '../components/common/Button';
import ItemsEditor from '../components/ItemsEditor';
import ConfirmationModal from '../components/common/ConfirmationModal';
import { formatCurrency } from '../utils';
import SegmentedControl from '../components/common/SegmentedControl';
import Avatar from '../components/common/Avatar';

const ExpenseFormPage: React.FC = () => {
  const { outingId, expenseId } = useParams<{ outingId: string; expenseId?: string }>();
  const navigate = useNavigate();
  
  const addExpense = useAppStore(state => state.addExpense);
  const updateExpense = useAppStore(state => state.updateExpense);
  const deleteExpense = useAppStore(state => state.deleteExpense);

  const isEditMode = Boolean(expenseId);

  const outing = useAppStore(state => 
    outingId ? state.data.outings.find(o => o.id === outingId) : null
  );
  
  const expense = useAppStore(state => {
    if (!isEditMode || !outingId || !expenseId) return null;
    const o = state.data.outings.find(o => o.id === outingId);
    return o ? o.expenses.find(e => e.id === expenseId) : null;
  });

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>(ExpenseCategory.PersonalItems);
  const [payerId, setPayerId] = useState('');
  const [totalAmount, setTotalAmount] = useState(''); // EGP as string
  const [items, setItems] = useState<Item[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errors, setErrors] = useState<{ name?: string, payerId?: string, totalAmount?: string }>({});

  useEffect(() => {
    if (outing && !payerId && outing.participants.length > 0) {
      setPayerId(outing.participants[0].id);
    }
    if (isEditMode && expense) {
      setName(expense.name);
      setCategory(expense.category);
      setPayerId(expense.payerId);
      setTotalAmount((expense.totalAmountPiasters / 100).toFixed(2));
      setItems(expense.items);
    }
  }, [isEditMode, expense, outing, payerId]);
  
  const itemsTotalPiasters = useMemo(() => {
    return items.reduce((sum, item) => sum + item.pricePiasters, 0);
  }, [items]);
  
  const totalAmountPiasters = Math.round(parseFloat(totalAmount) * 100) || 0;
  const unassignedAmountPiasters = totalAmountPiasters - itemsTotalPiasters;

  useEffect(() => {
    if (category === ExpenseCategory.PersonalItems && itemsTotalPiasters > 0 && totalAmountPiasters === 0) {
        setTotalAmount((itemsTotalPiasters/100).toFixed(2));
    }
  }, [itemsTotalPiasters, category, totalAmountPiasters]);

  const validate = (): boolean => {
      const newErrors: { name?: string, payerId?: string, totalAmount?: string } = {};
      if (!name.trim()) newErrors.name = "Expense name is required.";
      if (!payerId) newErrors.payerId = "A payer must be selected.";
      if (totalAmountPiasters <= 0) newErrors.totalAmount = "Total amount must be greater than zero.";
      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outingId || !validate()) return;

    const expenseData: Omit<Expense, 'id'> = {
      name,
      category,
      payerId,
      totalAmountPiasters,
      items: category === ExpenseCategory.PersonalItems ? items : [],
    };

    if (isEditMode && expenseId) {
      updateExpense(outingId, expenseId, expenseData);
    } else {
      addExpense(outingId, expenseData);
    }
    navigate(`/outing/${outingId}`);
  };

  const handleDelete = () => {
    if (isEditMode && outingId && expenseId) {
      deleteExpense(outingId, expenseId);
      navigate(`/outing/${outingId}`);
    }
    setIsModalOpen(false);
  };
  
  if (!outing) return <Navigate to="/home" replace />;
  
  const payer = outing.participants.find(p => p.id === payerId);

  const Actions = () => (
    <>
      {isEditMode && (
          <button onClick={() => setIsModalOpen(true)} className="text-brand-danger hover:text-red-400 p-2 rounded-full transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
      )}
    </>
  );

  return (
    <form onSubmit={handleSubmit}>
      <Header 
        title={isEditMode ? 'Edit Expense' : 'Add Expense'} 
        backTo={`/outing/${outingId}`} 
        actions={<Actions />}
        showUndoRedo
      />
      <PageWrapper footer={
          <Button type="submit" fullWidth size="lg">Save Expense</Button>
      }>
        <div className="space-y-6">
            <div className="text-center p-4 bg-brand-surface rounded-lg border border-brand-border">
                <label htmlFor="total-amount" className="text-sm text-brand-muted">Total Amount</label>
                <input
                    id="total-amount"
                    type="number"
                    step="0.01"
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    placeholder="0.00"
                    className="bg-transparent text-5xl font-extrabold text-brand-text text-center w-full focus:outline-none"
                />
                 {errors.totalAmount && <p className="mt-1 text-sm text-brand-danger">{errors.totalAmount}</p>}
            </div>

            <Input label="Description" id="expense-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Dinner at Mario's" error={errors.name}/>
            
            <div className="relative">
                <label className="block text-sm font-medium text-brand-muted mb-1">Paid By</label>
                <div className="flex items-center gap-3 bg-brand-surface p-3 rounded-lg border border-brand-border">
                    {payer && <Avatar name={payer.name} size="md" />}
                    <Select id="payer" value={payerId} onChange={(e) => setPayerId(e.target.value)} error={errors.payerId} className="!p-0 !bg-transparent !border-0 !ring-0 !shadow-none">
                        <option value="" disabled>Select a participant</option>
                        {outing.participants.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </Select>
                </div>
            </div>

            <SegmentedControl
                options={[
                    { label: 'Personal Items', value: ExpenseCategory.PersonalItems },
                    { label: 'Shared Equal', value: ExpenseCategory.SharedEqual }
                ]}
                value={category}
                onChange={(value) => setCategory(value)}
            />

          {category === ExpenseCategory.PersonalItems && (
            <>
              {unassignedAmountPiasters !== 0 && (
                <div className={`p-3 rounded-lg text-sm font-semibold flex items-center gap-2 ${unassignedAmountPiasters > 0 ? 'bg-brand-warning-bg text-brand-warning' : 'bg-red-900/50 text-brand-danger'}`}>
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                     <path fillRule="evenodd" d="M8.257 3.099c.636-1.21 2.351-1.21 2.988 0l4.313 8.23c.636 1.21-.29 2.671-1.494 2.671H5.438c-1.204 0-2.13-1.461-1.494-2.671l4.313-8.23zM9 11a1 1 0 112 0v2a1 1 0 11-2 0v-2zm1-4a1 1 0 00-1 1v1a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                   </svg>
                  {unassignedAmountPiasters > 0 
                    ? `${formatCurrency(unassignedAmountPiasters)} left to assign.`
                    : `Item total exceeds by ${formatCurrency(Math.abs(unassignedAmountPiasters))}.`
                  }
                </div>
              )}
              <ItemsEditor items={items} setItems={setItems} participants={outing.participants} />
            </>
          )}
        </div>
      </PageWrapper>
      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Expense"
        confirmText="Delete"
      >
        <p>Are you sure you want to delete this expense? This action cannot be undone.</p>
      </ConfirmationModal>
    </form>
  );
};

export default ExpenseFormPage;
