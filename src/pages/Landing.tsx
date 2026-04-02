import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  ExternalLink,
  CheckCircle2,
  Lock,
  FileText,
  Zap,
  Globe,
  RotateCcw,
  Eye,
  Scale,
  Clock,
  Coins,
  ShieldAlert,
  BadgeCheck,
} from 'lucide-react';

// ─── Utility ──────────────────────────────────────────────────────────────────

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

// ─── FAQ Data ─────────────────────────────────────────────────────────────────

const FAQ_ITEMS = [
  {
    q: 'What is the DPDP Act and why does it matter?',
    a: 'The Digital Personal Data Protection Act 2023 (India) mandates that organisations must obtain free, specific, informed, and unconditional consent before collecting or processing personal data. Non-compliance can result in penalties up to ₹250 crore. ConsentChain provides a cryptographically provable audit trail satisfying §6, §8(7), and §13.',
  },
  {
    q: 'How does ConsentChain store consent on-chain?',
    a: 'Each consent action is recorded as a zero-value Algorand payment transaction. The transaction note field contains a structured record: action type, data principal name, requesting organisation, purpose, and ISO-8601 timestamp. The Algorand blockchain\'s immutability ensures no retroactive modification is possible.',
  },
  {
    q: 'What happens when a user revokes consent?',
    a: 'Revocation creates a new transaction whose note references the original consent transaction ID (REF:<txId>). This satisfies DPDP Act §13 — the right to withdraw consent — while preserving the complete audit trail. Neither record is ever deleted.',
  },
  {
    q: 'Why Algorand and not Ethereum or Solana?',
    a: 'Algorand offers 4-second finality, sub-cent transaction fees (≈ ₹0.08 per record), carbon-neutral proof-of-stake, and no risk of chain reorganisation. For a compliance use-case where legal defensibility matters, Algorand\'s deterministic finality is critical.',
  },
  {
    q: 'Can I verify a consent record independently?',
    a: 'Yes. Every transaction ID can be verified on the Algorand Testnet Explorer (testnet.explorer.perawallet.app). Since the note field is publicly readable, any auditor can confirm the exact consent terms and timestamp without relying on ConsentChain\'s infrastructure.',
  },
  {
    q: 'Is this production-ready?',
    a: 'The current build is a hackathon prototype running on Algorand Testnet. A production version would integrate a wallet connector (Pera / WalletConnect) instead of a hardcoded mnemonic, add end-to-end encryption for PII in the note field, and include formal legal review against the DPDP rules when notified.',
  },
];

