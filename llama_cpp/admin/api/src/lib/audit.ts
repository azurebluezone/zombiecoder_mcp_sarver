import { v4 as uuidv4 } from 'uuid';

export type AuditAction =
  | 'user.create'
  | 'user.update'
  | 'user.delete'
  | 'vector.add'
  | 'vector.delete'
  | 'vector.clear'
  | 'vector.search'
  | 'auth.denied'
  | 'auth.allowed'
  | 'system.boot';

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor?: { id: string; role: string };
  action: AuditAction;
  target?: string;
  success: boolean;
  message?: string;
  metadata?: Record<string, unknown>;
}

const buffer: AuditEntry[] = [];
const MAX = 1000;

export function pushAudit(entry: Omit<AuditEntry, 'id' | 'timestamp'>) {
  const full: AuditEntry = {
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    ...entry,
  };
  buffer.push(full);
  if (buffer.length > MAX) buffer.shift();
  return full;
}

export function getAuditRecent(limit: number = 50) {
  return buffer.slice(-limit).reverse();
}
