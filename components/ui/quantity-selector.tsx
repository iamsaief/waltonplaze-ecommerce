"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";

interface QuantitySelectorProps {
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  className?: string;
}

export const QuantitySelector = function QuantitySelector({
  quantity,
  onQuantityChange,
  min = 1,
  max = 99,
  disabled = false,
  className = "",
}: QuantitySelectorProps) {
  const handleDecrement = () => {
    if (quantity > min && !disabled) {
      onQuantityChange(quantity - 1);
    }
  };

  const handleIncrement = () => {
    if (quantity < max && !disabled) {
      onQuantityChange(quantity + 1);
    }
  };

  return (
    <div className={`flex items-center gap-2 rounded-full border border-border bg-background p-1 ${className}`}>
      <button
        type="button"
        onClick={handleDecrement}
        disabled={quantity <= min || disabled}
        className="inline-flex size-7 items-center justify-center rounded-full border border-border bg-transparent text-sm transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-medium">{quantity}</span>
      <button
        type="button"
        onClick={handleIncrement}
        disabled={quantity >= max || disabled}
        className="inline-flex size-7 items-center justify-center rounded-full border border-border bg-transparent text-sm transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
};
