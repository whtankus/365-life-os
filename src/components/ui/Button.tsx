import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'ghost'
  | 'destructive'
  | 'success';

export type ButtonSize = 'sm' | 'md' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  style,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const isDisabled = Boolean(disabled || loading);

  const sizeClasses =
    size === 'icon'
      ? 'min-w-[44px] min-h-[44px] p-2.5'
      : size === 'sm'
        ? 'min-h-[38px] px-3 py-1.5 text-xs'
        : 'min-h-[44px] px-4 py-2 text-sm';

  const variantStyle: Record<ButtonVariant, React.CSSProperties> = {
    primary: {
      backgroundColor: 'var(--accent-primary)',
      color: 'var(--accent-contrast)',
      borderColor: 'transparent',
    },
    secondary: {
      backgroundColor: 'var(--bg-elevated)',
      color: 'var(--text-primary)',
      borderColor: 'var(--border-subtle)',
    },
    tertiary: {
      backgroundColor: 'var(--bg-surface)',
      color: 'var(--text-secondary)',
      borderColor: 'var(--border-subtle)',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'var(--text-secondary)',
      borderColor: 'transparent',
    },
    destructive: {
      backgroundColor: 'var(--danger)',
      color: '#ffffff',
      borderColor: 'transparent',
    },
    success: {
      backgroundColor: 'var(--success)',
      color: 'var(--success-contrast)',
      borderColor: 'transparent',
    },
  };

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold border transition-all duration-150 select-none cursor-pointer active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 hover:brightness-110 ${sizeClasses} ${className}`}
      style={{
        ...variantStyle[variant],
        ...style,
      }}
      {...rest}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
