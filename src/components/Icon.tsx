import React from 'react';

interface IconProps {
  name: string;
  className?: string;
  size?: number;
  filled?: boolean;
  ariaHidden?: boolean;
}

export const Icon: React.FC<IconProps> = ({
  name,
  className = '',
  size,
  filled = false,
  ariaHidden = true,
}) => {
  return (
    <span
      className={`material-symbols-outlined shrink-0 select-none ${filled ? 'icon-fill' : ''} ${className}`}
      style={size ? { fontSize: `${size}px` } : undefined}
      aria-hidden={ariaHidden}
    >
      {name}
    </span>
  );
};
