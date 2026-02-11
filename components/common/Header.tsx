import React, { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import UndoRedoControls from './UndoRedoControls';

interface HeaderProps {
  title: string;
  backTo?: string;
  actions?: ReactNode;
  showUndoRedo?: boolean;
}

const SplitUpLogo = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="#34D399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M2 7L12 12L22 7" stroke="#34D399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 22V12" stroke="#34D399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
)

const Header: React.FC<HeaderProps> = ({ title, backTo, actions, showUndoRedo = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === '/home';

  return (
    <header className="sticky top-0 z-10 p-4 flex items-center justify-between h-20">
      
      <div className="flex items-center gap-2">
        {backTo && (
          <button onClick={() => navigate(backTo)} className="text-brand-muted hover:text-white p-2 -ml-2 rounded-full transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}
        {!isHomePage && (
           <h1 className="text-xl font-bold text-brand-text">
             {title}
           </h1>
        )}
      </div>

      {isHomePage && (
        <div className="flex items-center gap-2">
            <SplitUpLogo />
            <h1 className="text-xl font-bold text-brand-text">
                {title}
            </h1>
        </div>
      )}

      <div className="flex items-center gap-2">
        {showUndoRedo && <UndoRedoControls />}
        {actions}
      </div>
    </header>
  );
};

export default Header;
