import type { ReactNode } from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}

export function Card({ title, subtitle, children, className = '' }: CardProps) {
  return (
    <section className={`dq-card ${className}`.trim()}>
      {(title || subtitle) && (
        <header className="dq-card__header">
          {title && <h2 className="dq-card__title">{title}</h2>}
          {subtitle && <p className="dq-card__subtitle">{subtitle}</p>}
        </header>
      )}
      <div className="dq-card__body">{children}</div>
    </section>
  );
}
