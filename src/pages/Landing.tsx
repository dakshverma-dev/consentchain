import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ShieldCheck,
  CheckCircle2,
  RotateCcw,
  Eye,
  Scale,
  Zap,
  Lock,
  Globe,
  Coins,
  FileText,
  BadgeCheck,
  ShieldAlert,
  Menu,
  X,
  Database,
  FileLock,
  SearchX,
  Receipt,
  Stethoscope,
  Banknote,
  ShoppingCart,
  GraduationCap,
  Building,
  Cpu,
} from 'lucide-react';

// ─── Marquee strip content ────────────────────────────────────────────────────
const MARQUEE_ITEMS = [
  'DPDP ACT 2023',
  'ALGORAND TESTNET',
  '§6 VALID CONSENT',
  '§8(7) DEMONSTRABILITY',
  '§13 RIGHT TO WITHDRAW',
  'IMMUTABLE AUDIT TRAIL',
  '4-SECOND FINALITY',
  'ZERO CHAIN REORG',
  'LEGALLY DEFENSIBLE',
  'ON-CHAIN CONSENT',
];

// ─── Hero cycling words ────────────────────────────────────────────────────────
const HERO_WORDS = ['Provable.', 'Immutable.', 'Compliant.', 'Verifiable.'];

// ─── FAQ data ─────────────────────────────────────────────────────────────────
const FAQS = [
  {
    q: 'What is the DPDP Act and why does it matter for organisations?',
    a: 'The Digital Personal Data Protection Act 2023 (India) requires organisations to obtain free, specific, informed, and unconditional consent before collecting personal data. Non-compliance can result in penalties up to ₹250 crore. ConsentChain provides a cryptographically provable audit trail satisfying §6, §8(7), and §13.',
  },
  {
    q: 'How exactly is consent stored on the Algorand blockchain?',
    a: "Each consent is a zero-value Algorand payment transaction. The transaction's note field contains a structured record: action type, data principal name, requesting organisation, purpose, and ISO-8601 timestamp. Algorand's immutability ensures no retroactive modification is possible.",
  },
  {
    q: 'What happens when consent is revoked?',
    a: 'Revocation creates a new on-chain transaction whose note references the original consent transaction ID (REF:<txId>). This satisfies DPDP Act §13 — right to withdraw — while preserving the complete immutable audit trail. Neither record is ever deleted.',
  },
  {
    q: 'Why Algorand over Ethereum or Solana?',
    a: "Algorand offers ~4-second finality with no risk of chain reorganisation, sub-cent transaction fees (≈ ₹0.08/record), and carbon-neutral proof-of-stake. For a legal compliance use-case where timestamping defensibility matters, Algorand's deterministic finality is critical.",
  },
  {
    q: 'Can an auditor verify a consent record independently?',
    a: "Yes. Every transaction ID can be verified on the Algorand Testnet Explorer without relying on ConsentChain's infrastructure. The note field is publicly readable — any auditor can confirm exact consent terms and timestamp directly on-chain.",
  },
  {
    q: 'Is this production-ready?',
    a: 'The current build is a hackathon prototype on Algorand Testnet. A production version would use a wallet connector (Pera / WalletConnect) instead of a hardcoded mnemonic, add E2E encryption for PII in the note field, and undergo formal legal review against notified DPDP rules.',
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/10">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between py-6 text-left gap-6 group"
      >
        <span className="text-base font-medium text-[#F0F0EB] group-hover:text-white transition-colors leading-snug">
          {q}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-[#8C8C87] flex-shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <p className="pb-6 text-sm text-[#8C8C87] leading-relaxed max-w-2xl">{a}</p>
      )}
    </div>
  );
}

