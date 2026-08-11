import { useGameLoop } from '../hooks/useGameLoop';
import { useGame } from '../state/gameStore';
import TopBar from './TopBar';
import NavBar from './NavBar';
import IsoCafeScene from './IsoCafeScene';
import PrepGame from './PrepGame';
import {
  RecipesPanel, ShopPanel, InventoryPanel, CustomizePanel, ProgressPanel,
} from './Panels';
import {
  Toasts, SettingsModal, DaySummaryModal, AchievementPopup, LevelUpPopup,
} from './Overlays';

export default function GameScreen() {
  useGameLoop();
  const tab = useGame((s) => s.tab);
  const activeUid = useGame((s) => s.activeUid);

  return (
    <div className="game-screen">
      <TopBar />

      <main className="game-stage">
        {/* café always mounted (keeps sim visible feel); panels overlay it */}
        <div className={`stage-cafe ${tab === 'cafe' ? 'front' : 'back'}`}>
          <IsoCafeScene />
        </div>

        {tab === 'recipes' && <RecipesPanel />}
        {tab === 'shop' && <ShopPanel />}
        {tab === 'inventory' && <InventoryPanel />}
        {tab === 'customize' && <CustomizePanel />}
        {tab === 'progress' && <ProgressPanel />}
      </main>

      <NavBar />

      {activeUid && <PrepGame />}

      {/* overlays */}
      <Toasts />
      <SettingsModal />
      <DaySummaryModal />
      <AchievementPopup />
      <LevelUpPopup />
    </div>
  );
}
