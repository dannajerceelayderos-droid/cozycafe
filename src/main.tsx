import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConvexAuthProvider } from '@convex-dev/auth/react';
import App from './App';
import { cloudEnabled, convex } from './cloud/convexClient';
import { useCloudSync } from './hooks/useCloudSync';
import './index.css';
import './game.css';

function CloudSync() {
  useCloudSync();
  return null;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {cloudEnabled && convex ? (
      <ConvexAuthProvider client={convex}>
        <App />
        <CloudSync />
      </ConvexAuthProvider>
    ) : (
      <App />
    )}
  </React.StrictMode>,
);