function MarqueeStrip({ reverse = false }: { reverse?: boolean }) {
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="overflow-hidden flex">
      <div className={`flex flex-shrink-0 whitespace-nowrap gap-10 ${reverse ? 'animate-marquee' : 'animate-marquee-slow'}`}>
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-10">
            <span className="font-mono-cc text-xs font-medium tracking-[0.18em] text-[#8C8C87]">
              {item}
            </span>
            <span className="text-accent text-xs">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Landing() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const [wordVisible, setWordVisible] = useState(true);
  const wordTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Nav scroll effect
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Cycling hero word
  useEffect(() => {
    const cycle = () => {
      setWordVisible(false);
      wordTimerRef.current = setTimeout(() => {
        setWordIndex((i) => (i + 1) % HERO_WORDS.length);
        setWordVisible(true);
      }, 350);
    };
    const id = setInterval(cycle, 2800);
    return () => {
      clearInterval(id);
      if (wordTimerRef.current) clearTimeout(wordTimerRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#09090F] text-[#F0F0EB] overflow-x-hidden">

      {/* ══════ NAV ══════ */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'py-3 px-4'
            : 'py-5'
        }`}
      >
        <div
          className={`max-w-[1400px] mx-auto px-6 h-14 flex items-center justify-between transition-all duration-500 ${
            scrolled
              ? 'bg-[#09090F]/85 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl'
              : ''
          }`}
        >
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-7 h-7 bg-[#F0F0EB] rounded-lg flex items-center justify-center group-hover:bg-white transition-colors">
              <ShieldCheck className="w-4 h-4 text-[#09090F]" />
            </div>
            <span className="font-display text-base tracking-tight">ConsentChain</span>
            <sup className="text-[9px] text-[#8C8C87] mt-1 font-mono-cc">™</sup>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-8">
            {[
              ['Problem', '#problem'],
              ['Solution', '#solution'],
              ['Compliance', '#compliance'],
              ['Why Algorand', '#algorand'],
              ['FAQ', '#faq'],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="text-sm text-[#8C8C87] hover:text-[#F0F0EB] transition-colors"
              >
                {label}
              </a>
            ))}
          </div>

          {/* CTA */}
          <div className="flex items-center gap-3">
            <Link to="/app" className="btn-primary-sm">
              Launch App
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden p-2 text-[#8C8C87] hover:text-[#F0F0EB] transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden bg-[#111118] border border-white/10 rounded-2xl mx-4 mt-2 p-6 flex flex-col gap-5">
            {[
              ['Problem', '#problem'],
              ['Solution', '#solution'],
              ['Compliance', '#compliance'],
              ['Why Algorand', '#algorand'],
              ['FAQ', '#faq'],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="text-sm text-[#8C8C87] hover:text-[#F0F0EB] transition-colors"
              >
                {label}
              </a>
            ))}
            <Link
              to="/app"
              onClick={() => setMobileOpen(false)}
              className="btn-primary-sm w-fit"
            >
              Launch App <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </nav>

      {/* ══════ HERO ══════ */}
      <section className="relative min-h-screen flex flex-col justify-center pt-28 pb-20 grid-texture overflow-hidden">
        {/* Ambient glows */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] rounded-full bg-[#eca8d6]/5 blur-[120px] animate-glow-pulse pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] rounded-full bg-blue-600/5 blur-[100px] pointer-events-none" />

        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 relative z-10">
          <div className="max-w-4xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2.5 border border-white/12 rounded-full px-4 py-2 mb-10 animate-fade-up">
              <span className="animate-pulse-dot w-1.5 h-1.5 rounded-full bg-[#eca8d6]" />
              <span className="section-label text-[#eca8d6]">AlgoBharat Hack Series 3.0 · Algorand Testnet</span>
            </div>

            {/* Main headline */}
            <h1 className="font-display text-[clamp(52px,8vw,112px)] leading-[0.92] tracking-tight mb-0 animate-fade-up delay-100">
              New to consent
              <br />
              compliance?
            </h1>
            {/* Cycling italic word */}
            <div className="h-[clamp(60px,9vw,120px)] flex items-center overflow-hidden mb-8">
              <span
                key={wordIndex}
                className={`font-display-italic text-[clamp(52px,8vw,112px)] leading-[0.92] text-accent ${
                  wordVisible ? 'animate-word-in' : 'animate-word-out'
                }`}
              >
                {HERO_WORDS[wordIndex]}
              </span>
            </div>

            {/* Sub-copy */}
            <p className="text-lg text-[#8C8C87] leading-relaxed max-w-xl mb-10 animate-fade-up delay-200">
              ConsentChain logs every consent grant and revocation as an immutable Algorand
              transaction — giving data fiduciaries a cryptographically provable audit trail
              that satisfies the{' '}
              <span className="text-[#F0F0EB] font-medium">DPDP Act 2023</span>.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4 animate-fade-up delay-300">
              <Link to="/app" className="btn-primary">
                Launch App
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://testnet.explorer.perawallet.app"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                Pera Explorer
                <ArrowUpRight className="w-4 h-4 opacity-60" />
              </a>
            </div>
          </div>

          {/* Stats row */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 border-t border-white/10 animate-fade-up delay-400">
            {[
              { val: '~4s',      label: 'Transaction Finality',  sub: 'Deterministic, no reorg' },
              { val: '₹0.08',    label: 'Cost Per Record',       sub: 'Per consent transaction' },
              { val: '100%',     label: 'Tamper-Proof',          sub: 'Cryptographic guarantee' },
              { val: '3',        label: 'DPDP Sections',         sub: '§6  §8(7)  §13' },
            ].map((s) => (
              <div key={s.label} className="border-r border-b border-white/10 last:border-r-0 px-6 py-8 md:border-b-0">
                <p className="font-display text-5xl lg:text-6xl tracking-tight mb-1">{s.val}</p>
                <p className="text-sm font-semibold text-[#F0F0EB] mb-1">{s.label}</p>
                <p className="font-mono-cc text-xs text-[#8C8C87]">{s.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ MARQUEE ══════ */}
      <div className="border-y border-white/10 py-4 bg-[#0C0C18] overflow-hidden flex flex-col gap-3">
        <MarqueeStrip />
        <MarqueeStrip reverse />
      </div>

      {/* ══════ PROBLEM STATEMENT ══════ */}
      <section id="problem" className="border-b border-white/10 py-28 lg:py-36">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <p className="section-label mb-4">Problem Statement</p>
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 items-start">

            {/* Left — sticky headline */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <h2 className="font-display text-5xl lg:text-6xl leading-[0.95] tracking-tight mb-6">
                Consent management
                is{' '}
                <span className="display-italic text-red-400">fundamentally
                broken.</span>
              </h2>
              <p className="text-[#8C8C87] text-base leading-relaxed mb-6">
                India's DPDP Act 2023 is now in force. Organisations that process personal data
                must demonstrate valid consent on demand — but almost none can.
              </p>
              {/* Penalty callout */}
              <div className="border border-red-500/20 bg-red-500/5 rounded-2xl p-5">
                <p className="font-mono-cc text-[10px] text-red-400 uppercase tracking-widest mb-2">Current reality</p>
                <p className="font-display text-3xl text-red-400 mb-1">₹250 Cr</p>
                <p className="text-xs text-[#8C8C87] leading-relaxed">
                  Maximum penalty per violation under the DPDP Act. Most organisations
                  store consent in SQL databases they could edit at any time.
                </p>
              </div>
            </div>

            {/* Right — 4 problem cards */}
            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
              {[
                {
                  icon: <Database className="w-5 h-5" />,
                  color: '#f87171',
                  title: 'Centralised & Mutable',
                  desc: 'Consent records stored in internal databases can be silently modified, backdated, or deleted by anyone with DB access. There is no tamper-evident log.',
                  tag: 'Data Integrity',
                },
                {
                  icon: <SearchX className="w-5 h-5" />,
                  color: '#fb923c',
                  title: 'Impossible to Prove',
                  desc: 'When a regulator asks "did this user consent?", organisations produce internal logs that auditors must take on faith. There is no independent verification.',
                  tag: 'Demonstrability',
                },
                {
                  icon: <FileLock className="w-5 h-5" />,
                  color: '#facc15',
                  title: 'Revocations Untracked',
                  desc: "Users have no way to verify their withdrawal was actually recorded. Organisations have no proof of when — or whether — they stopped processing data.",
                  tag: 'Right to Withdraw',
                },
                {
                  icon: <Receipt className="w-5 h-5" />,
                  color: '#a78bfa',
                  title: 'Audits are Expensive',
                  desc: 'Compliance audits require costly manual review of internal logs that auditors must simply trust. A single audit can cost more than an entire year of consent infrastructure.',
                  tag: 'Audit Cost',
                },
              ].map((p) => (
                <div
                  key={p.title}
                  style={{ borderColor: `${p.color}22` } as React.CSSProperties}
                  className="bg-[#0C0C18] border rounded-2xl p-7 hover-lift group"
                >
                  <div
                    style={{ color: p.color, background: `${p.color}12`, borderColor: `${p.color}25` } as React.CSSProperties}
                    className="w-10 h-10 rounded-xl border flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"
                  >
                    {p.icon}
                  </div>
                  <div
                    style={{ color: p.color } as React.CSSProperties}
                    className="font-mono-cc text-[9px] uppercase tracking-widest mb-2"
                  >
                    {p.tag}
                  </div>
                  <h3 className="font-display text-xl mb-2">{p.title}</h3>
                  <p className="text-xs text-[#8C8C87] leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════ OUR SOLUTION ══════ */}
      <section id="solution" className="bg-[#0C0C18] border-b border-white/10 py-28 lg:py-36">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <p className="section-label mb-4">Our Solution</p>
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 items-start">

            {/* Left — 4 solution points */}
            <div className="lg:col-span-7 space-y-4">
              {[
                {
                  n: '01',
                  title: 'Blockchain replaces the database',
                  problem: 'Centralised & Mutable',
                  solution: 'Every consent event is written as an Algorand transaction. The blockchain is append-only and cryptographically sealed — no administrator can alter or delete a record once it\'s confirmed.',
                  color: '#eca8d6',
                },
                {
                  n: '02',
                  title: 'Public verifiability by default',
                  problem: 'Impossible to Prove',
                  solution: 'Each transaction carries a full readable note field on the public Algorand ledger. Any regulator, auditor, or data principal can verify the exact consent terms and timestamp — no login, no vendor trust required.',
                  color: '#4ade80',
                },
                {
                  n: '03',
                  title: 'On-chain revocation trail',
                  problem: 'Revocations Untracked',
                  solution: 'Withdrawing consent creates a CONSENT_REVOKED transaction that references the original by Transaction ID. The full history — grant and revocation — lives permanently on-chain. Data principals receive the txId as proof.',
                  color: '#60a5fa',
                },
                {
                  n: '04',
                  title: 'Instant, zero-cost audit',
                  problem: 'Audits are Expensive',
                  solution: 'Because records are public and structured (ACTION | Name | Org | Purpose | Timestamp), automated compliance pipelines can pull and verify consent history for any user in milliseconds — at the cost of a single API call.',
                  color: '#fb923c',
                },
              ].map((s) => (
                <div
                  key={s.n}
                  className="card-ink bg-[#09090F] rounded-2xl p-7 flex gap-6 hover-lift group"
                >
                  <div className="flex-shrink-0 pt-0.5">
                    <span
                      style={{ color: s.color } as React.CSSProperties}
                      className="font-mono-cc text-xs font-semibold"
                    >
                      {s.n}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <h3 className="font-display text-xl">{s.title}</h3>
                      <span
                        style={{ color: s.color, borderColor: `${s.color}30` } as React.CSSProperties}
                        className="font-mono-cc text-[9px] uppercase tracking-widest border rounded-full px-2 py-0.5"
                      >
                        fixes: {s.problem}
                      </span>
                    </div>
                    <p className="text-sm text-[#8C8C87] leading-relaxed">{s.solution}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Right — sticky summary */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
              <h2 className="font-display text-5xl lg:text-6xl leading-[0.95] tracking-tight">
                ConsentChain
                fixes this —{' '}
                <span className="display-italic text-accent">end to end.</span>
              </h2>
              <p className="text-[#8C8C87] text-base leading-relaxed">
                We replace every mutable, unverifiable, trust-based consent record with
                an immutable, publicly verifiable, cryptographically signed Algorand transaction.
              </p>

              {/* Architecture note */}
              <div className="card-ink bg-[#09090F] rounded-2xl p-6 space-y-4">
                <p className="section-label">Technical Architecture</p>
                <div className="space-y-3">
                  {[
                    ['Consent Note Format', 'CONSENT_GIVEN | Name | Org | Purpose | ISO-8601'],
                    ['Revocation Format', 'CONSENT_REVOKED | REF:<txId> | ISO-8601'],
                    ['Transaction Type', 'Zero-value Algorand payment (0 ALGO)'],
                    ['Signing', 'ED25519 private key, Algorand protocol'],
                    ['Finality', '~4 seconds, no reorg possible'],
                    ['Verification', 'Pera Explorer — no API key required'],
                  ].map(([label, val]) => (
                    <div key={label} className="flex flex-col gap-0.5">
                      <p className="font-mono-cc text-[9px] text-[#8C8C87] uppercase tracking-widest">{label}</p>
                      <p className="font-mono-cc text-xs text-[#eca8d6]">{val}</p>
                    </div>
                  ))}
                </div>
              </div>

              <Link to="/app" className="btn-primary-sm inline-flex">
                See it live <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══════ USE CASES ══════ */}
      <section className="border-b border-white/10 py-28 lg:py-36">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <p className="section-label mb-4">Use Cases</p>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
            <h2 className="font-display text-5xl lg:text-6xl leading-[0.95] tracking-tight">
              Any industry that
              <br />
              <span className="display-italic text-accent">touches personal data.</span>
            </h2>
            <p className="text-[#8C8C87] text-base leading-relaxed max-w-xs lg:text-right">
              The DPDP Act applies to every data fiduciary operating in India —
              across every sector.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                icon: <Stethoscope className="w-5 h-5" />,
                industry: 'Healthcare',
                title: 'Patient data consent',
                desc: 'Hospitals and health-tech platforms must log consent before accessing or sharing patient records, diagnostic data, or treatment history under DPDP §6.',
                examples: ['EMR platforms', 'Telemedicine apps', 'Insurance portals'],
              },
              {
                icon: <Banknote className="w-5 h-5" />,
                industry: 'Fintech & Banking',
                title: 'KYC & credit data',
                desc: "KYC processes, credit bureau queries, and account aggregation all require demonstrable consent. Regulators increasingly require audit trails for data principal's rights.",
                examples: ['Neo-banks', 'Lending platforms', 'Account aggregators'],
              },
              {
                icon: <ShoppingCart className="w-5 h-5" />,
                industry: 'E-commerce',
                title: 'Marketing preferences',
                desc: 'Consent for targeted advertising, personalisation, and behavioural analytics must be obtained, documented, and revocable at any time per §13.',
                examples: ['Retail platforms', 'Loyalty programmes', 'Ad-tech'],
              },
              {
                icon: <GraduationCap className="w-5 h-5" />,
                industry: 'EdTech',
                title: 'Parental & minor consent',
                desc: "EdTech platforms collecting data on children require verifiable parental consent. Blockchain timestamping provides irrefutable proof of when consent was obtained.",
                examples: ['K-12 platforms', 'Tutoring apps', 'Skill platforms'],
              },
              {
                icon: <Building className="w-5 h-5" />,
                industry: 'Government & Public',
                title: 'Citizen data processing',
                desc: 'Government digital services collecting Aadhaar-linked or demographic data need transparent consent mechanisms that citizens can independently audit.',
                examples: ['DigiLocker', 'ONDC', 'e-governance portals'],
              },
              {
                icon: <Cpu className="w-5 h-5" />,
                industry: 'SaaS & Enterprise',
                title: 'Workforce & analytics',
                desc: 'B2B SaaS platforms processing employee or customer analytics data must maintain consent records for their enterprise clients to remain DPDP-compliant downstream.',
                examples: ['HR platforms', 'CRMs', 'Data pipelines'],
              },
            ].map((uc) => (
              <div
                key={uc.industry}
                className="card-ink bg-[#0C0C18] rounded-2xl p-7 hover-lift group flex flex-col"
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 bg-[#eca8d6]/8 border border-[#eca8d6]/20 rounded-xl flex items-center justify-center text-[#eca8d6] group-hover:bg-[#eca8d6]/15 transition-all">
                    {uc.icon}
                  </div>
                  <div>
                    <p className="font-mono-cc text-[9px] text-[#8C8C87] uppercase tracking-widest">{uc.industry}</p>
                    <p className="font-semibold text-sm">{uc.title}</p>
                  </div>
                </div>
                <p className="text-xs text-[#8C8C87] leading-relaxed flex-1 mb-5">{uc.desc}</p>
                <div className="flex flex-wrap gap-1.5 border-t border-white/8 pt-4">
                  {uc.examples.map((ex) => (
                    <span key={ex} className="font-mono-cc text-[9px] text-[#8C8C87] border border-white/10 rounded-full px-2 py-0.5">
                      {ex}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ HOW IT WORKS ══════ */}
      <section id="how-it-works" className="bg-[#0C0C18] border-b border-white/10 py-28 lg:py-36">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 items-start">
            {/* Left — sticky header */}
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <p className="section-label mb-4">Getting started</p>
              <h2 className="font-display text-5xl lg:text-6xl leading-[1.0] tracking-tight mb-6">
                How it<br />
                <span className="display-italic text-accent">works.</span>
              </h2>
              <p className="text-[#8C8C87] text-base leading-relaxed mb-8 max-w-xs">
                Three steps from form submission to an immutable on-chain consent record.
              </p>
              <Link to="/app" className="btn-primary-sm">
                Try it now <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Right — steps */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              {[
                {
                  n: '01',
                  icon: <FileText className="w-5 h-5" />,
                  title: 'Fill the consent form',
                  desc: "Enter the data principal's name, the requesting organisation, and the specific purpose of data use. Each field maps directly to DPDP Act §6 validity requirements — free, specific, informed, and unconditional.",
                  tag: 'Form Input',
                },
                {
                  n: '02',
                  icon: <ShieldCheck className="w-5 h-5" />,
                  title: 'Sign & broadcast on Algorand',
                  desc: 'A zero-value Algorand payment transaction is constructed with a structured note field containing all consent details. It is signed with the account key and submitted to Algorand Testnet, reaching finality in ~4 seconds.',
                  tag: 'Blockchain',
                },
                {
                  n: '03',
                  icon: <BadgeCheck className="w-5 h-5" />,
                  title: 'Immutable audit record confirmed',
                  desc: 'The full Transaction ID appears in the app — copy it or open directly in Pera Explorer. The record is now permanently on-chain. Revocation creates a separate transaction referencing the original, satisfying §13.',
                  tag: 'Verified',
                },
              ].map((step) => (
                <div
                  key={step.n}
                  className="card-ink bg-[#09090F] rounded-2xl p-8 hover-lift flex flex-col sm:flex-row gap-6 group"
                >
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 rounded-xl bg-[#F0F0EB]/5 border border-white/10 flex items-center justify-center text-[#eca8d6] group-hover:bg-[#eca8d6]/10 transition-all">
                      {step.icon}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="font-mono-cc text-xs text-[#8C8C87]">{step.n}</span>
                      <span className="text-[10px] font-mono-cc uppercase tracking-widest text-[#8C8C87] border border-white/10 rounded-full px-2.5 py-0.5">
                        {step.tag}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl mb-2">{step.title}</h3>
                    <p className="text-sm text-[#8C8C87] leading-relaxed">{step.desc}</p>
                  </div>
                  <div className="flex-shrink-0 self-start">
                    <span className="font-display text-6xl text-white/5 group-hover:text-white/8 transition-all">{step.n}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════ DPDP COMPLIANCE ══════ */}
      <section id="compliance" className="border-b border-white/10 py-28 lg:py-36">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <p className="section-label mb-4">Legal foundation</p>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
            <h2 className="font-display text-5xl lg:text-7xl leading-[0.95] tracking-tight max-w-xl">
              DPDP Act compliance,<br />
              <span className="display-italic text-accent">by design.</span>
            </h2>
            <p className="text-[#8C8C87] text-base leading-relaxed max-w-xs lg:text-right">
              Every architectural decision maps to a specific provision of the
              Digital Personal Data Protection Act 2023.
            </p>
          </div>

          {/* 3 compliance cards */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            {[
              {
                section: '§ 6',
                title: 'Valid Consent',
                color: '#4ade80',
                bg: 'rgba(74,222,128,0.05)',
                border: 'rgba(74,222,128,0.20)',
                icon: <CheckCircle2 className="w-5 h-5" />,
                points: ['Free — zero cost, no coercion', 'Specific — purpose stored on-chain', 'Informed — org name in record', 'Unconditional — standalone tx'],
                desc: 'Each transaction note stores name, organisation, purpose, and timestamp — satisfying all four validity conditions.',
              },
              {
                section: '§ 8(7)',
                title: 'Demonstrability',
                color: '#60a5fa',
                bg: 'rgba(96,165,250,0.05)',
                border: 'rgba(96,165,250,0.20)',
                icon: <Eye className="w-5 h-5" />,
                points: ['Cryptographic proof of consent', 'Publicly verifiable on-chain', 'No dependency on vendor DB', 'Algorand consensus timestamp'],
                desc: 'Data fiduciaries can prove consent was obtained by pointing auditors to a public blockchain transaction.',
              },
              {
                section: '§ 13',
                title: 'Right to Withdraw',
                color: '#eca8d6',
                bg: 'rgba(236,168,214,0.05)',
                border: 'rgba(236,168,214,0.20)',
                icon: <RotateCcw className="w-5 h-5" />,
                points: ['One-click revocation flow', 'Revocation stored on-chain', 'References original consent txId', 'Original record preserved'],
                desc: 'Revocation creates a CONSENT_REVOKED transaction that references the original, completing the immutable audit trail.',
              },
            ].map((c) => (
              <div
                key={c.section}
                style={{ background: c.bg, borderColor: c.border } as React.CSSProperties}
                className="border rounded-2xl p-8 hover-lift"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div
                    style={{ color: c.color, background: `${c.color}18`, borderColor: `${c.color}30` } as React.CSSProperties}
                    className="w-10 h-10 rounded-xl border flex items-center justify-center"
                  >
                    {c.icon}
                  </div>
                  <div>
                    <p className="font-mono-cc text-xs text-[#8C8C87]">{c.section}</p>
                    <p className="font-semibold text-sm">{c.title}</p>
                  </div>
                </div>
                <ul className="space-y-2.5 mb-6">
                  {c.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 text-sm text-[#C0C0BC]">
                      <span
                        style={{ background: c.color } as React.CSSProperties}
                        className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                      />
                      {pt}
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-[#8C8C87] leading-relaxed border-t border-white/8 pt-5">{c.desc}</p>
              </div>
            ))}
          </div>

          {/* Penalty callout */}
          <div className="border border-[#eca8d6]/20 bg-[#eca8d6]/5 rounded-2xl p-8 flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-12 h-12 bg-[#eca8d6]/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-6 h-6 text-[#eca8d6]" />
            </div>
            <div className="flex-1">
              <h3 className="font-display text-2xl mb-1">Non-compliance: up to ₹250 crore penalty</h3>
              <p className="text-[#8C8C87] text-sm leading-relaxed">
                The Data Protection Board of India can levy significant fines for failure to obtain or demonstrate
                valid consent. ConsentChain turns compliance from a liability into a cryptographically
                provable asset.
              </p>
            </div>
            <Link to="/app" className="btn-primary-sm flex-shrink-0">
              Start logging <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════ WHY ALGORAND ══════ */}
      <section id="algorand" className="bg-[#0C0C18] border-b border-white/10 py-28 lg:py-36">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <p className="section-label mb-4">Infrastructure</p>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
            <h2 className="font-display text-5xl lg:text-7xl leading-[0.95] tracking-tight">
              Why<br />
              <span className="display-italic text-accent">Algorand?</span>
            </h2>
            <p className="text-[#8C8C87] text-base leading-relaxed max-w-xs lg:text-right">
              For legal compliance, blockchain properties that matter most
              are finality, cost, and verifiability.
            </p>
          </div>

          {/* 4 stat cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { icon: <Zap className="w-5 h-5" />, val: '~4 sec', label: 'Transaction Finality', desc: 'Irreversible. No chain reorganisation ever possible.' },
              { icon: <Coins className="w-5 h-5" />, val: '₹0.08', label: 'Cost Per Record', desc: '0.001 ALGO per transaction. Thousands of records for pennies.' },
              { icon: <Globe className="w-5 h-5" />, val: '100%', label: 'Public Verifiability', desc: 'Any auditor can verify directly on Algorand block explorer.' },
              { icon: <Lock className="w-5 h-5" />, val: 'Net 0', label: 'Carbon Neutral', desc: 'Pure proof-of-stake. No mining, no energy waste.' },
            ].map((s) => (
              <div key={s.label} className="card-ink bg-[#09090F] rounded-2xl p-8 hover-lift group">
                <div className="w-10 h-10 bg-[#eca8d6]/8 border border-[#eca8d6]/20 rounded-xl flex items-center justify-center text-[#eca8d6] mb-6 group-hover:bg-[#eca8d6]/15 transition-all">
                  {s.icon}
                </div>
                <p className="font-display text-4xl tracking-tight mb-1">{s.val}</p>
                <p className="font-semibold text-sm mb-2">{s.label}</p>
                <p className="text-xs text-[#8C8C87] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>

          {/* Comparison table */}
          <div className="card-ink bg-[#09090F] rounded-2xl overflow-hidden">
            <div className="grid grid-cols-4 px-8 py-4 border-b border-white/10">
              {['Chain', 'Finality', 'Fee / tx', 'Reorg Risk'].map((h) => (
                <p key={h} className="font-mono-cc text-xs text-[#8C8C87] uppercase tracking-widest">{h}</p>
              ))}
            </div>
            {[
              { chain: 'Algorand', finality: '~4 sec', fee: '0.001 ALGO', reorg: 'None', highlight: true },
              { chain: 'Ethereum', finality: '~12 min', fee: '$1 – $50', reorg: 'Possible', highlight: false },
              { chain: 'Solana',   finality: '~30 sec', fee: '~$0.001',  reorg: 'Possible', highlight: false },
              { chain: 'Polygon',  finality: '~2 min',  fee: '~$0.01',   reorg: 'Possible', highlight: false },
            ].map((row) => (
              <div
                key={row.chain}
                className={`grid grid-cols-4 px-8 py-5 border-b border-white/8 last:border-b-0 transition-colors ${
                  row.highlight ? 'bg-[#eca8d6]/6' : 'hover:bg-white/2'
                }`}
              >
                <span className={`text-sm flex items-center gap-2 ${row.highlight ? 'font-semibold' : 'text-[#8C8C87]'}`}>
                  {row.highlight && <span className="w-1.5 h-1.5 rounded-full bg-[#eca8d6]" />}
                  {row.chain}
                </span>
                <span className={`text-sm ${row.highlight ? '' : 'text-[#8C8C87]'}`}>{row.finality}</span>
                <span className={`text-sm ${row.highlight ? '' : 'text-[#8C8C87]'}`}>{row.fee}</span>
                <span className={`text-sm font-mono-cc ${row.reorg === 'None' ? 'text-[#4ade80] font-semibold' : 'text-[#8C8C87]'}`}>
                  {row.reorg}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ FEATURES BENTO ══════ */}
      <section className="border-b border-white/10 py-28 lg:py-36">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <p className="section-label mb-4">Features</p>
          <h2 className="font-display text-5xl lg:text-7xl leading-[0.95] tracking-tight mb-16">
            Everything you need for<br />
            <span className="display-italic text-accent">compliant consent.</span>
          </h2>

          {/* Bento grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                icon: <ShieldCheck className="w-6 h-6" />,
                title: 'Immutable Audit Trail',
                desc: 'Every consent event is permanently recorded on-chain. No deletion, no modification — ever. Cryptographic proof by default.',
                large: false,
              },
              {
                icon: <Scale className="w-6 h-6" />,
                title: 'DPDP Act Aligned',
                desc: 'Architecture maps directly to §6 (validity), §8(7) (demonstrability), and §13 (withdrawal) of the Digital Personal Data Protection Act 2023.',
                large: false,
              },
              {
                icon: <Eye className="w-6 h-6" />,
                title: 'Public Verifiability',
                desc: 'Any auditor verifies a consent record by checking the transaction ID on the public Algorand block explorer — no API keys, no vendor dependency.',
                large: false,
              },
              {
                icon: <RotateCcw className="w-6 h-6" />,
                title: 'One-Click Revocation',
                desc: 'Data principals withdraw consent in seconds. Revocation is recorded on-chain, referencing the original consent, with a modal confirmation to prevent accidents.',
                large: false,
              },
              {
                icon: <FileText className="w-6 h-6" />,
                title: 'Structured Note Format',
                desc: 'Consent notes follow a parseable schema: ACTION | Name | Org | Purpose | Timestamp — suitable for automated compliance reporting and audit pipelines.',
                large: false,
              },
              {
                icon: <Globe className="w-6 h-6" />,
                title: 'Persistent History',
                desc: 'Full consent history persists in localStorage across page refreshes. Each entry links directly to the block explorer and shows ISO-formatted timestamps.',
                large: false,
              },
            ].map((f) => (
              <div
                key={f.title}
                className="card-ink bg-[#0C0C18] rounded-2xl p-8 hover-lift group flex flex-col"
              >
                <div className="w-12 h-12 bg-[#F0F0EB]/5 border border-white/10 rounded-xl flex items-center justify-center text-[#eca8d6] mb-6 group-hover:bg-[#eca8d6]/10 transition-all">
                  {f.icon}
                </div>
                <h3 className="font-display text-2xl mb-3">{f.title}</h3>
                <p className="text-sm text-[#8C8C87] leading-relaxed flex-1">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ CTA (INVERTED) ══════ */}
      <section className="section-inverted border-b border-[#09090F]/10 py-28 lg:py-36 relative overflow-hidden">
        {/* Decorative large text watermark */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 font-display text-[200px] leading-none text-[#09090F]/5 pointer-events-none select-none whitespace-nowrap">
          CONSENT
        </div>

        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <p className="font-mono-cc text-xs uppercase tracking-widest text-[#5A5A55] mb-5">Ready?</p>
              <h2 className="font-display text-5xl lg:text-[80px] leading-[0.92] tracking-tight mb-6 text-[#09090F]">
                Make consent<br />
                <span className="display-italic">provable today.</span>
              </h2>
              <p className="text-[#5A5A55] text-base leading-relaxed max-w-md mb-10">
                Launch the app and log your first consent record to the Algorand blockchain
                in under 30 seconds — completely free on Testnet.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/app"
                  className="inline-flex items-center gap-2 bg-[#09090F] text-[#F0F0EB] font-semibold text-sm px-7 h-[52px] rounded-full hover:bg-[#09090F]/85 transition-all hover:-translate-y-0.5"
                >
                  Launch ConsentChain
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="https://testnet.explorer.perawallet.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[#09090F]/20 text-[#09090F] font-semibold text-sm px-7 h-[52px] rounded-full hover:border-[#09090F]/50 hover:bg-[#09090F]/5 transition-all hover:-translate-y-0.5"
                >
                  Browse Explorer
                  <ArrowUpRight className="w-4 h-4 opacity-50" />
                </a>
              </div>
            </div>

            {/* Right — mini stat cards */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                { val: '₹250 Cr', label: 'Max DPDP penalty avoided' },
                { val: '<₹0.10', label: 'Per consent logged' },
                { val: '4 sec', label: 'To blockchain finality' },
                { val: '∞', label: 'Records — no cap' },
              ].map((s) => (
                <div key={s.label} className="card-dark rounded-2xl p-6">
                  <p className="font-display text-3xl text-[#F0F0EB] mb-1">{s.val}</p>
                  <p className="text-xs text-[#8C8C87] leading-snug">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════ FAQ ══════ */}
      <section id="faq" className="bg-[#0C0C18] border-b border-white/10 py-28 lg:py-36">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-12 gap-16">
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <p className="section-label mb-4">FAQ</p>
              <h2 className="font-display text-4xl lg:text-5xl leading-[1.0] tracking-tight mb-5">
                Getting started<br />on ConsentChain.
              </h2>
              <p className="text-[#8C8C87] text-sm leading-relaxed">
                Everything you need to know about DPDP compliance, how the blockchain
                integration works, and why Algorand is the right choice.
              </p>
            </div>
            <div className="lg:col-span-8">
              {FAQS.map((item) => (
                <FAQItem key={item.q} q={item.q} a={item.a} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════ FOOTER ══════ */}
      <footer className="py-20">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-16">
            {/* Brand */}
            <div className="col-span-2 md:col-span-4 lg:col-span-2">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-7 h-7 bg-[#F0F0EB] rounded-lg flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-[#09090F]" />
                </div>
                <span className="font-display text-base">ConsentChain</span>
              </div>
              <p className="text-sm text-[#8C8C87] leading-relaxed max-w-[220px] mb-6">
                DPDP Act 2023 compliant consent logging on the Algorand blockchain.
              </p>
              <div className="flex items-center gap-2">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" className="text-[#8C8C87]">
                  <path d="M19.5 21H17.1L15.3 14.9L13.2 21H10.8L13.8 12L11.7 5.5L5 21H2.5L10.5 3H13L15 9.5L17 3H19.5L17.4 9.5L21.5 21H19.5Z" />
                </svg>
                <span className="font-mono-cc text-xs text-[#8C8C87]">Powered by Algorand</span>
              </div>
            </div>

            <div>
              <p className="font-mono-cc text-xs uppercase tracking-widest text-[#8C8C87] mb-5">App</p>
              <ul className="space-y-3 text-sm text-[#8C8C87]">
                <li><Link to="/app" className="hover:text-[#F0F0EB] transition-colors">Launch App</Link></li>
                <li><a href="https://testnet.explorer.perawallet.app" target="_blank" rel="noopener noreferrer" className="hover:text-[#F0F0EB] transition-colors">Pera Explorer</a></li>
                <li><a href="https://bank.testnet.algorand.network" target="_blank" rel="noopener noreferrer" className="hover:text-[#F0F0EB] transition-colors">Testnet Faucet</a></li>
              </ul>
            </div>

            <div>
              <p className="font-mono-cc text-xs uppercase tracking-widest text-[#8C8C87] mb-5">Compliance</p>
              <ul className="space-y-3 text-sm text-[#8C8C87]">
                <li><a href="#compliance" className="hover:text-[#F0F0EB] transition-colors">DPDP Act §6</a></li>
                <li><a href="#compliance" className="hover:text-[#F0F0EB] transition-colors">DPDP Act §8(7)</a></li>
                <li><a href="#compliance" className="hover:text-[#F0F0EB] transition-colors">DPDP Act §13</a></li>
              </ul>
            </div>

            <div>
              <p className="font-mono-cc text-xs uppercase tracking-widest text-[#8C8C87] mb-5">Resources</p>
              <ul className="space-y-3 text-sm text-[#8C8C87]">
                <li><a href="https://algorand.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#F0F0EB] transition-colors">Algorand</a></li>
                <li><a href="https://dorahacks.io" target="_blank" rel="noopener noreferrer" className="hover:text-[#F0F0EB] transition-colors">DoraHacks</a></li>
                <li><a href="#faq" className="hover:text-[#F0F0EB] transition-colors">FAQ</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="font-mono-cc text-xs text-[#8C8C87]">
              © 2025 ConsentChain — Built for AlgoBharat Hack Series 3.0
            </p>
            <p className="font-mono-cc text-xs text-[#8C8C87]">
              ⚠ Testnet only · Not legal advice
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
