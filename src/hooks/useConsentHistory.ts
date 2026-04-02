import { useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ConsentRecord {
  txId: string;
  name: string;
  org: string;
  purpose: string;
  /** ISO 8601 string — use `new Date(record.timestamp).toLocaleString()` for display */
  timestamp: string;
  status: 'active' | 'revoked';
}

// ─── localStorage helpers ─────────────────────────────────────────────────────

const STORAGE_KEY = 'consentchain_history';

function isConsentRecord(value: unknown): value is ConsentRecord {
  if (typeof value !== 'object' || value === null) return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.txId === 'string' &&
    typeof r.name === 'string' &&
    typeof r.org === 'string' &&
    typeof r.purpose === 'string' &&
    typeof r.timestamp === 'string' &&
    (r.status === 'active' || r.status === 'revoked')
  );
}

function loadHistory(): ConsentRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isConsentRecord);
  } catch {
    return [];
  }
}

function saveHistory(records: ConsentRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Silently ignore — quota errors shouldn't crash the app
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

interface UseConsentHistoryReturn {
  history: ConsentRecord[];
  addRecord: (record: ConsentRecord) => void;
  revokeRecord: (txId: string) => void;
}

export function useConsentHistory(): UseConsentHistoryReturn {
  // Lazy initialiser: only calls loadHistory() once on mount
  const [history, setHistory] = useState<ConsentRecord[]>(loadHistory);

  const addRecord = (record: ConsentRecord): void => {
    setHistory((prev) => {
      const next = [record, ...prev];
      saveHistory(next);
      return next;
    });
  };

  const revokeRecord = (txId: string): void => {
    setHistory((prev) => {
      const next = prev.map((r) =>
        r.txId === txId ? { ...r, status: 'revoked' as const } : r,
      );
      saveHistory(next);
      return next;
    });
  };

  return { history, addRecord, revokeRecord };
}
