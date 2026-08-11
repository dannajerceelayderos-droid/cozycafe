import { useCallback, useEffect, useRef } from 'react';
import { useConvexAuth, useMutation, useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { DEFAULTS, pickPersisted, useGame } from '../state/gameStore';
import { mergeSave, resolveSync } from '../game/cloudSync';

const PUSH_DEBOUNCE_MS = 2000;

/**
 * Bridges the zustand store to the Convex cloud save.
 * - Once per sign-in: reconcile local vs cloud (newest wins, see resolveSync).
 * - Afterwards: every savedAt stamp schedules a debounced push.
 * Failures never block play; a failed push retries on the next stamp.
 */
export function useCloudSync() {
  const { isAuthenticated } = useConvexAuth();
  const cloud = useQuery(api.saves.get, isAuthenticated ? {} : 'skip');
  const put = useMutation(api.saves.put);
  const reconciled = useRef(false);
  const timer = useRef<number>();
  const warned = useRef(false);

  const push = useCallback(async () => {
    const s = useGame.getState();
    try {
      await put({ data: pickPersisted(s), savedAt: s.savedAt });
      warned.current = false;
    } catch {
      if (!warned.current) {
        warned.current = true;
        useGame.getState().pushToast('☁️', "Cloud save is paused — we'll try again soon.");
      }
    }
  }, [put]);

  // Reconcile once per sign-in, as soon as the cloud save has loaded.
  useEffect(() => {
    if (!isAuthenticated) {
      reconciled.current = false;
      return;
    }
    if (cloud === undefined || reconciled.current) return;
    reconciled.current = true;
    const s = useGame.getState();
    const decision = resolveSync({ localSavedAt: s.savedAt, localHasSave: s.hasSave, cloud });
    if (decision === 'pull' && cloud) {
      useGame.setState(mergeSave({ ...DEFAULTS }, cloud.data));
    } else if (decision === 'push') {
      void push();
    }
  }, [isAuthenticated, cloud, push]);

  // Debounced push whenever a progress action stamps savedAt.
  useEffect(() => {
    if (!isAuthenticated) return;
    let last = useGame.getState().savedAt;
    const unsub = useGame.subscribe((s) => {
      if (s.savedAt === last) return;
      last = s.savedAt;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => void push(), PUSH_DEBOUNCE_MS);
    });
    return () => {
      unsub();
      window.clearTimeout(timer.current);
    };
  }, [isAuthenticated, push]);
}
