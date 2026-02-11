import React, { SelectHTMLAttributes } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  children: React.ReactNode;
}

const Select: React.FC<SelectProps> = ({ label, id, error, children, className, ...props }) => {
  return (
    <div className="w-full">
      {/* FIX: Conditionally render the label only if it is provided. */}
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-brand-muted mb-1">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 transition-colors bg-brand-surface text-brand-text ${
          error
            ? 'border-brand-danger focus:ring-brand-danger'
            : 'border-brand-border focus:border-brand-primary focus:ring-brand-primary'
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-sm text-brand-danger">{error}</p>}
    </div>
  );
};

export default Select;
