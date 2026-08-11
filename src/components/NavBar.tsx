import { useGame } from '../state/gameStore';
import type { Tab } from '../state/gameStore';

const TABS: { id: Tab; icon: string; label: string }[] = [
  { id: 'cafe', icon: '🏡', label: 'Café' },
  { id: 'recipes', icon: '📖', label: 'Recipes' },
  { id: 'shop', icon: '🛍️', label: 'Shop' },
  { id: 'inventory', icon: '🎒', label: 'Pantry' },
  { id: 'customize', icon: '✨', label: 'Decor' },
  { id: 'progress', icon: '📊', label: 'Progress' },
];

export default function NavBar() {
  const tab = useGame((s) => s.tab);
  const setTab = useGame((s) => s.setTab);
  return (
    <nav className="navbar">
      {TABS.map((t) => (
        <button
          key={t.id}
          className={`nav-item ${tab === t.id ? 'active' : ''}`}
          onClick={() => setTab(t.id)}
          aria-current={tab === t.id}
        >
          <span className="nav-ico">{t.icon}</span>
          <span className="nav-label">{t.label}</span>
        </button>
      ))}
    </nav>
  );
}
