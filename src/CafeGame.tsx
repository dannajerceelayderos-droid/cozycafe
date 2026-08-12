// Café route wrapper. Kept isolated so its Convex requirement and its global
// stylesheets only load when the café is actually chosen from the launcher.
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

export default function CafeGame() {
  return (
    <ConvexAuthProvider client={convex}>
      <App />
      <CloudSync />
    </ConvexAuthProvider>
  );
}
