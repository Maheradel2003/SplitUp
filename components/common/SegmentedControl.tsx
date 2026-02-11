
import React from 'react';
import { motion } from 'framer-motion';

interface SegmentedControlProps<T extends string> {
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
}

const SegmentedControl = <T extends string>({ options, value, onChange }: SegmentedControlProps<T>) => {
  return (
    <div className="relative flex w-full p-1 bg-brand-dark rounded-lg border border-brand-border">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`relative flex-1 py-2 text-sm font-semibold text-center rounded-md transition-colors focus:outline-none z-10 ${
            value === option.value ? 'text-brand-dark' : 'text-brand-muted hover:text-white'
          }`}
        >
          {option.label}
        </button>
      ))}
      <motion.div
        className="absolute top-1 bottom-1 bg-brand-primary rounded-md"
        initial={false}
        animate={{
          left: `${(options.findIndex(o => o.value === value) / options.length) * 100}%`,
          width: `${100 / options.length}%`
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      />
    </div>
  );
};
export default SegmentedControl;
