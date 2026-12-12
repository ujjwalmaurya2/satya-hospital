import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { PwaProvider } from './pwa/Pwa';
import './styles/tokens.css';
import './styles/mobile-public.css';
import './styles/desktop-public.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PwaProvider><App /></PwaProvider>
  </React.StrictMode>
);
