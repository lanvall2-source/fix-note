import React from 'react';
import { Plus, Settings, Smartphone, HelpCircle } from 'lucide-react';
import { isTossApp } from '../utils/env';

interface HeaderProps {
  onOpenAddModal: () => void;
  onOpenSettingsModal: () => void;
  onOpenPwaModal: () => void;
  onOpenHelpModal?: () => void;
  onLogoClick?: () => void;
  itemCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAddModal,
  onOpenSettingsModal,
  onOpenPwaModal,
  onOpenHelpModal,
  onLogoClick,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200/80 text-gray-900">
      <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
        {/* 로고 & 타이틀 */}
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2 text-left hover:opacity-80 transition-opacity cursor-pointer"
        >
          <span className="w-7 h-7 rounded-lg bg-gray-900 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
              <rect x="5" y="4.5" width="14" height="15" rx="2.5" stroke="#ffffff" strokeWidth="1.9" />
              <line x1="8.5" y1="9.5" x2="15.5" y2="9.5" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="8.5" y1="13.5" x2="13" y2="13.5" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="15.5" cy="13.5" r="1.2" fill="#3B82F6" />
            </svg>
          </span>
          <span className="text-[16px] font-bold tracking-tight text-gray-900">
            고정비노트
          </span>
        </button>

        {/* 우측 액션 버튼 */}
        <div className="flex items-center gap-1.5">
          {!isTossApp() && (
            <button
              type="button"
              onClick={onOpenPwaModal}
              aria-label="앱 설치"
              title="홈 화면에 앱 추가"
              className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-900 hover:bg-gray-100 px-2 py-1.5 rounded-lg transition-colors font-medium cursor-pointer"
            >
              <Smartphone className="w-4 h-4 text-gray-500" />
              <span className="hidden sm:inline">앱 설치</span>
            </button>
          )}

          {onOpenHelpModal && (
            <button
              type="button"
              onClick={onOpenHelpModal}
              aria-label="도움말"
              title="도움말"
              className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <HelpCircle className="w-4.5 h-4.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSettingsModal}
            aria-label="설정 및 백업"
            title="설정"
            className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
          >
            <Settings className="w-4.5 h-4.5" />
          </button>

          <button
            type="button"
            onClick={onOpenAddModal}
            aria-label="고정비 추가"
            className="flex items-center gap-1 bg-gray-900 hover:bg-gray-800 active:scale-[0.98] text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>추가</span>
          </button>
        </div>
      </div>
    </header>
  );
};
