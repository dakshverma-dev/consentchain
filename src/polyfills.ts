import { Buffer } from 'buffer';

// Extend the Window interface so TypeScript knows about these Node.js globals
// without resorting to `any` casts.
declare global {
  interface Window {
    Buffer: typeof Buffer;
    global: typeof globalThis;
    // process.env is shimmed by vite.config.ts `define: { 'process.env': {} }`;
    // we only need a minimal runtime shim here for algosdk compatibility.
    process: { env: Record<string, string | undefined> };
  }
}

window.Buffer = Buffer;
window.global = window;
// Provide a minimal process shim — only process.env is needed by algosdk.
// Full process polyfill is handled at build-time by vite.config.ts define.
window.process ??= { env: {} };
