import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article';
  elevated?: boolean;
  children: ReactNode;
}

export function Card({
  as: Tag = 'section',
  elevated = false,
  className = '',
  style,
  children,
  ...rest
}: CardProps) {
  return (
    <Tag
      className={`rounded-2xl border transition-colors duration-200 ${className}`}
      style={{
        backgroundColor: elevated ? 'var(--bg-elevated)' : 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
