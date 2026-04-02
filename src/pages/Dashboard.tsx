import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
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

// ─── Utility ──────────────────────────────────────────────────────────────────

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Component ────────────────────────────────────────────────────────────────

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
    } catch {
      // Clipboard API unavailable in non-HTTPS contexts — silently ignore
    }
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

      addRecord({
        txId,
        name: name.trim(),
        org: org.trim(),
        purpose,
        timestamp,
        status: 'active',
      });

      setLastTxId(txId);
      setShowSuccessAnimation(true);
      setName('');
      setOrg('');
      setNameTouched(false);
      setOrgTouched(false);
      void fetchBalance();

      // Auto-hide success banner after 10 seconds
      setTimeout(() => setShowSuccessAnimation(false), 10_000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to log consent to Algorand.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // ── handleRevokeConsent (called after modal confirmation) ──────────────────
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
      const msg = err instanceof Error ? err.message : 'Failed to revoke consent.';
      setError(msg);
    } finally {
      setRevokeLoadingId(null);
    }
  };

  const openRevokeModal = (txId: string) => {
    setPendingRevokeId(txId);
    setShowRevokeModal(true);
  };

  const confirmRevoke = async () => {
    if (!pendingRevokeId) return;
    const id = pendingRevokeId;
    setShowRevokeModal(false);
    setPendingRevokeId(null);
    await handleRevokeConsent(id);
  };

  const cancelRevoke = () => {
    setShowRevokeModal(false);
    setPendingRevokeId(null);
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#0A192F] text-white font-sans selection:bg-blue-500/30">

      {/* ── Navbar ── */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="hidden md:flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Home
            </Link>
            <div className="hidden md:block h-5 w-px bg-white/10" />
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">ConsentChain</h1>
                <p className="text-[10px] uppercase tracking-widest text-blue-400 font-semibold">DPDP Act Compliant</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-col items-end">
              <p className="text-[10px] uppercase text-gray-400 font-bold">Node Status</p>
              <div className="flex items-center gap-2">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  walletInitialized ? "bg-green-500 animate-pulse" : "bg-yellow-500 animate-pulse"
                )} />
                <span className="text-xs font-medium text-gray-200">Algorand Testnet</span>
              </div>
            </div>
            <div className="h-10 w-[1px] bg-white/10 hidden md:block" />
            <div className="flex flex-col items-end">
              <p className="text-[10px] uppercase text-gray-400 font-bold">Wallet Balance</p>
              {walletInitialized ? (
                <p className="text-sm font-mono font-bold text-blue-400">{balance.toFixed(4)} ALGO</p>
              ) : (
                <div className="h-4 w-24 bg-white/10 rounded animate-pulse mt-0.5" />
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── Testnet Warning Banner ── */}
      <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2.5 text-center">
        <p className="text-amber-400 text-xs font-semibold">
          ⚠ TESTNET — This application runs on Algorand Testnet only. No real ALGO is used.
        </p>
      </div>

      {/* ── Main Content ── */}
      <main className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">

          {/* ── Left Column: Form ── */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                <Shield className="w-32 h-32" />
              </div>

              <div className="relative z-10">
                <h2 className="text-2xl font-bold mb-2">Issue New Consent</h2>
                <p className="text-gray-400 text-sm mb-8">Securely log verifiable user consent on the blockchain.</p>

                <form onSubmit={(e) => { void handleGiveConsent(e); }} className="space-y-6">

                  {/* Name field */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                      <input
                        type="text"
                        placeholder="e.g. John Doe"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        onBlur={() => setNameTouched(true)}
                        className={cn(
                          "w-full bg-black/40 border rounded-xl py-3.5 pl-12 pr-4 focus:outline-none focus:ring-2 transition-all placeholder:text-gray-600",
                          nameTouched && !name.trim()
                            ? "border-red-500/50 focus:ring-red-500/30 focus:border-red-500/50"
                            : "border-white/10 focus:ring-blue-500/50 focus:border-blue-500/50"
                        )}
                      />
                    </div>
                    {nameTouched && !name.trim() && (
                      <p className="text-red-400 text-xs ml-1">Full name is required</p>
                    )}
                  </div>

                  {/* Organisation field */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">Requesting Organisation</label>
                    <div className="relative">
                      <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                      <input
                        type="text"
                        placeholder="e.g. Acme Health Corp"
                        value={org}
                        onChange={(e) => setOrg(e.target.value)}
                        onBlur={() => setOrgTouched(true)}
                        className={cn(
                          "w-full bg-black/40 border rounded-xl py-3.5 pl-12 pr-4 focus:outline-none focus:ring-2 transition-all placeholder:text-gray-600",
                          orgTouched && !org.trim()
                            ? "border-red-500/50 focus:ring-red-500/30 focus:border-red-500/50"
                            : "border-white/10 focus:ring-blue-500/50 focus:border-blue-500/50"
                        )}
                      />
                    </div>
                    {orgTouched && !org.trim() && (
                      <p className="text-red-400 text-xs ml-1">Organisation name is required</p>
                    )}
                  </div>

                  {/* Purpose dropdown */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">Purpose of Data Use</label>
                    <div className="relative">
                      <HelpCircle className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                      <select
                        value={purpose}
                        onChange={(e) => setPurpose(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all appearance-none"
                      >
                        <option value="Marketing">Marketing &amp; Promotion</option>
                        <option value="KYC">User Verification (KYC)</option>
                        <option value="Analytics">Data Analytics</option>
                        <option value="Healthcare">Healthcare Services</option>
                        <option value="Security">Security Monitoring</option>
                      </select>
                    </div>
                  </div>

                  {/* Error message */}
                  {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-xs flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <p>{error}</p>
                    </div>
                  )}

                  {/* Success animation block */}
                  {showSuccessAnimation && lastTxId && (
                    <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                          <CheckCircle2 className="w-5 h-5 text-green-400" />
                        </div>
                        <p className="text-green-400 text-sm font-semibold">Consent logged on-chain!</p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Transaction ID</p>
                        <div className="flex items-center gap-2">
                          <input
                            readOnly
                            value={lastTxId}
                            className="flex-1 min-w-0 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-blue-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => void copyToClipboard(lastTxId, () => {
                              setTxIdCopied(true);
                              setTimeout(() => setTxIdCopied(false), 2000);
                            })}
                            className="flex-shrink-0 p-2 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition-all"
                            title="Copy transaction ID"
                          >
                            {txIdCopied
                              ? <Check className="w-4 h-4 text-green-400" />
                              : <Clipboard className="w-4 h-4 text-gray-400" />
                            }
                          </button>
                        </div>
                        <a
                          href={`https://testnet.explorer.perawallet.app/tx/${lastTxId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          View on Pera Explorer
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Submit button */}
                  <button
                    type="submit"
                    disabled={loading || !walletInitialized}
                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 group"
                  >
                    {loading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <span>Authorize Consent</span>
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Info card */}
            <div className="bg-blue-600/5 border border-blue-500/10 rounded-2xl p-6">
              <div className="flex gap-4">
                <AlertCircle className="w-6 h-6 text-blue-400 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-sm mb-1">Blockchain Verification</h4>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Every consent action is recorded on the Algorand blockchain, creating an immutable,
                    legally defensible audit trail compliant with the DPDP Act 2023 — specifically
                    §6 (valid consent), §8(7) (demonstrability), and §13 (right to withdraw).
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right Column: Activity Log ── */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center">
                  <History className="w-4 h-4 text-blue-400" />
                </div>
                <h2 className="text-2xl font-bold">Activity Log</h2>
              </div>
              <span className="bg-white/5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-gray-400">
                {history.length} {history.length === 1 ? 'Record' : 'Records'}
              </span>
            </div>

            {/* Skeleton shimmer while wallet initialises */}
            {!walletInitialized ? (
              <div className="space-y-4">
                {[0, 1].map((i) => (
                  <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 animate-pulse">
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-3 flex-1">
                        <div className="flex gap-3">
                          <div className="h-5 w-16 bg-white/10 rounded-full" />
                          <div className="h-5 w-32 bg-white/10 rounded-full" />
                        </div>
                        <div className="h-6 w-2/3 bg-white/10 rounded" />
                        <div className="h-4 w-1/2 bg-white/10 rounded" />
                        <div className="flex gap-4">
                          <div className="h-4 w-20 bg-white/10 rounded" />
                          <div className="h-4 w-24 bg-white/10 rounded" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-9 w-28 bg-white/10 rounded-xl" />
                        <div className="h-9 w-28 bg-white/10 rounded-xl" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            /* Empty state */
            ) : history.length === 0 ? (
              <div className="bg-white/5 border border-dashed border-white/10 rounded-3xl p-16 flex flex-col items-center justify-center text-center">
                <svg
                  className="w-16 h-16 text-gray-700 mb-6"
                  viewBox="0 0 64 64"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect x="12" y="8" width="40" height="48" rx="4" stroke="currentColor" strokeWidth="2" />
                  <path d="M20 20h24M20 28h24M20 36h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="46" cy="46" r="10" fill="#0A192F" stroke="currentColor" strokeWidth="2" />
                  <path d="M42 46l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <h3 className="text-xl font-bold text-gray-300">No consent records yet</h3>
                <p className="text-gray-500 text-sm max-w-xs mt-2">
                  Fill in the form and click "Authorize Consent" to log your first on-chain record.
                </p>
              </div>

            /* History list */
            ) : (
              <div className="space-y-4">
                {history.map((record) => (
                  <div
                    key={record.txId}
                    className={cn(
                      "group bg-white/5 border rounded-2xl p-6 transition-all",
                      record.status === 'revoked'
                        ? "border-red-500/20 opacity-60"
                        : "border-white/10 hover:border-white/20"
                    )}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                      <div className="space-y-3 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className={cn(
                            "px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border",
                            record.status === 'active'
                              ? "bg-green-500/20 text-green-300 border-green-500/30"
                              : "bg-red-500/20 text-red-300 border-red-500/30"
                          )}>
                            {record.status}
                          </span>
                          <span className="text-[10px] font-mono text-gray-500 truncate">
                            #{record.txId.substring(0, 16)}…
                          </span>
                        </div>

                        <div>
                          <h3 className="text-lg font-bold group-hover:text-blue-400 transition-colors uppercase tracking-tight truncate">
                            {record.name}
                          </h3>
                          <p className="text-sm text-gray-400">
                            Granted to <span className="text-gray-200 font-semibold">{record.org}</span>
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-4 text-xs">
                          <div className="flex items-center gap-1.5 text-gray-400">
                            <Shield className="w-3.5 h-3.5 text-blue-500" />
                            <span>{record.purpose}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-400">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{new Date(record.timestamp).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex sm:flex-col gap-2 flex-shrink-0">
                        <a
                          href={`https://testnet.explorer.perawallet.app/tx/${record.txId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border border-white/10"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>View Explorer</span>
                        </a>
                        {record.status === 'active' && (
                          <button
                            onClick={() => openRevokeModal(record.txId)}
                            disabled={revokeLoadingId === record.txId}
                            className="flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all border border-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {revokeLoadingId === record.txId ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Power className="w-4 h-4" />
                            )}
                            <span>{revokeLoadingId === record.txId ? 'Revoking…' : 'Revoke Access'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Wallet address + refresh */}
            <div className="mt-12 p-6 border border-white/10 rounded-2xl bg-black/20 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-center md:text-left min-w-0 flex-1">
                <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-1">Active Wallet</p>
                <div className="flex items-center gap-2 justify-center md:justify-start">
                  {walletInitialized ? (
                    <>
                      <p className="text-sm font-mono text-blue-400 break-all truncate">
                        {walletAddress || 'Initialization failed'}
                      </p>
                      {walletAddress && (
                        <button
                          onClick={() => void copyToClipboard(walletAddress, () => {
                            setCopiedAddress(true);
                            setTimeout(() => setCopiedAddress(false), 2000);
                          })}
                          className="flex-shrink-0 p-1.5 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition-all"
                          title="Copy wallet address"
                        >
                          {copiedAddress
                            ? <Check className="w-3.5 h-3.5 text-green-400" />
                            : <Clipboard className="w-3.5 h-3.5 text-gray-400" />
                          }
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="h-4 w-64 bg-white/10 rounded animate-pulse" />
                  )}
                </div>
              </div>
              <button
                onClick={() => void fetchBalance()}
                className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/10 flex-shrink-0"
                title="Refresh Balance"
              >
                <RefreshCw className="w-5 h-5 text-gray-400" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="mt-20 border-t border-white/5 py-12">
        <div className="container mx-auto px-6 text-center space-y-3">
          <div className="flex items-center justify-center gap-3 opacity-50">
            <ShieldCheck className="w-5 h-5" />
            <span className="font-bold tracking-widest text-xs uppercase underline decoration-blue-500 underline-offset-4">
              ConsentChain Protocol v1.0
            </span>
          </div>
          <p className="text-gray-500 text-xs">
            Built for AlgoBharat Hack Series 3.0 &bull; DPDP Act 2023 Compliant
          </p>
          {/* Powered by Algorand badge */}
          <div className="flex items-center justify-center gap-2 pt-1">
            {/* Algorand "A" logo mark */}
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="text-gray-500"
              aria-label="Algorand logo"
            >
              <path d="M19.5 21H17.1L15.3 14.9L13.2 21H10.8L13.8 12L11.7 5.5L5 21H2.5L10.5 3H13L15 9.5L17 3H19.5L17.4 9.5L21.5 21H19.5Z" />
            </svg>
            <span className="text-gray-500 text-xs font-semibold tracking-wider">Powered by Algorand</span>
          </div>
        </div>
      </footer>

      {/* ── Revoke Confirmation Modal ── */}
      {showRevokeModal && pendingRevokeId && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={cancelRevoke}
        >
          <div
            className="bg-[#0F2744] border border-white/10 rounded-2xl p-8 max-w-md w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold mb-1">Revoke Consent</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    A revocation transaction will be recorded on-chain, permanently marking this consent
                    as withdrawn. This satisfies DPDP Act §13 (right to withdraw consent). This action
                    cannot be undone.
                  </p>
                </div>
              </div>
              <button onClick={cancelRevoke} className="text-gray-500 hover:text-gray-300 transition-colors ml-4 flex-shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs font-mono text-gray-500 bg-black/40 rounded-lg px-3 py-2 mb-6 break-all">
              Ref: {pendingRevokeId}
            </p>

            <div className="flex gap-3">
              <button
                onClick={cancelRevoke}
                className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-semibold transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => void confirmRevoke()}
                className="flex-1 py-3 bg-red-600 hover:bg-red-500 rounded-xl text-sm font-bold transition-all"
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
