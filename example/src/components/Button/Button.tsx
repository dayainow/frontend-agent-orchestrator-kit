import React from 'react';

export interface ButtonProps {
  /**
   * 추가적인 스타일링을 위한 className
   */
  className?: string;
  children?: React.ReactNode;
}

export const Button = ({ className = '', children, ...props }: ButtonProps) => {
  return (
    <div className={`button ${className}`.trim()} {...props}>
      {children || 'Button Component'}
    </div>
  );
};
