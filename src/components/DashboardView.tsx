import React, { useState } from 'react';
import { ExpenseItem, CategoryType, PresetItem, UserSettings } from '../types';
import { CATEGORIES, CATEGORY_LIST } from '../data/categories';
import { POPULAR_PRESETS } from '../data/presets';
import { detectSubscriptionOverlaps } from '../utils/overlapDetector';
import { formatCurrency, formatShortWon, getMonthlyEquivalent, calculateDDay } from '../utils/formatters';
import { isTossApp } from '../utils/env';
import { trackEvent } from '../lib/ga4';
import { CategoryIcon } from './CategoryIcon';
import { TrendingDown, ChevronRight, AlertTriangle, LogOut, CalendarClock, Plus, Copy, Check } from 'lucide-react';

interface DashboardViewProps {
  items: ExpenseItem[];
  settings: UserSettings;
  onOpenAddModalWithPreset: (preset: PresetItem) => void;
  onOpenAddModal: () => void;
  onSelectCategoryFilter: (category: CategoryType) => void;
  onGoToDietTab: () => void;
  onEditItem: (item: ExpenseItem) => void;
  onOpenCancelGuide: (serviceId?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  items,
  onOpenAddModalWithPreset,
  onOpenAddModal,
  onSelectCategoryFilter,
  onGoToDietTab,
  onEditItem,
  onOpenCancelGuide
}) => {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const inToss = isTossApp();
  const activeItems = items.filter(item => item.isActive);
  const overlaps = detectSubscriptionOverlaps(items);

  const monthlyTotal = activeItems.reduce((acc, item) => acc + getMonthlyEquivalent(item), 0);
  const yearlyTotal = monthlyTotal * 12;

  const categoryStats = CATEGORY_LIST.map(cat => {
    const catItems = activeItems.filter(item => item.category === cat.id);
    const sum = catItems.reduce((acc, item) => acc + getMonthlyEquivalent(item), 0);
    const percentage = monthlyTotal > 0 ? Math.round((sum / monthlyTotal) * 100) : 0;
    return {
      category: cat,
      sum,
      count: catItems.length,
      percentage
    };
  }).filter(stat => stat.sum > 0).sort((a, b) => b.sum - a.sum);

  const upcomingItems = activeItems
    .map(item => {
      const { dDay, label, nextDateStr } = calculateDDay(item.payDay);
      return { item, dDay, label, nextDateStr };
    })
    .sort((a, b) => a.dDay - b.dDay)
    .slice(0, 5);

  const handleCopySummary = async () => {
    const topCategories = categoryStats
      .slice(0, 3)
      .map((s) => `• ${s.category.label}: ${formatCurrency(s.sum)} (${s.percentage}%)`)
      .join('\n');

    const overlapNote =
      overlaps.length > 0
        ? `\n⚠ 중복 구독 감지: ${overlaps[0].title} (월 ${formatShortWon(overlaps[0].monthlyTotal)})`
        : '';

    const footerLine = inToss
      ? ''
      : '\n\n고정비노트 무료 계산기: https://fix-note-alpha.vercel.app/diet';

    const reportText = [
      `[고정비노트] 이번 달 고정비 요약`,
      `• 월 고정비 합계: ${formatCurrency(monthlyTotal)} (활성 ${activeItems.length}건)`,
      `• 연간 환산 지출: 약 ${formatShortWon(yearlyTotal)}`,
      topCategories ? `\n주요 지출 TOP 3\n${topCategories}` : '',
      overlapNote,
    ]
      .filter(Boolean)
      .join('\n') + footerLine;

    try {
      await navigator.clipboard?.writeText(reportText);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted webview
    }

    trackEvent('copy_savings_report', {
      source: 'dashboard',
      monthly_total: monthlyTotal,
      item_count: activeItems.length,
    });
  };

  return (
    <div className="space-y-4 pb-6 break-keep">
      {/* 1. 메인 월간 고정비 요약 카드 */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="font-medium">이번 달 고정비</span>
          <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md font-medium text-[11px] tabular-nums">
            활성 {activeItems.length}건
          </span>
        </div>

        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-3xl sm:text-[34px] font-bold tracking-tight text-gray-900 tabular-nums">
            {formatCurrency(monthlyTotal)}
          </span>
          <span className="text-sm font-medium text-gray-400">/ 월</span>
        </div>

        <div className="mt-4 pt-3.5 border-t border-gray-100 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-gray-500">
            <span>연간 환산</span>
            <strong className="font-semibold text-gray-900 tabular-nums">
              약 {formatShortWon(yearlyTotal)}
            </strong>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200/70 px-2.5 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">복사됨</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>요약 복사</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onGoToDietTab}
              className="flex items-center gap-0.5 font-semibold text-blue-600 hover:text-blue-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>절약 계산기</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. 중복 구독 감지 알림 */}
      {overlaps.length > 0 && (
        <button
          type="button"
          onClick={onGoToDietTab}
          className="w-full p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between cursor-pointer hover:bg-amber-100/60 transition-colors text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <div className="text-xs text-amber-900 leading-snug">
              <strong className="font-semibold">{overlaps[0].title}</strong>{' '}
              <span className="tabular-nums font-medium whitespace-nowrap">· 월 {formatShortWon(overlaps[0].monthlyTotal)}</span>
            </div>
          </div>
          <span className="text-[11px] text-amber-800 font-semibold shrink-0 ml-2 whitespace-nowrap flex items-center gap-0.5">
            점검하기
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </button>
      )}

      {/* 3. 다가오는 결제일 */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
            <CalendarClock className="w-4 h-4 text-gray-500" />
            <span>다가오는 결제일</span>
          </h2>
          <span className="text-[11px] text-gray-400">가까운 5건</span>
        </div>

        {upcomingItems.length === 0 ? (
          <div className="py-6 text-center text-gray-400 text-xs">
            등록된 활성 고정비가 없습니다.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {upcomingItems.map(({ item, dDay, label, nextDateStr }) => {
              const meta = CATEGORIES[item.category];
              const isUrgent = dDay <= 3;

              return (
                <div
                  key={item.id}
                  onClick={() => onEditItem(item)}
                  className="flex items-center justify-between py-2.5 px-1.5 -mx-1.5 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${meta.color}14`, color: meta.color }}
                    >
                      <CategoryIcon category={item.category} iconName={item.icon} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-gray-900 truncate">
                          {item.name}
                        </span>
                        {item.sharingCount && item.sharingCount > 1 && (
                          <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-medium shrink-0 whitespace-nowrap">
                            {item.sharingCount}인 분할
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-gray-500 flex items-center gap-1.5 mt-0.5 whitespace-nowrap overflow-hidden">
                        <span>{nextDateStr} (매월 {item.payDay}일)</span>
                        {item.paymentMethod && (
                          <span className="text-gray-400 truncate max-w-[100px] sm:max-w-[200px]">· {item.paymentMethod}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 pl-2">
                    <div className="text-xs font-bold text-gray-900 tabular-nums whitespace-nowrap">
                      {formatCurrency(getMonthlyEquivalent(item))}
                    </div>
                    <span
                      className={`inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded-md mt-0.5 whitespace-nowrap tabular-nums ${
                        isUrgent
                          ? 'bg-rose-50 text-rose-600 border border-rose-200'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. 카테고리별 지출 */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-gray-900">카테고리별 지출</h2>
          <span className="text-[11px] text-gray-400">월 환산 기준</span>
        </div>

        {categoryStats.length > 0 && (
          <div className="w-full h-2.5 rounded-full bg-gray-100 flex overflow-hidden mb-4 gap-0.5">
            {categoryStats.map(stat => (
              <div
                key={stat.category.id}
                title={`${stat.category.label}: ${stat.percentage}%`}
                className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-500"
                style={{
                  width: `${Math.max(stat.percentage, 2)}%`,
                  backgroundColor: stat.category.color
                }}
              />
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {categoryStats.map(stat => (
            <button
              type="button"
              key={stat.category.id}
              onClick={() => onSelectCategoryFilter(stat.category.id)}
              className="p-3 rounded-xl bg-gray-50/70 hover:bg-gray-100/80 border border-gray-200/60 cursor-pointer transition-colors flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${stat.category.color}14`, color: stat.category.color }}
                >
                  <CategoryIcon category={stat.category.id} className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-gray-900 flex items-center gap-1">
                    <span className="truncate">{stat.category.label}</span>
                    <span className="text-[11px] text-gray-400 font-normal">{stat.count}</span>
                  </div>
                  <div className="text-[11px] text-gray-500 mt-0.5 tabular-nums">
                    {stat.percentage}%
                  </div>
                </div>
              </div>
              <div className="text-right whitespace-nowrap pl-2">
                <span className="text-xs font-bold text-gray-900 tabular-nums">
                  {formatCurrency(stat.sum)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 5. 빠른 항목 추가 */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5 text-gray-500" />
            <span>자주 쓰는 고정비 바로 추가</span>
          </span>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="text-[11px] font-semibold text-blue-600 hover:underline whitespace-nowrap cursor-pointer"
          >
            직접 입력
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {POPULAR_PRESETS.slice(0, 8).map(preset => (
            <button
              type="button"
              key={preset.name}
              onClick={() => onOpenAddModalWithPreset(preset)}
              className="shrink-0 flex items-center gap-1.5 bg-gray-50 hover:bg-gray-100 active:scale-[0.98] text-gray-800 px-3 py-2 rounded-xl border border-gray-200/80 text-xs font-medium transition-all whitespace-nowrap cursor-pointer"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: CATEGORIES[preset.category].color }}
              />
              <span>{preset.name}</span>
              <span className="text-[10px] text-gray-400 tabular-nums">
                {formatShortWon(preset.defaultAmount)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 6. 실용 도구 바로가기 2종 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onOpenCancelGuide()}
          className="p-3.5 rounded-2xl bg-white border border-gray-200/80 hover:border-gray-300 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between cursor-pointer transition-colors text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <LogOut className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-gray-900 truncate">
                구독 1분 해지 가이드
              </div>
              <div className="text-[11px] text-gray-500 truncate">
                넷플릭스·유튜브·쿠팡 해지 링크
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onGoToDietTab}
          className="p-3.5 rounded-2xl bg-white border border-gray-200/80 hover:border-gray-300 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between cursor-pointer transition-colors text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <TrendingDown className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-gray-900 truncate">
                통신비·대출 절약 계산기
              </div>
              <div className="text-[11px] text-gray-500 truncate">
                알뜰폰·대환대출 절감액 확인
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
        </button>
      </div>
    </div>
  );
};
