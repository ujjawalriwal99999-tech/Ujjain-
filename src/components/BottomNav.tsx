import React from 'react';
import { BarChart3, Compass, Dumbbell, Settings, Utensils } from 'lucide-react';
import { NavTab } from '../types/fitpro';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
}

const ITEMS: { id: NavTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'training', label: 'Training', Icon: Dumbbell },
  { id: 'discover', label: 'Discover', Icon: Compass },
  { id: 'diet', label: 'Diet', Icon: Utensils },
  { id: 'report', label: 'Report', Icon: BarChart3 },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelect }) => {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-md bg-white/95 backdrop-blur-md border-t border-[#EAECEF] px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-5 gap-1">
        {ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition ${
                active ? 'text-[#E53935]' : 'text-[#9CA3AF] hover:text-[#6B7280]'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-[2]'}`} />
              <span className="mt-1 text-[11px] font-bold tracking-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
