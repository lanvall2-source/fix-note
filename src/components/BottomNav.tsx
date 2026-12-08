import React from 'react';
import { Home, CalendarDays, TrendingDown, ListTodo, Plus } from 'lucide-react';

export type NavTab = 'dashboard' | 'calendar' | 'diet' | 'items' | 'guide';

interface BottomNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenAddModal: () => void;
  upcomingCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onSelectTab,
  onOpenAddModal,
  upcomingCount = 0
}) => {
  const triggerHaptic = () => {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(12); } catch {}
    }
  };

  const handleTabClick = (tab: NavTab) => {
    triggerHaptic();
    onSelectTab(tab);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 pb-safe">
      <div className="max-w-xl mx-auto grid grid-cols-5 items-center h-14 px-1">
        {/* 1. 홈 */}
        <button
          type="button"
          onClick={() => handleTabClick('dashboard')}
          className={`flex flex-col items-center justify-center py-1 rounded-lg transition-colors cursor-pointer ${
            currentTab === 'dashboard'
              ? 'text-gray-900 font-semibold'
              : 'text-gray-400 hover:text-gray-600 font-medium'
          }`}
        >
          <Home className={`w-5 h-5 ${currentTab === 'dashboard' ? 'stroke-[2.2]' : 'stroke-[1.7]'}`} />
          <span className="text-[11px] mt-0.5">홈</span>
        </button>

        {/* 2. 결제일 */}
        <button
          type="button"
          onClick={() => handleTabClick('calendar')}
          className={`flex flex-col items-center justify-center py-1 rounded-lg transition-colors relative cursor-pointer ${
            currentTab === 'calendar'
              ? 'text-gray-900 font-semibold'
              : 'text-gray-400 hover:text-gray-600 font-medium'
          }`}
        >
          <div className="relative">
            <CalendarDays className={`w-5 h-5 ${currentTab === 'calendar' ? 'stroke-[2.2]' : 'stroke-[1.7]'}`} />
            {upcomingCount > 0 && (
              <span className="absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full bg-blue-600" />
            )}
          </div>
          <span className="text-[11px] mt-0.5">결제일</span>
        </button>

        {/* 3. 빠른 추가 */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => {
              triggerHaptic();
              onOpenAddModal();
            }}
            aria-label="고정비 등록"
            className="w-10 h-10 rounded-full bg-gray-900 hover:bg-gray-800 active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* 4. 절약 */}
        <button
          type="button"
          onClick={() => handleTabClick('diet')}
          className={`flex flex-col items-center justify-center py-1 rounded-lg transition-colors cursor-pointer ${
            currentTab === 'diet'
              ? 'text-gray-900 font-semibold'
              : 'text-gray-400 hover:text-gray-600 font-medium'
          }`}
        >
          <TrendingDown className={`w-5 h-5 ${currentTab === 'diet' ? 'stroke-[2.2]' : 'stroke-[1.7]'}`} />
          <span className="text-[11px] mt-0.5">절약</span>
        </button>

        {/* 5. 목록 */}
        <button
          type="button"
          onClick={() => handleTabClick('items')}
          className={`flex flex-col items-center justify-center py-1 rounded-lg transition-colors cursor-pointer ${
            currentTab === 'items'
              ? 'text-gray-900 font-semibold'
              : 'text-gray-400 hover:text-gray-600 font-medium'
          }`}
        >
          <ListTodo className={`w-5 h-5 ${currentTab === 'items' ? 'stroke-[2.2]' : 'stroke-[1.7]'}`} />
          <span className="text-[11px] mt-0.5">목록</span>
        </button>
      </div>
    </nav>
  );
};
