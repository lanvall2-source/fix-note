import React, { useState } from 'react';
import { ExpenseItem, UserSettings } from '../types';
import { CATEGORIES } from '../data/categories';
import { formatCurrency, formatShortWon, getMonthlyEquivalent } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Plus } from 'lucide-react';

interface CalendarTimelineViewProps {
  items: ExpenseItem[];
  settings: UserSettings;
  onEditItem: (item: ExpenseItem) => void;
  onOpenAddModalWithPayDay?: (payDay: number) => void;
}

function formatCalendarCellAmount(amount: number): string {
  if (amount >= 100000000) {
    return `${(amount / 100000000).toFixed(1).replace(/\.0$/, '')}억`;
  }
  if (amount >= 10000) {
    return `${Math.round(amount / 10000)}만`;
  }
  if (amount >= 1000) {
    return `${(amount / 1000).toFixed(1).replace(/\.0$/, '')}천`;
  }
  return `${amount}`;
}

export const CalendarTimelineView: React.FC<CalendarTimelineViewProps> = ({
  items,
  settings,
  onEditItem,
  onOpenAddModalWithPayDay
}) => {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [isCalendarExpanded, setIsCalendarExpanded] = useState(true);
  const [viewMode, setViewMode] = useState<'calendar' | 'timeline'>('calendar');
  const [selectedDay, setSelectedDay] = useState<number>(today.getDate());

  const activeItems = items.filter(item => item.isActive);

  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();
  const lastDate = new Date(currentYear, currentMonth + 1, 0).getDate();

  const itemsByDay: Record<number, ExpenseItem[]> = {};
  for (let d = 1; d <= lastDate; d++) {
    itemsByDay[d] = activeItems.filter(item => item.payDay === d);
  }

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentYear(prev => prev - 1);
      setCurrentMonth(11);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentYear(prev => prev + 1);
      setCurrentMonth(0);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const selectedDayItems = itemsByDay[selectedDay] || [];
  const selectedDayTotal = selectedDayItems.reduce((acc, it) => acc + getMonthlyEquivalent(it), 0);
  const monthTotal = activeItems.reduce((acc, it) => acc + getMonthlyEquivalent(it), 0);

  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarCells.push(null);
  }
  for (let d = 1; d <= lastDate; d++) {
    calendarCells.push(d);
  }

  return (
    <div className="space-y-4 pb-6 break-keep">
      {/* 1. 상단 월 네비게이션 & 뷰 전환 */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="이전 달"
              className="p-1.5 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-base font-bold text-gray-900 tracking-tight tabular-nums">
              {currentYear}년 {currentMonth + 1}월
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="다음 달"
              className="p-1.5 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="flex bg-gray-100 p-1 rounded-xl text-xs font-medium">
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                viewMode === 'calendar'
                  ? 'bg-white text-gray-900 font-semibold shadow-xs'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              달력
            </button>
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                viewMode === 'timeline'
                  ? 'bg-white text-gray-900 font-semibold shadow-xs'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              목록
            </button>
          </div>
        </div>

        <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-gray-500">이번 달 고정 지출</span>
            <span className="font-bold text-gray-900 text-sm tabular-nums">
              {formatCurrency(monthTotal)}
            </span>
          </div>

          {viewMode === 'calendar' && (
            <button
              type="button"
              onClick={() => setIsCalendarExpanded(!isCalendarExpanded)}
              className="flex items-center gap-1 text-[11px] text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200/70 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
            >
              <span>{isCalendarExpanded ? '달력 접기' : '달력 펼치기'}</span>
              {isCalendarExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* 2. 7열 월간 캘린더 그리드 */}
      {viewMode === 'calendar' && isCalendarExpanded && (
        <div className="bg-white rounded-2xl p-3 sm:p-4 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-2">
          <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-gray-400 pb-2 border-b border-gray-100">
            <span className="text-rose-500">일</span>
            <span>월</span>
            <span>화</span>
            <span>수</span>
            <span>목</span>
            <span>금</span>
            <span className="text-blue-600">토</span>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {calendarCells.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} className="h-14 sm:h-16 rounded-xl bg-gray-50/40" />;
              }

              const dayItems = itemsByDay[day] || [];
              const hasItems = dayItems.length > 0;
              const isSelected = selectedDay === day;
              const isSalary = day === settings.salaryDay;
              const isToday =
                today.getFullYear() === currentYear &&
                today.getMonth() === currentMonth &&
                today.getDate() === day;
              const dayOfWeek = (firstDayOfWeek + day - 1) % 7;
              const isSunday = dayOfWeek === 0;
              const isSaturday = dayOfWeek === 6;

              const dayTotal = dayItems.reduce((acc, it) => acc + getMonthlyEquivalent(it), 0);

              return (
                <button
                  type="button"
                  key={`day-${day}`}
                  onClick={() => setSelectedDay(day)}
                  className={`h-14 sm:h-16 p-1.5 rounded-xl flex flex-col justify-between text-left cursor-pointer transition-all border ${
                    isSelected
                      ? 'bg-blue-50/70 border-blue-500 ring-1 ring-blue-500/20'
                      : isToday
                      ? 'bg-white border-gray-400 hover:border-gray-500'
                      : hasItems
                      ? 'bg-white border-gray-200 hover:border-gray-300'
                      : 'bg-gray-50/60 border-transparent hover:bg-gray-100/80'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
                        isToday
                          ? 'bg-gray-900 text-white px-1 rounded'
                          : isSunday
                          ? 'text-rose-500'
                          : isSaturday
                          ? 'text-blue-600'
                          : 'text-gray-700'
                      }`}
                    >
                      {day}
                    </span>

                    {isSalary && (
                      <span className="text-[9px] font-semibold text-emerald-700 bg-emerald-50 px-1 rounded">
                        급여
                      </span>
                    )}
                  </div>

                  {hasItems ? (
                    <div className="min-w-0 w-full">
                      <div className="flex items-center gap-0.5 overflow-hidden">
                        {dayItems.slice(0, 3).map(it => (
                          <span
                            key={it.id}
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: CATEGORIES[it.category]?.color || '#2563EB' }}
                          />
                        ))}
                        {dayItems.length > 3 && (
                          <span className="text-[8px] text-gray-400 font-semibold">+{dayItems.length - 3}</span>
                        )}
                      </div>
                      <div className="text-[9px] font-semibold text-gray-800 truncate mt-0.5 tabular-nums">
                        {formatCalendarCellAmount(dayTotal)}
                      </div>
                    </div>
                  ) : (
                    <span className="text-[9px]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. 선택된 날짜의 결제 항목 상세 */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="text-sm font-bold text-gray-900 tabular-nums">
              {currentMonth + 1}월 {selectedDay}일 결제 예정
            </h3>
            <span className="text-[11px] text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md font-medium tabular-nums">
              {selectedDayItems.length}건
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {onOpenAddModalWithPayDay && (
              <button
                type="button"
                onClick={() => onOpenAddModalWithPayDay(selectedDay)}
                className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100/70 px-2.5 py-1 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="w-3 h-3 stroke-[2.5]" />
                <span>{selectedDay}일 추가</span>
              </button>
            )}
            <span className="text-sm font-bold text-gray-900 tabular-nums">
              {formatCurrency(selectedDayTotal)}
            </span>
          </div>
        </div>

        {selectedDayItems.length === 0 ? (
          <div className="py-7 text-center text-gray-400 text-xs bg-gray-50 rounded-xl border border-gray-100 space-y-2">
            <p>{selectedDay}일에는 예정된 고정비가 없습니다.</p>
            {onOpenAddModalWithPayDay && (
              <button
                type="button"
                onClick={() => onOpenAddModalWithPayDay(selectedDay)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{selectedDay}일 고정비 추가하기</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {selectedDayItems.map(item => {
              const meta = CATEGORIES[item.category];

              return (
                <div
                  key={item.id}
                  onClick={() => onEditItem(item)}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50/70 hover:bg-gray-100/70 border border-gray-200/60 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${meta.color}14`, color: meta.color }}
                    >
                      <CategoryIcon category={item.category} iconName={item.icon} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-gray-900 truncate">{item.name}</div>
                      <div className="text-[11px] text-gray-500 flex items-center gap-1.5 mt-0.5">
                        <span className="font-medium text-gray-600">{meta.shortLabel}</span>
                        {item.paymentMethod && <span>· {item.paymentMethod}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 pl-2">
                    <div className="text-xs font-bold text-gray-900 tabular-nums">
                      {formatCurrency(getMonthlyEquivalent(item))}
                    </div>
                    {item.billingCycle === 'yearly' && (
                      <div className="text-[10px] text-gray-500 tabular-nums">연납 {formatCurrency(item.amount)}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. 타임라인 리스트 뷰 */}
      {viewMode === 'timeline' && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-gray-600 px-1">
            결제일 순 전체 일정 (1일 ~ 31일)
          </div>
          {[...activeItems].sort((a, b) => a.payDay - b.payDay).map(item => {
            const meta = CATEGORIES[item.category];
            return (
              <div
                key={item.id}
                onClick={() => onEditItem(item)}
                className="flex items-center justify-between p-3 rounded-xl bg-white border border-gray-200/80 hover:border-gray-300 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex flex-col items-center justify-center shrink-0">
                    <span className="text-[9px] text-gray-500 leading-none">매월</span>
                    <span className="text-xs font-bold text-gray-900 leading-tight mt-0.5 tabular-nums">{item.payDay}일</span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-gray-900 truncate">{item.name}</div>
                    <div className="text-[11px] text-gray-500 flex items-center gap-1.5 mt-0.5">
                      <span style={{ color: meta.color }} className="font-semibold">{meta.shortLabel}</span>
                      {item.paymentMethod && <span>· {item.paymentMethod}</span>}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 pl-2">
                  <span className="text-xs font-bold text-gray-900 tabular-nums">
                    {formatCurrency(getMonthlyEquivalent(item))}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
