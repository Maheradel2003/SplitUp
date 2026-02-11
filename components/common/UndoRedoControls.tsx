import React from 'react';
import { useAppStore } from '../../store/useAppStore';
import { motion } from 'framer-motion';

const UndoRedoControls: React.FC = () => {
  const undo = useAppStore(state => state.undo);
  const redo = useAppStore(state => state.redo);
  const canUndo = useAppStore(state => state.past.length > 0);
  const canRedo = useAppStore(state => state.future.length > 0);

  return (
    <div className="flex items-center gap-1">
      <motion.button
        onClick={undo}
        disabled={!canUndo}
        className="text-brand-muted hover:text-white p-2 rounded-full transition-colors disabled:opacity-30 disabled:hover:text-brand-muted"
        whileTap={{ scale: 0.9 }}
        aria-label="Undo"
        title="Undo"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11 15l-3-3m0 0l3-3m-3 3h8A5 5 0 009 9V5" />
        </svg>
      </motion.button>
      <motion.button
        onClick={redo}
        disabled={!canRedo}
        className="text-brand-muted hover:text-white p-2 rounded-full transition-colors disabled:opacity-30 disabled:hover:text-brand-muted"
        whileTap={{ scale: 0.9 }}
        aria-label="Redo"
        title="Redo"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 15l3-3m0 0l-3-3m3 3H8A5 5 0 013 9V5" />
        </svg>
      </motion.button>
    </div>
  );
};

export default UndoRedoControls;
