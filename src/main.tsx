// polyfills.ts must be the very first import so that Buffer, global, and
// process are available before any module's top-level code (including algosdk) runs.
import './polyfills';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found in index.html');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
