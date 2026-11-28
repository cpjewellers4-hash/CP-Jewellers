import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
import { bootContent } from './content';
import './styles/index.css';

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

// Apply the admin's published content (≤2.5s, cached for offline) before the
// first render so every page shows the latest store info, products and copy.
bootContent().finally(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <HelmetProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <App />
        </BrowserRouter>
      </HelmetProvider>
    </StrictMode>
  );
});
