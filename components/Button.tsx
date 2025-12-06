import React from 'react';
import { ButtonVariant } from '../types';

interface ButtonProps {
  label: React.ReactNode;
  onClick: () => void;
  variant?: ButtonVariant;
  className?: string;
  disabled?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  label, 
  onClick, 
  variant = ButtonVariant.DEFAULT, 
  className = "",
  disabled = false
}) => {
  
  const baseStyles = "relative h-16 w-full rounded-2xl text-2xl font-medium transition-all duration-150 active:scale-95 flex items-center justify-center select-none overflow-hidden";
  
  const variants = {
    [ButtonVariant.DEFAULT]: "bg-gray-800 hover:bg-gray-700 text-white shadow-lg shadow-gray-900/50",
    [ButtonVariant.PRIMARY]: "bg-orange-500 hover:bg-orange-400 text-white shadow-lg shadow-orange-900/20",
    [ButtonVariant.SECONDARY]: "bg-gray-300 hover:bg-gray-200 text-gray-900",
    [ButtonVariant.ACCENT]: "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/30",
    [ButtonVariant.GHOST]: "bg-transparent hover:bg-white/10 text-gray-400 hover:text-white text-sm h-10 rounded-lg"
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {label}
    </button>
  );
};

export default Button;