import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { DynamicContextProvider } from "@dynamic-labs/sdk-react-core";
import { BrowserRouter } from 'react-router-dom';
import { EthereumWalletConnectors } from "@dynamic-labs/ethereum";
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DynamicContextProvider
      settings={{
        environmentId: import.meta.env.VITE_DYNAMIC_KEY,
        walletConnectors: [EthereumWalletConnectors],
      }}
    >
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </DynamicContextProvider>
  </StrictMode>
);
