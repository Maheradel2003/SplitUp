
import React, { useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import OutingDetailsPage from './pages/OutingDetailsPage';
import OutingFormPage from './pages/OutingFormPage';
import ExpenseFormPage from './pages/ExpenseFormPage';
import SettlementPage from './pages/SettlementPage';
import NotFoundPage from './pages/NotFoundPage';
import { useAppStore } from './store/useAppStore';

const App: React.FC = () => {
  const { initializeStore, theme } = useAppStore();

  useEffect(() => {
    initializeStore();
  }, [initializeStore]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-brand-bg-dark text-brand-dark dark:text-slate-200">
      <div className="container mx-auto max-w-2xl p-0">
        <HashRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/outing/new" element={<OutingFormPage />} />
            <Route path="/outing/:outingId" element={<OutingDetailsPage />} />
            <Route path="/outing/:outingId/edit" element={<OutingFormPage />} />
            <Route path="/outing/:outingId/expense/new" element={<ExpenseFormPage />} />
            <Route path="/outing/:outingId/expense/:expenseId/edit" element={<ExpenseFormPage />} />
            <Route path="/outing/:outingId/settlement" element={<SettlementPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </HashRouter>
      </div>
    </div>
  );
};

export default App;
