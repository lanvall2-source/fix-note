import React from 'react';
import { Trash2, Plus } from 'lucide-react';

interface DemoBannerProps {
  onClearDemoData: () => void;
  onOpenAddModal: () => void;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({
  onClearDemoData,
  onOpenAddModal
}) => {
  return (
    <div className="bg-amber-50 border-b border-amber-200/80 px-4 py-2 text-xs text-amber-900">
      <div className="max-w-xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <span className="font-medium">
          현재 <strong className="font-semibold">예시 데이터 11개</strong>로 화면을 미리 보고 있어요.
        </span>

        <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={onClearDemoData}
            className="flex items-center gap-1 bg-white hover:bg-amber-100/70 text-amber-900 font-semibold px-2.5 py-1 rounded-lg border border-amber-300 transition-colors text-[11px] whitespace-nowrap cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            <span>초기화</span>
          </button>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="flex items-center gap-1 bg-gray-900 hover:bg-gray-800 text-white font-semibold px-2.5 py-1 rounded-lg transition-colors text-[11px] whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3 h-3 stroke-[2.5]" />
            <span>내 항목 추가</span>
          </button>
        </div>
      </div>
    </div>
  );
};
