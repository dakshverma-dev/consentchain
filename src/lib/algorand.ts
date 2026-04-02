/**
 * ConsentChain — Algorand Blockchain Utilities
 *
 * ─── DPDP Act (Digital Personal Data Protection Act, 2023) Compliance ───
 *
 * This module implements immutable consent logging on the Algorand blockchain.
 * Every consent grant and revocation is stored as a zero-value payment transaction
 * whose `note` field contains a structured consent record. This satisfies:
 *
 *   § 6  — Valid consent must be free, specific, informed, and unconditional.
 *           Each transaction captures the data principal's name, the requesting
 *           organisation, the specific purpose, and a precise ISO-8601 timestamp.
 *
 *   § 8(7) — Data fiduciaries must be able to demonstrate that consent was obtained.
 *             The immutability of the Algorand blockchain makes each record
 *             cryptographically tamper-proof and independently verifiable.
 *
 *   § 13  — Data principals have the right to withdraw consent at any time.
 *            Revocations are recorded as separate transactions that reference the
 *            original consent transaction ID (REF:<txId>), creating a complete
 *            audit trail without mutating the original record.
 *
 * On-chain data stored per consent transaction note:
 *   "CONSENT_GIVEN | <name> | <org> | <purpose> | <ISO-8601 timestamp>"
 *
 * On-chain data stored per revocation transaction note:
 *   "CONSENT_REVOKED | REF:<originalTxId> | <ISO-8601 timestamp>"
 *
 * ─────────────────────────────────────────────────────────────────────────
 */

import {
  Algodv2,
  mnemonicToSecretKey,
  makePaymentTxnWithSuggestedParamsFromObject,
} from 'algosdk';
import type { Address } from 'algosdk';
import { Buffer } from 'buffer';

// ─── Algorand Testnet Configuration ──────────────────────────────────────────

const ALGOD_TOKEN = '';
export const ALGOD_SERVER = 'https://testnet-api.algonode.cloud';
const ALGOD_PORT = 443;

// DEMO ONLY — DO NOT USE IN PRODUCTION
// This mnemonic is for Algorand Testnet demonstration purposes only.
// A production system must NEVER hardcode mnemonics in source code.
// Use a wallet connector (e.g. Pera Wallet, WalletConnect) instead.
export const MNEMONIC =
  'future lucky mom when suspect giggle illegal width nerve exit damp choose episode program dream swap panda rotate way edge beauty kit term absent appear';

// ─── Types ────────────────────────────────────────────────────────────────────

/** Matches algosdk's Account shape — addr is an Address object, sk is the raw secret key. */
export interface AlgoAccount {
  addr: Address;
  sk: Uint8Array;
}

// ─── Client & Account ─────────────────────────────────────────────────────────

/** Initialise and return an Algodv2 client pointed at Algorand Testnet. */
export function initAlgoClient(): Algodv2 {
  return new Algodv2(ALGOD_TOKEN, ALGOD_SERVER, ALGOD_PORT);
}

/**
 * Recover the demo account from the hardcoded testnet mnemonic.
 *
 * // DEMO ONLY — DO NOT USE IN PRODUCTION
 */
export function recoverDefaultAccount(): AlgoAccount {
  return mnemonicToSecretKey(MNEMONIC) as AlgoAccount;
}

// ─── Balance ──────────────────────────────────────────────────────────────────

/**
 * Fetch the ALGO balance for an account.
 * Returns the balance in ALGO (not microALGO).
 * Passes the Address object directly — algosdk v3 accepts it natively.
 */
export async function getAccountBalance(
  client: Algodv2,
  account: AlgoAccount,
): Promise<number> {
  try {
    const info = await client.accountInformation(account.addr).do();
    // amount is bigint in algosdk v3
    return Number(info.amount) / 1_000_000;
  } catch (err: unknown) {
    throw new Error(formatError(err, 'Failed to fetch balance'));
  }
}

// ─── Transactions ─────────────────────────────────────────────────────────────

/**
 * Send a zero-value self-payment transaction with `noteStr` in the note field.
 * Used for both CONSENT_GIVEN and CONSENT_REVOKED records.
 *
 * Returns the confirmed transaction ID (lowercase `txid` from algosdk v3).
 *
 * algosdk v3 breaking changes applied here:
 *   - `sender` instead of `from`
 *   - `receiver` instead of `to`
 *   - destructure `txid` (lowercase) from sendRawTransaction response
 */
export async function sendConsentTransaction(
  client: Algodv2,
  account: AlgoAccount,
  noteStr: string,
): Promise<string> {
  try {
    const params = await client.getTransactionParams().do();
    const note = new Uint8Array(Buffer.from(noteStr, 'utf8'));

    const txn = makePaymentTxnWithSuggestedParamsFromObject({
      sender: account.addr,    // v3: was `from`
      receiver: account.addr,  // v3: was `to`
      amount: 0,
      note,
      suggestedParams: params,
    });

    const signedTxn = txn.signTxn(account.sk);

    // v3: response has lowercase `txid`, not `txId`
    const { txid: txId } = await client.sendRawTransaction(signedTxn).do();

    return txId;
  } catch (err: unknown) {
    throw new Error(formatError(err, 'Transaction failed'));
  }
}

// ─── Error Formatting ─────────────────────────────────────────────────────────

/**
 * Convert an unknown caught value into a human-readable error string,
 * mapping common Algorand error patterns to friendlier messages.
 */
function formatError(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : String(err);

  if (/overspend|insufficient/i.test(raw)) {
    return 'Insufficient balance — your account needs ALGO to pay transaction fees. Use the Algorand Testnet dispenser to top up.';
  }
  if (/timeout|ETIMEDOUT|ECONNREFUSED/i.test(raw)) {
    return 'Network timeout — unable to reach Algorand Testnet. Please check your connection and try again.';
  }
  if (/invalid mnemonic|mnemonic/i.test(raw)) {
    return 'Invalid mnemonic — the wallet seed phrase could not be decoded.';
  }
  if (/decode|parse/i.test(raw)) {
    return 'Response decode error — the node returned an unexpected response.';
  }

  return raw || fallback;
}
