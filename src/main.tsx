import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App.tsx';
import PublicLanding from './components/PublicLanding.tsx';
import PublicVerify from './components/PublicVerify.tsx';
import './lib/facebookSdk';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicLanding />} />
        <Route path="/scan" element={<PublicLanding autoScan />} />
        <Route path="/verify/:token" element={<PublicVerify />} />
        <Route path="/console/*" element={<App />} />
        <Route path="/login" element={<App />} />
        <Route path="*" element={<PublicLanding />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
