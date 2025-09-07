import React from 'react';
import { WalletProvider } from '@aptos-labs/wallet-adapter-react';
import { PetraWallet } from 'petra-plugin-wallet-adapter';
import AegisAIPortfolio from './components/AegisAIPortfolio';
import './index.css';

const wallets = [new PetraWallet()];

function App() {
  return (
    <WalletProvider wallets={wallets} autoConnect={true}>
      <AegisAIPortfolio />
    </WalletProvider>
  );
}

export default App;
