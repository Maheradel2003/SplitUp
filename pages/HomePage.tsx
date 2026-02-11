
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import PageWrapper from '../components/common/PageWrapper';
import Header from '../components/common/Header';
import Button from '../components/common/Button';
import ConfirmationModal from '../components/common/ConfirmationModal';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { outings, isLoading } = useAppStore(state => state.data);
  const { deleteOuting, duplicateOuting, resetAllData } = useAppStore();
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

  const handleDuplicate = (outingId: string, e: React.MouseEvent) => {
      e.stopPropagation();
      duplicateOuting(outingId);
  }

  return (
    <>
      <Header title="SplitUp" />
      <PageWrapper footer={
        <Button onClick={() => navigate('/outing/new')} fullWidth size="lg">
          Create New Outing
        </Button>
      }>
        {isLoading ? (
          <p className="text-center text-brand-muted dark:text-slate-400">Loading outings...</p>
        ) : sortedOutings.length === 0 ? (
          <div className="text-center py-20 px-6">
            <div className="inline-block bg-gradient-to-br from-brand-primary-500 to-brand-secondary-500 p-4 rounded-full">
                <svg className="w-16 h-16 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197M15 21a6 6 0 006-6v-1a6 6 0 00-9-5.197" />
                </svg>
            </div>
            <h2 className="mt-6 text-2xl font-bold text-brand-dark dark:text-slate-100">No Outings Yet</h2>
            <p className="mt-2 text-brand-muted dark:text-slate-400">Let's get this show on the road! Create your first outing to start splitting bills.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedOutings.map(outing => (
              <div
                key={outing.id}
                onClick={() => navigate(`/outing/${outing.id}`)}
                className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg text-brand-dark dark:text-slate-100">{outing.name}</h3>
                    <p className="text-sm text-brand-muted dark:text-slate-400">{new Date(outing.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                  <div className="text-sm text-brand-muted dark:text-slate-300 font-medium bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded-full">
                    {outing.participants.length} {outing.participants.length === 1 ? 'person' : 'people'}
                  </div>
                </div>
                 <div className="flex justify-end items-center gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                    <Button variant="ghost" size="sm" onClick={(e) => handleDuplicate(outing.id, e)}>Duplicate</Button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setModalState({ type: 'delete', outingId: outing.id });
                        }}
                        className="text-red-500 hover:text-red-700 p-2 rounded-full transition-colors"
                        title="Delete outing"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                        </svg>
                    </button>
                 </div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-12 text-center">
            <Button variant="danger" size="sm" onClick={() => setModalState({type: 'reset'})}>Reset All Data</Button>
        </div>
      </PageWrapper>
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
