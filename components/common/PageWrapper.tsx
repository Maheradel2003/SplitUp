
import React, { ReactNode } from 'react';

interface PageWrapperProps {
  children: ReactNode;
  footer?: ReactNode;
}

const PageWrapper: React.FC<PageWrapperProps> = ({ children, footer }) => {
  return (
    <div className={`flex flex-col min-h-screen ${footer ? 'pb-24' : ''}`}>
      <main className="flex-grow p-4 md:p-6">
        {children}
      </main>
      {footer && (
        <footer className="fixed bottom-0 left-0 right-0 bg-brand-surface/80 dark:bg-brand-surface/80 backdrop-blur-sm border-t border-brand-border p-4 shadow-lg md:max-w-2xl md:mx-auto md:rounded-t-lg">
          {footer}
        </footer>
      )}
    </div>
  );
};

export default PageWrapper;