// ─── Components ───────────────────────────────────────────────────────────────

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/10">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between py-5 text-left gap-4 group"
      >
        <span className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors">
          {q}
        </span>
        <ChevronDown
          className={cn(
            'w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
      </button>
      {open && (
        <p className="pb-5 text-sm text-gray-400 leading-relaxed">{a}</p>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#060E1E] text-white font-sans selection:bg-blue-500/30">

      {/* ══════════════════════════════════════════
          NAV
      ══════════════════════════════════════════ */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#060E1E]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow shadow-blue-600/40">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">ConsentChain</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm text-gray-400">
            <a href="#how-it-works" className="hover:text-white transition-colors">How it works</a>
            <a href="#compliance" className="hover:text-white transition-colors">DPDP Compliance</a>
            <a href="#why-algorand" className="hover:text-white transition-colors">Why Algorand</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </div>

          <Link
            to="/app"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold px-5 py-2.5 rounded-lg transition-all shadow shadow-blue-600/30"
          >
            Launch App
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </nav>

      {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
      <section className="relative overflow-hidden border-b border-white/5">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 left-1/4 w-[300px] h-[300px] bg-purple-600/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 pt-24 pb-28 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5 text-xs font-semibold text-blue-400 mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              AlgoBharat Hack Series 3.0 — Built on Algorand Testnet
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-[1.05] tracking-tight mb-6">
              New to consent
              <br />
              <span className="text-blue-400">compliance?</span>
              <br />
              Start here.
            </h1>

            <p className="text-lg text-gray-400 leading-relaxed max-w-xl mb-10">
              ConsentChain logs every consent grant and revocation as an immutable
              Algorand transaction — giving data fiduciaries a cryptographically
              provable audit trail that satisfies the{' '}
              <span className="text-white font-semibold">DPDP Act 2023</span>.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                to="/app"
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-7 py-4 rounded-xl transition-all shadow-lg shadow-blue-600/30 text-sm"
              >
                Launch App
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://testnet.explorer.perawallet.app"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold px-7 py-4 rounded-xl transition-all text-sm"
              >
                Pera Explorer
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </a>
            </div>
          </div>

          {/* Stats row */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-px bg-white/5 rounded-2xl overflow-hidden border border-white/5">
            {[
              { label: 'Transaction Finality', value: '~4 sec', icon: <Zap className="w-4 h-4" /> },
              { label: 'Cost per Record', value: '< ₹0.10', icon: <Coins className="w-4 h-4" /> },
              { label: 'Tamper-Proof', value: '100%', icon: <Lock className="w-4 h-4" /> },
              { label: 'DPDP Sections', value: '§6 §8(7) §13', icon: <Scale className="w-4 h-4" /> },
            ].map((s) => (
              <div key={s.label} className="bg-[#060E1E] px-8 py-6 flex flex-col gap-1">
                <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold mb-1">
                  {s.icon}
                  {s.label}
                </div>
                <p className="text-2xl font-black text-white">{s.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════ */}
      <section id="how-it-works" className="border-b border-white/5 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-3">Getting started</p>
          <h2 className="text-4xl md:text-5xl font-black mb-4">How ConsentChain works.</h2>
          <p className="text-gray-400 text-base max-w-xl mb-16">
            Three steps from form submission to an immutable on-chain consent record.
          </p>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                icon: <FileText className="w-6 h-6 text-blue-400" />,
                title: 'Fill the consent form',
                desc: 'Enter the data principal\'s name, the requesting organisation, and the specific purpose of data use (e.g. KYC, Healthcare, Marketing). Each field maps directly to DPDP Act §6 validity requirements.',
                tag: 'Form Input',
              },
              {
                step: '02',
                icon: <ShieldCheck className="w-6 h-6 text-blue-400" />,
                title: 'Sign & broadcast on Algorand',
                desc: 'A zero-value Algorand payment transaction is constructed with a structured note field containing all consent details. It is signed with the account private key and submitted to Algorand Testnet.',
                tag: 'Blockchain',
              },
              {
                step: '03',
                icon: <BadgeCheck className="w-6 h-6 text-blue-400" />,
                title: 'Immutable audit record',
                desc: 'Within ~4 seconds the transaction reaches finality. The full Transaction ID appears in the app for copying and direct verification on the Pera Explorer — no ConsentChain infrastructure required.',
                tag: 'Verified',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white/3 border border-white/10 rounded-2xl p-8 hover:border-blue-500/30 hover:bg-white/5 transition-all group"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="w-12 h-12 bg-blue-600/10 rounded-xl flex items-center justify-center border border-blue-500/20 group-hover:bg-blue-600/20 transition-all">
                    {item.icon}
                  </div>
                  <span className="text-4xl font-black text-white/5 group-hover:text-white/10 transition-all">
                    {item.step}
                  </span>
                </div>
                <div className="inline-block bg-white/5 border border-white/10 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">
                  {item.tag}
                </div>
                <h3 className="text-lg font-bold mb-3">{item.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          DPDP COMPLIANCE
      ══════════════════════════════════════════ */}
      <section id="compliance" className="border-b border-white/5 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-3">Legal foundation</p>
          <h2 className="text-4xl md:text-5xl font-black mb-4">DPDP Act compliance,<br />by design.</h2>
          <p className="text-gray-400 text-base max-w-xl mb-16">
            Every architectural decision in ConsentChain maps to a specific provision
            of the Digital Personal Data Protection Act 2023.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {[
              {
                section: '§ 6',
                title: 'Valid Consent',
                icon: <CheckCircle2 className="w-5 h-5 text-green-400" />,
                color: 'green',
                points: [
                  'Free — no coercion, zero-cost record',
                  'Specific — purpose is explicitly stored',
                  'Informed — organisation name on-chain',
                  'Unconditional — standalone transaction',
                ],
                desc: 'Each transaction note stores name, organisation, purpose, and timestamp — satisfying all four validity conditions.',
              },
              {
                section: '§ 8(7)',
                title: 'Demonstrability',
                icon: <Eye className="w-5 h-5 text-blue-400" />,
                color: 'blue',
                points: [
                  'Cryptographic proof of consent',
                  'Publicly verifiable on-chain',
                  'No dependency on vendor records',
                  'Timestamp from Algorand consensus',
                ],
                desc: 'Data fiduciaries can prove consent was obtained by pointing auditors to a public blockchain transaction — no need to trust internal logs.',
              },
              {
                section: '§ 13',
                title: 'Right to Withdraw',
                icon: <RotateCcw className="w-5 h-5 text-purple-400" />,
                color: 'purple',
                points: [
                  'One-click revocation flow',
                  'Revocation stored on-chain',
                  'References original consent txId',
                  'Original record is never deleted',
                ],
                desc: 'Revocation creates a CONSENT_REVOKED transaction that references the original, preserving the complete immutable audit trail.',
              },
            ].map((item) => (
              <div
                key={item.section}
                className={cn(
                  'border rounded-2xl p-8 hover:scale-[1.01] transition-all',
                  item.color === 'green' && 'bg-green-500/5 border-green-500/20 hover:border-green-500/40',
                  item.color === 'blue' && 'bg-blue-500/5 border-blue-500/20 hover:border-blue-500/40',
                  item.color === 'purple' && 'bg-purple-500/5 border-purple-500/20 hover:border-purple-500/40',
                )}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center',
                    item.color === 'green' && 'bg-green-500/10',
                    item.color === 'blue' && 'bg-blue-500/10',
                    item.color === 'purple' && 'bg-purple-500/10',
                  )}>
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{item.section}</p>
                    <p className="font-bold">{item.title}</p>
                  </div>
                </div>
                <ul className="space-y-2 mb-5">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 text-sm text-gray-300">
                      <span className={cn(
                        'w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0',
                        item.color === 'green' && 'bg-green-400',
                        item.color === 'blue' && 'bg-blue-400',
                        item.color === 'purple' && 'bg-purple-400',
                      )} />
                      {pt}
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-gray-500 leading-relaxed border-t border-white/5 pt-5">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Penalty callout */}
          <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-8 flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-6 h-6 text-amber-400" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg mb-1">Non-compliance penalty: up to ₹250 crore</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                The DPDP Act empowers the Data Protection Board of India to levy significant fines
                for failure to obtain or demonstrate valid consent. ConsentChain turns compliance
                from a liability into a cryptographically provable asset.
              </p>
            </div>
            <Link
              to="/app"
              className="flex-shrink-0 flex items-center gap-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-400 font-bold text-sm px-5 py-3 rounded-xl transition-all"
            >
              Start logging
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          WHY ALGORAND
      ══════════════════════════════════════════ */}
      <section id="why-algorand" className="border-b border-white/5 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-3">Infrastructure</p>
          <h2 className="text-4xl md:text-5xl font-black mb-4">Why Algorand?</h2>
          <p className="text-gray-400 text-base max-w-xl mb-16">
            For legal compliance, the blockchain properties that matter most are
            finality, cost, and verifiability — Algorand leads on all three.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {[
              {
                icon: <Zap className="w-5 h-5 text-yellow-400" />,
                bg: 'bg-yellow-500/10 border-yellow-500/20',
                title: '~4 Second Finality',
                desc: 'Transactions are irreversibly final in under 4 seconds with no risk of chain reorganisation — critical for legal timestamping.',
              },
              {
                icon: <Coins className="w-5 h-5 text-green-400" />,
                bg: 'bg-green-500/10 border-green-500/20',
                title: '< ₹0.10 Per Record',
                desc: 'Algorand fees are 0.001 ALGO (≈ ₹0.08). Recording thousands of consent events costs less than a single SMS.',
              },
              {
                icon: <Globe className="w-5 h-5 text-blue-400" />,
                bg: 'bg-blue-500/10 border-blue-500/20',
                title: 'Publicly Verifiable',
                desc: 'Every transaction is publicly readable on Algorand\'s block explorer. Auditors verify records without relying on ConsentChain.',
              },
              {
                icon: <Lock className="w-5 h-5 text-purple-400" />,
                bg: 'bg-purple-500/10 border-purple-500/20',
                title: 'Carbon-Neutral PoS',
                desc: 'Pure Proof-of-Stake — no mining, no energy waste. Algorand is one of the few carbon-neutral Layer 1 blockchains.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className={cn(
                  'border rounded-2xl p-6 hover:scale-[1.02] transition-all cursor-default',
                  item.bg,
                )}
              >
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-4', item.bg)}>
                  {item.icon}
                </div>
                <h3 className="font-bold mb-2">{item.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Comparison table */}
          <div className="bg-white/3 border border-white/10 rounded-2xl overflow-hidden">
            <div className="grid grid-cols-4 text-xs font-bold uppercase tracking-widest text-gray-500 px-8 py-4 border-b border-white/10 bg-white/3">
              <span>Chain</span>
              <span className="text-center">Finality</span>
              <span className="text-center">Fee / Tx</span>
              <span className="text-center">Reorganisation</span>
            </div>
            {[
              { chain: 'Algorand', finality: '~4 sec', fee: '0.001 ALGO', reorg: 'Impossible', highlight: true },
              { chain: 'Ethereum', finality: '~12 min', fee: '$1–$50', reorg: 'Possible', highlight: false },
              { chain: 'Solana', finality: '~30 sec', fee: '~$0.001', reorg: 'Possible', highlight: false },
              { chain: 'Polygon', finality: '~2 min', fee: '~$0.01', reorg: 'Possible', highlight: false },
            ].map((row) => (
              <div
                key={row.chain}
                className={cn(
                  'grid grid-cols-4 px-8 py-4 border-b border-white/5 text-sm transition-colors',
                  row.highlight
                    ? 'bg-blue-500/10 text-white font-semibold'
                    : 'text-gray-400 hover:bg-white/3',
                )}
              >
                <span className="flex items-center gap-2">
                  {row.highlight && <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />}
                  {row.chain}
                </span>
                <span className="text-center">{row.finality}</span>
                <span className="text-center">{row.fee}</span>
                <span className={cn('text-center', row.reorg === 'Impossible' ? 'text-green-400 font-bold' : '')}>
                  {row.reorg}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FEATURES GRID
      ══════════════════════════════════════════ */}
      <section className="border-b border-white/5 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-3">Features</p>
          <h2 className="text-4xl md:text-5xl font-black mb-16">Everything you need for<br />compliant consent management.</h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                icon: <ShieldCheck className="w-5 h-5 text-blue-400" />,
                title: 'Immutable Audit Trail',
                desc: 'Every consent event is permanently recorded on-chain. No deletion, no modification — ever.',
              },
              {
                icon: <Clock className="w-5 h-5 text-blue-400" />,
                title: 'Cryptographic Timestamps',
                desc: 'Algorand consensus provides tamper-proof timestamps tied to block production — legally stronger than a server clock.',
              },
              {
                icon: <RotateCcw className="w-5 h-5 text-blue-400" />,
                title: 'One-Click Revocation',
                desc: 'Data principals can withdraw consent in seconds. The revocation is recorded on-chain with a reference to the original consent.',
              },
              {
                icon: <Eye className="w-5 h-5 text-blue-400" />,
                title: 'Public Verifiability',
                desc: 'Any auditor can verify a consent record by checking the transaction ID on Algorand\'s public block explorer — no API keys needed.',
              },
              {
                icon: <FileText className="w-5 h-5 text-blue-400" />,
                title: 'Structured Note Format',
                desc: 'Consent notes follow a parseable format: ACTION | Name | Org | Purpose | Timestamp — suitable for automated compliance reporting.',
              },
              {
                icon: <Globe className="w-5 h-5 text-blue-400" />,
                title: 'Persistent History',
                desc: 'Full consent history is persisted in localStorage so records survive page refresh. Each entry links directly to the block explorer.',
              },
            ].map((f) => (
              <div
                key={f.title}
                className="bg-white/3 border border-white/10 rounded-2xl p-7 hover:border-blue-500/30 hover:bg-white/5 transition-all group"
              >
                <div className="w-10 h-10 bg-blue-600/10 border border-blue-500/20 rounded-xl flex items-center justify-center mb-5 group-hover:bg-blue-600/20 transition-all">
                  {f.icon}
                </div>
                <h3 className="font-bold mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          CTA BAND
      ══════════════════════════════════════════ */}
      <section className="border-b border-white/5 py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-transparent to-purple-600/10 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 text-center relative">
          <h2 className="text-4xl md:text-5xl font-black mb-4">
            Ready to make consent
            <span className="text-blue-400"> provable?</span>
          </h2>
          <p className="text-gray-400 text-base mb-10 max-w-lg mx-auto">
            Launch the app and log your first consent record to the Algorand blockchain
            in under 30 seconds — completely free on Testnet.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to="/app"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 py-4 rounded-xl transition-all shadow-lg shadow-blue-600/30 text-sm"
            >
              Launch ConsentChain
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="https://testnet.explorer.perawallet.app"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold px-8 py-4 rounded-xl transition-all text-sm"
            >
              Browse Testnet Explorer
              <ExternalLink className="w-4 h-4 text-gray-400" />
            </a>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FAQ
      ══════════════════════════════════════════ */}
      <section id="faq" className="border-b border-white/5 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-16">
            <div className="lg:col-span-4">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-3">FAQ</p>
              <h2 className="text-4xl font-black mb-4">Getting started on ConsentChain.</h2>
              <p className="text-gray-400 text-sm leading-relaxed">
                Everything you need to know about how ConsentChain works,
                DPDP Act requirements, and why Algorand is the right chain for compliance.
              </p>
            </div>
            <div className="lg:col-span-8">
              {FAQ_ITEMS.map((item) => (
                <FAQItem key={item.q} q={item.q} a={item.a} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════ */}
      <footer className="py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold">ConsentChain</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed max-w-[200px]">
                DPDP Act 2023 compliant consent logging on the Algorand blockchain.
              </p>
              {/* Algorand badge */}
              <div className="flex items-center gap-1.5 mt-5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-gray-500">
                  <path d="M19.5 21H17.1L15.3 14.9L13.2 21H10.8L13.8 12L11.7 5.5L5 21H2.5L10.5 3H13L15 9.5L17 3H19.5L17.4 9.5L21.5 21H19.5Z" />
                </svg>
                <span className="text-xs text-gray-500 font-semibold">Powered by Algorand</span>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-5">App</p>
              <ul className="space-y-3 text-sm text-gray-400">
                <li><Link to="/app" className="hover:text-white transition-colors">Launch App</Link></li>
                <li><a href="https://testnet.explorer.perawallet.app" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Pera Explorer</a></li>
                <li><a href="https://bank.testnet.algorand.network" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Testnet Faucet</a></li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-5">Compliance</p>
              <ul className="space-y-3 text-sm text-gray-400">
                <li><a href="#compliance" className="hover:text-white transition-colors">DPDP Act §6</a></li>
                <li><a href="#compliance" className="hover:text-white transition-colors">DPDP Act §8(7)</a></li>
                <li><a href="#compliance" className="hover:text-white transition-colors">DPDP Act §13</a></li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-5">Resources</p>
              <ul className="space-y-3 text-sm text-gray-400">
                <li><a href="https://algorand.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Algorand</a></li>
                <li><a href="https://dorahacks.io" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">DoraHacks</a></li>
                <li><a href="#faq" className="hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-600">
              © 2025 ConsentChain. Built for AlgoBharat Hack Series 3.0.
            </p>
            <p className="text-xs text-gray-600">
              ⚠ Testnet only — no real ALGO is used. Not legal advice.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
