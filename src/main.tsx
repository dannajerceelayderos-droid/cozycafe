import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConvexAuthProvider } from '@convex-dev/auth/react';
import App from './App';
import { convex } from './cloud/convexClient';
import { useCloudSync } from './hooks/useCloudSync';
import './index.css';
import './game.css';

function CloudSync() {
  useCloudSync();
  return null;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConvexAuthProvider client={convex}>
      <App />
      <CloudSync />
    </ConvexAuthProvider>
  </React.StrictMode>,
);
