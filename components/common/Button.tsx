
import React, { ButtonHTMLAttributes } from 'react';
import { motion } from 'framer-motion';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  children,
  className = '',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-bold rounded-lg focus:outline-none focus:ring-4 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 ease-in-out';

  const variantStyles = {
    primary: 'bg-brand-primary text-brand-dark hover:shadow-glow-primary focus:ring-brand-primary/50',
    secondary: 'bg-brand-surface text-brand-text border border-brand-border hover:bg-brand-border/50 focus:ring-brand-border',
    danger: 'bg-brand-danger text-white hover:bg-red-500 focus:ring-red-500/50',
    ghost: 'bg-transparent text-brand-primary hover:bg-brand-primary/10 focus:ring-brand-primary/50',
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  const widthStyle = fullWidth ? 'w-full' : '';

  const combinedClassName = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${widthStyle} ${className}`;

  return (
    <motion.button 
        className={combinedClassName} 
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        {...props}
    >
      {children}
    </motion.button>
  );
};

export default Button;
