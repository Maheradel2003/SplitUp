
import React, { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ThemeToggleButton from './ThemeToggleButton';

interface HeaderProps {
  title: string;
  backTo?: string;
  actions?: ReactNode;
}

const Header: React.FC<HeaderProps> = ({ title, backTo, actions }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  return (
    <header className="bg-white dark:bg-slate-900 sticky top-0 z-10 p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between md:rounded-b-lg h-16 relative">
      
      {/* Left Group: Back Button & Title for non-home pages */}
      <div className="flex items-center gap-4">
        {backTo && (
          <button onClick={() => navigate(backTo)} className="text-brand-muted hover:text-brand-dark dark:hover:text-white p-2 -ml-2 rounded-full transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}
        {!isHomePage && (
           <h1 className="text-2xl font-extrabold text-brand-dark dark:text-slate-100">
             {title}
           </h1>
        )}
      </div>

      {/* Centered Title on Home Page */}
      {isHomePage && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-primary-500 to-brand-secondary-500">
            {title}
          </h1>
        </div>
      )}

      {/* Right Group: Actions */}
      <div className="flex items-center gap-2">
        {actions}
        <ThemeToggleButton />
      </div>
    </header>
  );
};

export default Header;
