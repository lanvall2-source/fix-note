import React, { useState } from 'react';
import { ExpenseItem, PresetItem } from '../types';
import { POPULAR_PRESETS } from '../data/presets';
import { CATEGORIES } from '../data/categories';
import { formatCurrency } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';
import { Plus, ShieldCheck, Check, ArrowRight } from 'lucide-react';

interface OnboardingEmptyStateProps {
  onOpenAddModal: () => void;
  onOpenAddWithPreset: (preset: PresetItem) => void;
  onAddMultipleItems: (items: ExpenseItem[]) => void;
  onLoadDemoData: () => void;
}

const STARTER_PRESETS_CONFIG: Array<{ presetName: string; displayLabel: string }> = [
  { presetName: '유튜브 프리미엄', displayLabel: '유튜브 프리미엄' },
  { presetName: '넷플릭스 프리미엄', displayLabel: '넷플릭스' },
  { presetName: '쿠팡 와우 멤버십', displayLabel: '쿠팡 와우' },
  { presetName: '스마트폰 요금 (통신3사)', displayLabel: '휴대폰 요금' },
  { presetName: '인터넷 + IPTV 요금', displayLabel: '인터넷·IPTV' },
  { presetName: '아파트 / 오피스텔 관리비', displayLabel: '아파트 관리비' },
  { presetName: '실손의료비(실비) 보험', displayLabel: '실비보험' },
  { presetName: '주택담보대출 (원리금/이자)', displayLabel: '주택담보대출' },
];

const STAGGERED_PAY_DAYS = [5, 10, 14, 15, 20, 22, 25, 28];

export const OnboardingEmptyState: React.FC<OnboardingEmptyStateProps> = ({
  onOpenAddModal,
  onAddMultipleItems,
  onLoadDemoData,
}) => {
  const starterPresets = STARTER_PRESETS_CONFIG
    .map(cfg => {
      const preset = POPULAR_PRESETS.find(p => p.name === cfg.presetName);
      return preset ? { ...preset, displayLabel: cfg.displayLabel } : null;
    })
    .filter((p): p is PresetItem & { displayLabel: string } => Boolean(p));

  const [selectedNames, setSelectedNames] = useState<string[]>([]);

  const togglePreset = (name: string) => {
    setSelectedNames(prev =>
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const selectedPresets = starterPresets.filter(p => selectedNames.includes(p.name));
  const selectedMonthlySum = selectedPresets.reduce((acc, p) => {
    const monthly =
      p.defaultCycle === 'yearly'
        ? Math.round(p.defaultAmount / 12)
        : p.defaultCycle === 'quarterly'
        ? Math.round(p.defaultAmount / 3)
        : p.defaultAmount;
    return acc + monthly;
  }, 0);

  const handleStartWithSelected = () => {
    if (selectedPresets.length === 0) {
      onOpenAddModal();
      return;
    }

    const now = Date.now();
    const nowIso = new Date(now).toISOString();

    const newItems: ExpenseItem[] = selectedPresets.map((preset, idx) => ({
      id: `fix-${now}-${idx}`,
      name: preset.name,
      category: preset.category,
      amount: preset.defaultAmount,
      billingCycle: preset.defaultCycle,
      payDay: STAGGERED_PAY_DAYS[idx % STAGGERED_PAY_DAYS.length],
      memo: preset.tip || undefined,
      isActive: true,
      icon: preset.icon,
      createdAt: nowIso,
      updatedAt: nowIso,
    }));

    onAddMultipleItems(newItems);
  };

  return (
    <div className="space-y-4 py-2 break-keep">
      {/* 1. 간결한 첫 화면 소개 카드 */}
      <div className="bg-white rounded-2xl p-6 sm:p-7 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] text-center space-y-2.5">
        <h2 className="text-[22px] sm:text-2xl font-bold text-gray-900 tracking-tight leading-snug">
          매달 나가는 고정비,
          <br />
          한눈에 정리해 보세요
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed max-w-md mx-auto">
          구독·통신비·관리비·보험·대출을 담아두면 결제일과 절약 포인트를 바로 알려드려요.
        </p>
        <div className="pt-1 flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
          <ShieldCheck className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span>회원가입·계좌 연동 없이 내 기기에만 저장됩니다</span>
        </div>
      </div>

      {/* 2. 자주 쓰는 고정비 멀티 선택 카드 */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-gray-900">
            자주 쓰는 고정비 선택
          </h3>
          <span className="text-[11px] text-gray-400">
            터치해서 여러 개 고르기
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {starterPresets.map(preset => {
            const isSelected = selectedNames.includes(preset.name);
            const meta = CATEGORIES[preset.category];

            return (
              <button
                type="button"
                key={preset.name}
                onClick={() => togglePreset(preset.name)}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50/50 border-blue-500 ring-1 ring-blue-500/15'
                    : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50/50'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${meta.color}14`, color: meta.color }}
                  >
                    <CategoryIcon category={preset.category} iconName={preset.icon} className="w-3.5 h-3.5" />
                  </div>

                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : 'border border-gray-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="text-xs font-semibold text-gray-900 truncate">
                    {preset.displayLabel}
                  </div>
                  <div className="text-[11px] text-gray-500 mt-0.5 tabular-nums whitespace-nowrap">
                    {formatCurrency(preset.defaultAmount)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* 메인 CTA 버튼 */}
        <button
          type="button"
          onClick={handleStartWithSelected}
          className="w-full bg-gray-900 hover:bg-gray-800 active:scale-[0.99] text-white font-semibold text-xs sm:text-sm py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {selectedNames.length > 0 ? (
            <>
              <span className="tabular-nums">
                선택한 {selectedNames.length}개로 시작하기 · 월 약 {formatCurrency(selectedMonthlySum)}
              </span>
              <ArrowRight className="w-4 h-4" />
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>내 고정비 직접 추가하기</span>
            </>
          )}
        </button>

        {/* 보조 액션 링크 */}
        <div className="flex items-center justify-center gap-3 pt-1 text-xs text-gray-500">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="hover:text-gray-900 font-medium transition-colors cursor-pointer"
          >
            직접 상세 입력
          </button>
          <span className="text-gray-300">·</span>
          <button
            type="button"
            onClick={onLoadDemoData}
            className="hover:text-gray-900 font-medium transition-colors cursor-pointer"
          >
            예시 데이터 11개로 먼저 둘러보기
          </button>
        </div>
      </div>
    </div>
  );
};
