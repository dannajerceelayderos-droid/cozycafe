import { useEffect } from 'react';
import { useGame } from './state/gameStore';
import { THEMES } from './data/misc';
import { setMusic, setSfx, unlockAudio } from './utils/audio';
import MainMenu from './components/MainMenu';
import GameScreen from './components/GameScreen';

export default function App() {
  const screen = useGame((s) => s.screen);
  const theme = useGame((s) => s.theme);
  const settings = useGame((s) => s.settings);

  // Apply café theme as CSS variables
  useEffect(() => {
    const t = THEMES.find((x) => x.id === theme) ?? THEMES[0];
    const root = document.documentElement;
    root.style.setProperty('--cafe-wall', t.wall);
    root.style.setProperty('--cafe-floor', t.floor);
    root.style.setProperty('--cafe-accent', t.accent);
  }, [theme]);

  // Audio + reduced motion
  useEffect(() => {
    setSfx(settings.sfx, settings.sfxVol);
    setMusic(settings.music, settings.musicVol);
  }, [settings.sfx, settings.music, settings.sfxVol, settings.musicVol]);

  useEffect(() => {
    document.body.classList.toggle('reduce-motion', settings.reducedMotion);
  }, [settings.reducedMotion]);

  // Unlock audio on first interaction
  useEffect(() => {
    const h = () => { unlockAudio(); setMusic(settings.music, settings.musicVol); };
    window.addEventListener('pointerdown', h, { once: true });
    return () => window.removeEventListener('pointerdown', h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return screen === 'menu' ? <MainMenu /> : <GameScreen />;
}
