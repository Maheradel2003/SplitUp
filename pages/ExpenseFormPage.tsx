
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Expense, Item, ExpenseCategory } from '../types';
import PageWrapper from '../components/common/PageWrapper';
import Header from '../components/common/Header';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Button from '../components/common/Button';
import ItemsEditor from '../components/ItemsEditor';
import NotFoundPage from './NotFoundPage';
import ConfirmationModal from '../components/common/ConfirmationModal';
import { formatCurrency } from '../utils';

const ExpenseFormPage: React.FC = () => {
  const { outingId, expenseId } = useParams<{ outingId: string; expenseId?: string }>();
  const navigate = useNavigate();
  const { getOuting, getExpense, addExpense, updateExpense, deleteExpense } = useAppStore();

  const isEditMode = Boolean(expenseId);
  const outing = outingId ? getOuting(outingId) : null;
  const expense = isEditMode && outingId ? getExpense(outingId, expenseId!) : null;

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
  
  if (!outing) return <NotFoundPage />;

  const Actions = () => (
    <>
      {isEditMode && (
          <Button variant='ghost' size='sm' onClick={() => setIsModalOpen(true)}>Delete</Button>
      )}
    </>
  );

  return (
    <form onSubmit={handleSubmit}>
      <Header title={isEditMode ? 'Edit Expense' : 'Add Expense'} backTo={`/outing/${outingId}`} actions={<Actions />} />
      <PageWrapper footer={
          <Button type="submit" fullWidth>Save Expense</Button>
      }>
        <div className="space-y-6">
          <Input label="Expense Name" id="expense-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Lunch" error={errors.name}/>
          <Select label="Category" id="expense-category" value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)}>
            <option value={ExpenseCategory.PersonalItems}>Personal Items</option>
            <option value={ExpenseCategory.SharedEqual}>Shared Equally</option>
          </Select>
          <Select label="Paid By" id="payer" value={payerId} onChange={(e) => setPayerId(e.target.value)} error={errors.payerId}>
            <option value="" disabled>Select a participant</option>
            {outing.participants.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </Select>
          <Input label="Total Amount (EGP)" id="total-amount" type="number" step="0.01" value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} placeholder="e.g., 500.00" error={errors.totalAmount}/>

          {category === ExpenseCategory.PersonalItems && (
            <>
              {unassignedAmountPiasters !== 0 && (
                <div className={`p-3 rounded-md text-sm ${unassignedAmountPiasters > 0 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>
                  {unassignedAmountPiasters > 0 
                    ? `Warning: ${formatCurrency(unassignedAmountPiasters)} is unassigned.`
                    : `Warning: Item total exceeds expense total by ${formatCurrency(Math.abs(unassignedAmountPiasters))}.`
                  } The expense total will be used for calculation.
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
