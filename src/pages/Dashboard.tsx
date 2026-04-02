import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Building2,
  HelpCircle,
  CheckCircle2,
  History,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  Power,
  Clipboard,
  Check,
  Loader2,
  X,
  ChevronLeft,
  ArrowUpRight,
  Shield,
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Algodv2 } from 'algosdk';
import {
  initAlgoClient,
  recoverDefaultAccount,
  getAccountBalance,
  sendConsentTransaction,
} from '../lib/algorand';
import { useConsentHistory } from '../hooks/useConsentHistory';
import type { AlgoAccount } from '../lib/algorand';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Dashboard() {
  // ── Blockchain state ───────────────────────────────────────────────────────
  const [account, setAccount] = useState<AlgoAccount | null>(null);
  const [walletAddress, setWalletAddress] = useState('');
  const [balance, setBalance] = useState(0);
  const clientRef = useRef<Algodv2 | null>(null);
  const [walletInitialized, setWalletInitialized] = useState(false);

  // ── Form state ─────────────────────────────────────────────────────────────
  const [name, setName] = useState('');
  const [org, setOrg] = useState('');
  const [purpose, setPurpose] = useState('Marketing');
  const [nameTouched, setNameTouched] = useState(false);
  const [orgTouched, setOrgTouched] = useState(false);

  // ── Submit state ───────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastTxId, setLastTxId] = useState<string | null>(null);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);
  const [txIdCopied, setTxIdCopied] = useState(false);

  // ── Clipboard ──────────────────────────────────────────────────────────────
  const [copiedAddress, setCopiedAddress] = useState(false);

  // ── Revoke modal ───────────────────────────────────────────────────────────
  const [revokeLoadingId, setRevokeLoadingId] = useState<string | null>(null);
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [pendingRevokeId, setPendingRevokeId] = useState<string | null>(null);

  // ── History ────────────────────────────────────────────────────────────────
  const { history, addRecord, revokeRecord } = useConsentHistory();

  // ── Initialise blockchain ──────────────────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      try {
        const client = initAlgoClient();
        clientRef.current = client;
        const acc = recoverDefaultAccount();
        setAccount(acc);
        setWalletAddress(acc.addr.toString());
        const bal = await getAccountBalance(client, acc);
        setBalance(bal);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Blockchain initialization failed';
        setError(msg);
      } finally {
        setWalletInitialized(true);
      }
    };
    void init();
  }, []);

  // ── Auto-refresh balance every 30 seconds ──────────────────────────────────
  useEffect(() => {
    if (!walletInitialized || !account || !clientRef.current) return;
    const client = clientRef.current;
    const acc = account;
    const id = setInterval(() => {
      void getAccountBalance(client, acc).then(setBalance).catch(console.error);
    }, 30_000);
    return () => clearInterval(id);
  }, [walletInitialized, account]);

  // ── fetchBalance (manual) ──────────────────────────────────────────────────
  const fetchBalance = useCallback(async () => {
    if (!account || !clientRef.current) return;
    try {
      const bal = await getAccountBalance(clientRef.current, account);
      setBalance(bal);
    } catch (err) {
      console.error('Failed to fetch balance', err);
    }
  }, [account]);

  // ── Copy to clipboard ──────────────────────────────────────────────────────
  const copyToClipboard = async (text: string, onCopied: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onCopied();
    } catch { /* silent */ }
  };

  // ── handleGiveConsent ──────────────────────────────────────────────────────
  const handleGiveConsent = async (e: React.FormEvent) => {
    e.preventDefault();
    setNameTouched(true);
    setOrgTouched(true);
    if (!name.trim() || !org.trim() || !account || !clientRef.current) return;

    setLoading(true);
    setError(null);
    setLastTxId(null);
    setShowSuccessAnimation(false);

    try {
      const timestamp = new Date().toISOString();
      const noteStr = `CONSENT_GIVEN | ${name.trim()} | ${org.trim()} | ${purpose} | ${timestamp}`;
      const txId = await sendConsentTransaction(clientRef.current, account, noteStr);

      addRecord({ txId, name: name.trim(), org: org.trim(), purpose, timestamp, status: 'active' });

      setLastTxId(txId);
      setShowSuccessAnimation(true);
      setName('');
      setOrg('');
      setNameTouched(false);
      setOrgTouched(false);
      void fetchBalance();
      setTimeout(() => setShowSuccessAnimation(false), 10_000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to log consent to Algorand.');
    } finally {
      setLoading(false);
    }
  };

  // ── handleRevokeConsent ────────────────────────────────────────────────────
  const handleRevokeConsent = async (targetTxId: string) => {
    if (!account || !clientRef.current) return;
    setRevokeLoadingId(targetTxId);
    setError(null);
    try {
      const noteStr = `CONSENT_REVOKED | REF:${targetTxId} | ${new Date().toISOString()}`;
      await sendConsentTransaction(clientRef.current, account, noteStr);
      revokeRecord(targetTxId);
      void fetchBalance();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to revoke consent.');
    } finally {
      setRevokeLoadingId(null);
    }
  };

  const openRevokeModal  = (txId: string) => { setPendingRevokeId(txId); setShowRevokeModal(true); };
  const cancelRevoke     = () => { setShowRevokeModal(false); setPendingRevokeId(null); };
  const confirmRevoke    = async () => {
    if (!pendingRevokeId) return;
    const id = pendingRevokeId;
    setShowRevokeModal(false);
    setPendingRevokeId(null);
    await handleRevokeConsent(id);
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#09090F] text-[#F0F0EB] font-sans">

      {/* ── Nav ────────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#09090F]/90 backdrop-blur-xl">
        <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">

          {/* Left: back + logo */}
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="hidden md:flex items-center gap-1.5 text-xs text-[#8C8C87] hover:text-[#F0F0EB] transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Home
            </Link>
            <div className="hidden md:block h-4 w-px bg-white/10" />
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-7 h-7 bg-[#F0F0EB] rounded-lg flex items-center justify-center group-hover:bg-white transition-colors">
                <ShieldCheck className="w-4 h-4 text-[#09090F]" />
              </div>
              <span className="font-display text-base tracking-tight">ConsentChain</span>
            </Link>
          </div>

          {/* Right: status + balance */}
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-2">
              <span className={cn(
                'w-1.5 h-1.5 rounded-full',
                walletInitialized ? 'bg-[#4ade80] animate-pulse-dot' : 'bg-yellow-400 animate-pulse-dot'
              )} />
              <span className="font-mono-cc text-xs text-[#8C8C87]">Algorand Testnet</span>
            </div>
            <div className="h-4 w-px bg-white/10 hidden md:block" />
            <div className="text-right">
              <p className="section-label" style={{ fontSize: '9px' }}>Wallet Balance</p>
              {walletInitialized
                ? <p className="font-mono-cc text-sm font-semibold text-[#eca8d6]">{balance.toFixed(4)} ALGO</p>
                : <div className="h-4 w-24 bg-white/8 rounded animate-pulse mt-0.5" />
              }
            </div>
          </div>
        </div>
      </header>

      {/* ── Testnet banner ─────────────────────────────────────────────────── */}
      <div className="border-b border-white/8 bg-[#0C0C18] px-4 py-2 text-center">
        <p className="font-mono-cc text-[10px] text-[#8C8C87] tracking-widest uppercase">
          ⚠ Testnet only — No real ALGO is used &nbsp;·&nbsp; AlgoBharat Hack Series 3.0
        </p>
      </div>

      {/* ── Main ───────────────────────────────────────────────────────────── */}
      <main className="max-w-[1400px] mx-auto px-6 lg:px-12 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">

          {/* ════════════════════════════════════
              LEFT — Form
          ════════════════════════════════════ */}
          <div className="lg:col-span-5 space-y-5">

            {/* Form card */}
            <div className="card-ink bg-[#0C0C18] rounded-2xl p-8">
              <p className="section-label mb-3">Issue Consent</p>
              <h2 className="font-display text-3xl leading-tight mb-1">New consent record</h2>
              <p className="text-sm text-[#8C8C87] mb-8">
                Logged as an immutable Algorand transaction.
              </p>

              <form onSubmit={(e) => { void handleGiveConsent(e); }} className="space-y-5">

                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="section-label block">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C8C87]" />
                    <input
                      type="text"
                      placeholder="e.g. Priya Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onBlur={() => setNameTouched(true)}
                      className={cn(
                        'w-full bg-[#09090F] border rounded-xl py-3.5 pl-11 pr-4 text-sm text-[#F0F0EB] placeholder:text-[#4A4A47]',
                        'focus:outline-none transition-all',
                        nameTouched && !name.trim()
                          ? 'border-red-500/40 focus:border-red-500/60'
                          : 'border-white/10 focus:border-[#eca8d6]/50'
                      )}
                    />
                  </div>
                  {nameTouched && !name.trim() && (
                    <p className="font-mono-cc text-[10px] text-red-400">Full name is required</p>
                  )}
                </div>

                {/* Organisation */}
                <div className="space-y-1.5">
                  <label className="section-label block">Requesting Organisation</label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C8C87]" />
                    <input
                      type="text"
                      placeholder="e.g. Acme Health Corp"
                      value={org}
                      onChange={(e) => setOrg(e.target.value)}
                      onBlur={() => setOrgTouched(true)}
                      className={cn(
                        'w-full bg-[#09090F] border rounded-xl py-3.5 pl-11 pr-4 text-sm text-[#F0F0EB] placeholder:text-[#4A4A47]',
                        'focus:outline-none transition-all',
                        orgTouched && !org.trim()
                          ? 'border-red-500/40 focus:border-red-500/60'
                          : 'border-white/10 focus:border-[#eca8d6]/50'
                      )}
                    />
                  </div>
                  {orgTouched && !org.trim() && (
                    <p className="font-mono-cc text-[10px] text-red-400">Organisation name is required</p>
                  )}
                </div>

                {/* Purpose */}
                <div className="space-y-1.5">
                  <label className="section-label block">Purpose of Data Use</label>
                  <div className="relative">
                    <HelpCircle className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C8C87]" />
                    <select
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                      className="w-full bg-[#09090F] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-[#F0F0EB] focus:outline-none focus:border-[#eca8d6]/50 transition-all appearance-none"
                    >
                      <option value="Marketing">Marketing &amp; Promotion</option>
                      <option value="KYC">User Verification (KYC)</option>
                      <option value="Analytics">Data Analytics</option>
                      <option value="Healthcare">Healthcare Services</option>
                      <option value="Security">Security Monitoring</option>
                    </select>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="flex items-start gap-3 bg-red-500/8 border border-red-500/20 rounded-xl p-4">
                    <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-red-400 leading-relaxed">{error}</p>
                  </div>
                )}

                {/* Success card */}
                {showSuccessAnimation && lastTxId && (
                  <div className="bg-[#eca8d6]/8 border border-[#eca8d6]/20 rounded-xl p-5 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 bg-[#eca8d6]/15 rounded-full flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-4 h-4 text-[#eca8d6]" />
                      </div>
                      <p className="text-sm font-semibold text-[#eca8d6]">Consent logged on-chain</p>
                    </div>
                    <div className="space-y-2">
                      <p className="section-label">Transaction ID</p>
                      <div className="flex items-center gap-2">
                        <input
                          readOnly
                          value={lastTxId}
                          className="flex-1 min-w-0 bg-[#09090F] border border-white/10 rounded-lg px-3 py-2 font-mono-cc text-xs text-[#eca8d6] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => void copyToClipboard(lastTxId, () => {
                            setTxIdCopied(true);
                            setTimeout(() => setTxIdCopied(false), 2000);
                          })}
                          className="flex-shrink-0 p-2 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition-all"
                        >
                          {txIdCopied
                            ? <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                            : <Clipboard className="w-3.5 h-3.5 text-[#8C8C87]" />
                          }
                        </button>
                      </div>
                      <a
                        href={`https://testnet.explorer.perawallet.app/tx/${lastTxId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono-cc text-xs text-[#eca8d6]/70 hover:text-[#eca8d6] transition-colors"
                      >
                        <ArrowUpRight className="w-3 h-3" />
                        View on Pera Explorer
                      </a>
                    </div>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading || !walletInitialized}
                  className="w-full flex items-center justify-center gap-2 bg-[#F0F0EB] hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed text-[#09090F] font-semibold text-sm h-[52px] rounded-full transition-all hover:-translate-y-0.5 group"
                >
                  {loading
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : <>
                        Authorize Consent
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </>
                  }
                </button>
              </form>
            </div>

            {/* Info card */}
            <div className="border border-[#eca8d6]/15 bg-[#eca8d6]/5 rounded-2xl p-6 flex gap-4">
              <div className="w-8 h-8 bg-[#eca8d6]/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <Shield className="w-4 h-4 text-[#eca8d6]" />
              </div>
              <div>
                <h4 className="text-sm font-semibold mb-1">Blockchain Verification</h4>
                <p className="text-xs text-[#8C8C87] leading-relaxed">
                  Every consent is recorded on Algorand as an immutable transaction — satisfying DPDP Act
                  §6 (validity), §8(7) (demonstrability), and §13 (right to withdraw).
                </p>
              </div>
            </div>
          </div>

          {/* ════════════════════════════════════
              RIGHT — Activity Log
          ════════════════════════════════════ */}
          <div className="lg:col-span-7">

            {/* Log header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center">
                  <History className="w-4 h-4 text-[#eca8d6]" />
                </div>
                <h2 className="font-display text-2xl">Activity Log</h2>
              </div>
              <span className="font-mono-cc text-[10px] text-[#8C8C87] border border-white/10 rounded-full px-3 py-1">
                {history.length} {history.length === 1 ? 'record' : 'records'}
              </span>
            </div>

            {/* Skeleton */}
            {!walletInitialized ? (
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="card-ink bg-[#0C0C18] rounded-2xl p-6 animate-pulse">
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-3 flex-1">
                        <div className="flex gap-2">
                          <div className="h-5 w-14 bg-white/8 rounded-full" />
                          <div className="h-5 w-28 bg-white/8 rounded-full" />
                        </div>
                        <div className="h-6 w-2/3 bg-white/8 rounded-lg" />
                        <div className="h-4 w-1/2 bg-white/8 rounded-lg" />
                      </div>
                      <div className="space-y-2">
                        <div className="h-9 w-28 bg-white/8 rounded-full" />
                        <div className="h-9 w-28 bg-white/8 rounded-full" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            /* Empty state */
            ) : history.length === 0 ? (
              <div className="card-ink bg-[#0C0C18] rounded-2xl p-16 flex flex-col items-center justify-center text-center border-dashed">
                <svg className="w-14 h-14 text-[#4A4A47] mb-5" viewBox="0 0 64 64" fill="none">
                  <rect x="12" y="8" width="40" height="48" rx="4" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M20 20h24M20 28h24M20 36h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <circle cx="46" cy="46" r="10" fill="#09090F" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M42 46l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <h3 className="font-display text-2xl text-[#F0F0EB] mb-2">No records yet</h3>
                <p className="text-xs text-[#8C8C87] max-w-[200px] leading-relaxed">
                  Fill the form and authorize a consent to log your first on-chain record.
                </p>
              </div>

            /* Records */
            ) : (
              <div className="space-y-3">
                {history.map((record) => (
                  <div
                    key={record.txId}
                    className={cn(
                      'group bg-[#0C0C18] border rounded-2xl p-6 transition-all',
                      record.status === 'revoked'
                        ? 'border-red-500/15 opacity-55'
                        : 'border-white/10 hover:border-white/20'
                    )}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                      <div className="space-y-2.5 min-w-0 flex-1">

                        {/* Status + txId */}
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className={cn(
                            'font-mono-cc text-[9px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full border',
                            record.status === 'active'
                              ? 'bg-[#4ade80]/10 text-[#4ade80] border-[#4ade80]/20'
                              : 'bg-red-500/10 text-red-400 border-red-500/20'
                          )}>
                            {record.status}
                          </span>
                          <span className="font-mono-cc text-[10px] text-[#4A4A47] truncate">
                            #{record.txId.substring(0, 16)}…
                          </span>
                        </div>

                        {/* Name + org */}
                        <div>
                          <h3 className="font-display text-xl group-hover:text-[#eca8d6] transition-colors truncate">
                            {record.name}
                          </h3>
                          <p className="text-sm text-[#8C8C87]">
                            Granted to{' '}
                            <span className="text-[#F0F0EB] font-medium">{record.org}</span>
                          </p>
                        </div>

                        {/* Meta */}
                        <div className="flex flex-wrap gap-4">
                          <div className="flex items-center gap-1.5">
                            <Shield className="w-3 h-3 text-[#eca8d6]" />
                            <span className="font-mono-cc text-[10px] text-[#8C8C87]">{record.purpose}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3 h-3 text-[#8C8C87]" />
                            <span className="font-mono-cc text-[10px] text-[#8C8C87]">
                              {new Date(record.timestamp).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex sm:flex-col gap-2 flex-shrink-0">
                        <a
                          href={`https://testnet.explorer.perawallet.app/tx/${record.txId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-1.5 border border-white/10 hover:border-white/25 bg-transparent px-4 h-9 rounded-full font-mono-cc text-[10px] text-[#8C8C87] hover:text-[#F0F0EB] transition-all"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Explorer
                        </a>
                        {record.status === 'active' && (
                          <button
                            onClick={() => openRevokeModal(record.txId)}
                            disabled={revokeLoadingId === record.txId}
                            className="flex items-center justify-center gap-1.5 border border-red-500/20 hover:border-red-500/50 hover:bg-red-500/10 px-4 h-9 rounded-full font-mono-cc text-[10px] text-red-400 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            {revokeLoadingId === record.txId
                              ? <Loader2 className="w-3 h-3 animate-spin" />
                              : <Power className="w-3 h-3" />
                            }
                            {revokeLoadingId === record.txId ? 'Revoking…' : 'Revoke'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Wallet strip */}
            <div className="mt-8 card-ink bg-[#0C0C18] rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="section-label mb-1.5">Active Wallet</p>
                <div className="flex items-center gap-2">
                  {walletInitialized ? (
                    <>
                      <p className="font-mono-cc text-xs text-[#eca8d6] truncate">
                        {walletAddress || 'Initialization failed'}
                      </p>
                      {walletAddress && (
                        <button
                          onClick={() => void copyToClipboard(walletAddress, () => {
                            setCopiedAddress(true);
                            setTimeout(() => setCopiedAddress(false), 2000);
                          })}
                          className="flex-shrink-0 p-1.5 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition-all"
                        >
                          {copiedAddress
                            ? <Check className="w-3 h-3 text-[#4ade80]" />
                            : <Clipboard className="w-3 h-3 text-[#8C8C87]" />
                          }
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="h-3.5 w-64 bg-white/8 rounded animate-pulse" />
                  )}
                </div>
              </div>
              <button
                onClick={() => void fetchBalance()}
                className="flex-shrink-0 flex items-center gap-1.5 border border-white/10 hover:border-white/25 px-4 h-9 rounded-full font-mono-cc text-[10px] text-[#8C8C87] hover:text-[#F0F0EB] transition-all"
              >
                <RefreshCw className="w-3 h-3" />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="border-t border-white/8 py-10 mt-10">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="text-[#8C8C87]">
              <path d="M19.5 21H17.1L15.3 14.9L13.2 21H10.8L13.8 12L11.7 5.5L5 21H2.5L10.5 3H13L15 9.5L17 3H19.5L17.4 9.5L21.5 21H19.5Z" />
            </svg>
            <span className="font-mono-cc text-[10px] text-[#8C8C87]">Powered by Algorand</span>
          </div>
          <p className="font-mono-cc text-[10px] text-[#4A4A47]">
            ConsentChain v1.0 · AlgoBharat Hack Series 3.0 · DPDP Act 2023
          </p>
          <Link to="/" className="font-mono-cc text-[10px] text-[#8C8C87] hover:text-[#F0F0EB] transition-colors">
            ← Back to home
          </Link>
        </div>
      </footer>

      {/* ── Revoke Modal ───────────────────────────────────────────────────── */}
      {showRevokeModal && pendingRevokeId && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={cancelRevoke}
        >
          <div
            className="bg-[#0C0C18] border border-white/12 rounded-2xl p-8 max-w-md w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <h3 className="font-display text-xl mb-1">Revoke Consent</h3>
                  <p className="text-xs text-[#8C8C87] leading-relaxed">
                    A revocation transaction will be recorded on-chain, satisfying DPDP Act §13
                    (right to withdraw). The original record is preserved. This cannot be undone.
                  </p>
                </div>
              </div>
              <button onClick={cancelRevoke} className="text-[#8C8C87] hover:text-[#F0F0EB] transition-colors ml-4 flex-shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="font-mono-cc text-[10px] text-[#4A4A47] bg-[#09090F] border border-white/8 rounded-lg px-3 py-2 mb-6 break-all">
              {pendingRevokeId}
            </p>

            <div className="flex gap-3">
              <button
                onClick={cancelRevoke}
                className="flex-1 h-11 border border-white/10 hover:border-white/25 rounded-full text-sm font-medium text-[#8C8C87] hover:text-[#F0F0EB] transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => void confirmRevoke()}
                className="flex-1 h-11 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 rounded-full text-sm font-semibold text-red-400 transition-all"
              >
                Confirm Revoke
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
