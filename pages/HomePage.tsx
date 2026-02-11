
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import PageWrapper from '../components/common/PageWrapper';
import Header from '../components/common/Header';
import Button from '../components/common/Button';
import ConfirmationModal from '../components/common/ConfirmationModal';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '../utils';
import { calculateTotalOutingExpense } from '../services/calculationService';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const outings = useAppStore(state => state.data.outings);
  const isLoading = useAppStore(state => state.isLoading);
  const deleteOuting = useAppStore(state => state.deleteOuting);
  const resetAllData = useAppStore(state => state.resetAllData);

  const [modalState, setModalState] = useState<{ type: 'delete' | 'reset' | null, outingId?: string }>({ type: null });

  const sortedOutings = [...outings].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleDelete = () => {
    if (modalState.type === 'delete' && modalState.outingId) {
      deleteOuting(modalState.outingId);
    }
    setModalState({ type: null });
  };
  
  const handleReset = () => {
    resetAllData();
    setModalState({ type: null });
  };

  return (
    <>
      <Header title="SplitUp" showUndoRedo />
      <PageWrapper>
         <AnimatePresence>
            {isLoading ? (
            <p className="text-center text-brand-muted">Loading outings...</p>
            ) : sortedOutings.length === 0 ? (
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center py-20 px-6"
            >
                <span role="img" aria-label="party popper" className="text-6xl">🎉</span>
                <h2 className="mt-6 text-2xl font-bold text-brand-text">Welcome to SplitUp!</h2>
                <p className="mt-2 text-brand-muted max-w-sm mx-auto">Ready to split bills without the headache? Create your first outing to get started.</p>
                <div className="mt-8">
                    <Button variant="danger" size="sm" onClick={() => setModalState({type: 'reset'})}>Reset All Data</Button>
                </div>
            </motion.div>
            ) : (
            <div className="space-y-4">
                 <h2 className="text-sm font-bold uppercase text-brand-muted tracking-wider px-1">Recent Outings</h2>
                {sortedOutings.map((outing, index) => (
                <motion.div
                    key={outing.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-brand-surface p-4 rounded-xl border border-brand-border transition-all duration-300 hover:border-brand-primary/50 relative overflow-hidden group"
                >
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-brand-primary"></div>
                    <div className="flex justify-between items-center ml-3">
                        <div 
                            onClick={() => navigate(`/outing/${outing.id}`)} 
                            className="flex-grow flex justify-between items-center cursor-pointer"
                        >
                            <div>
                                <h3 className="font-bold text-lg text-brand-text">{outing.name}</h3>
                                <p className="text-sm text-brand-muted flex items-center gap-1.5">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                    {new Date(outing.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-brand-muted">Total Expense</p>
                                <p className="font-bold text-xl text-brand-text">{formatCurrency(calculateTotalOutingExpense(outing))}</p>
                            </div>
                        </div>
                        <div className="pl-4">
                            <button
                                onClick={() => setModalState({ type: 'delete', outingId: outing.id })}
                                className="text-brand-muted hover:text-brand-danger p-2 rounded-full transition-colors"
                                aria-label={`Delete outing ${outing.name}`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </motion.div>
                ))}
            </div>
            )}
        </AnimatePresence>
      </PageWrapper>
      
      {/* Floating Action Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-20"
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.5 }}
        >
        <Button 
            onClick={() => navigate('/outing/new')} 
            className="rounded-full !p-4 shadow-lg shadow-brand-primary/30"
            aria-label="Create New Outing"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </Button>
      </motion.div>

      <ConfirmationModal
        isOpen={modalState.type === 'delete'}
        onClose={() => setModalState({ type: null })}
        onConfirm={handleDelete}
        title="Delete Outing"
        confirmText="Delete"
      >
        <p>Are you sure you want to delete this outing? This action cannot be undone.</p>
      </ConfirmationModal>
      <ConfirmationModal
        isOpen={modalState.type === 'reset'}
        onClose={() => setModalState({ type: null })}
        onConfirm={handleReset}
        title="Reset All Data"
        confirmText="Reset"
      >
        <p>Are you sure you want to delete all your outings and data? This action cannot be undone.</p>
      </ConfirmationModal>
    </>
  );
};

export default HomePage;
