import type { SalesStatus } from '../types/dashboard';

interface StatusPillProps {
  status: SalesStatus;
}

export function StatusPill({ status }: StatusPillProps) {
  return <span className={`statusPill statusPill--${status.toLowerCase()}`}>{status}</span>;
}
