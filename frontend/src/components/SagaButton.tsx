'use client';

import { motion } from 'framer-motion';
import React from 'react';

// SAGA UI: Defining the properties (props) our button will accept.
interface SagaButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  disabled?: boolean;
}

/**
 * A magnificent, animated button that exudes authority and power.
 */
export default function SagaButton({ children, onClick, className = '', disabled = false }: SagaButtonProps) {
  return (
    <motion.button
      className={[
        'py-3 px-8 rounded-full font-serif font-bold text-lg text-white',
        'bg-gradient-to-r from-saga-primary to-purple-500',
        'shadow-lg shadow-saga-primary/30',
        'hover:brightness-110',
        'transition-all duration-300',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:brightness-75',
        className
      ].filter(Boolean).join(' ')}
      whileHover={{ scale: disabled ? 1 : 1.05 }}
      whileTap={{ scale: disabled ? 1 : 0.95 }}
      onClick={disabled ? undefined : onClick}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      disabled={disabled}
    >
      {children}
    </motion.button>
  );
}