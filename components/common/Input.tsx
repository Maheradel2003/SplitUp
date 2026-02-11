
import React, { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(({ label, id, error, className, ...props }, ref) => {
  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-sm font-medium text-brand-muted mb-1">
        {label}
      </label>
      <input
        id={id}
        ref={ref}
        className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 transition-colors bg-brand-surface text-brand-text placeholder-brand-muted ${
          error
            ? 'border-brand-danger focus:ring-brand-danger'
            : 'border-brand-border focus:border-brand-primary focus:ring-brand-primary'
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-brand-danger">{error}</p>}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
