import type { ReactNode } from 'react';

interface ChartPanelProps {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  size?: 'wide' | 'standard' | 'compact';
}

export function ChartPanel({ title, eyebrow, children, size = 'standard' }: ChartPanelProps) {
  return (
    <section className={`chartPanel chartPanel--${size}`}>
      <div className="chartPanel__header">
        <div>
          {eyebrow && <span className="sectionEyebrow">{eyebrow}</span>}
          <h2>{title}</h2>
        </div>
      </div>
      {children}
    </section>
  );
}
