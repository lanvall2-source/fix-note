import React, { useState } from 'react';
import { ExpenseItem, CategoryType } from '../types';
import { CATEGORIES, CATEGORY_LIST } from '../data/categories';
import { formatCurrency, getMonthlyEquivalent } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';
import { Search, Trash2, Edit2, Pause, Play, Plus } from 'lucide-react';

interface ItemsListViewProps {
  items: ExpenseItem[];
  selectedCategoryFilter: CategoryType | 'all';
  onSelectCategoryFilter: (category: CategoryType | 'all') => void;
  onEditItem: (item: ExpenseItem) => void;
  onDeleteItem: (id: string) => void;
  onToggleActive: (id: string) => void;
  onOpenAddModal: () => void;
}

type SortOption = 'amount_desc' | 'payday_asc' | 'name_asc';

export const ItemsListView: React.FC<ItemsListViewProps> = ({
  items,
  selectedCategoryFilter,
  onSelectCategoryFilter,
  onEditItem,
  onDeleteItem,
  onToggleActive,
  onOpenAddModal
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('amount_desc');

  const filteredItems = items.filter(item => {
    if (selectedCategoryFilter !== 'all' && item.category !== selectedCategoryFilter) {
      return false;
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const matchName = item.name.toLowerCase().includes(term);
      const matchMemo = item.memo?.toLowerCase().includes(term);
      const matchPayment = item.paymentMethod?.toLowerCase().includes(term);
      if (!matchName && !matchMemo && !matchPayment) return false;
    }
    return true;
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (sortBy === 'amount_desc') {
      return getMonthlyEquivalent(b) - getMonthlyEquivalent(a);
    }
    if (sortBy === 'payday_asc') {
      return a.payDay - b.payDay;
    }
    if (sortBy === 'name_asc') {
      return a.name.localeCompare(b.name);
    }
    return 0;
  });

  const filteredTotal = filteredItems
    .filter(it => it.isActive)
    .reduce((acc, it) => acc + getMonthlyEquivalent(it), 0);

  return (
    <div className="space-y-4 pb-6 break-keep">
      {/* 1. 카테고리 필터 바 */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <button
          type="button"
          onClick={() => onSelectCategoryFilter('all')}
          className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            selectedCategoryFilter === 'all'
              ? 'bg-gray-900 text-white'
              : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
        >
          전체 ({items.length})
        </button>

        {CATEGORY_LIST.map(cat => {
          const count = items.filter(it => it.category === cat.id).length;
          const isSelected = selectedCategoryFilter === cat.id;

          return (
            <button
              type="button"
              key={cat.id}
              onClick={() => onSelectCategoryFilter(cat.id)}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-gray-900 text-white font-semibold'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <CategoryIcon category={cat.id} className="w-3.5 h-3.5" />
              <span>{cat.shortLabel}</span>
              <span className={`text-[10px] tabular-nums ${isSelected ? 'text-gray-300' : 'text-gray-400'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 2. 검색 및 정렬 바 */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="이름, 결제수단, 메모 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="bg-white border border-gray-200 text-gray-700 text-xs rounded-xl px-2.5 py-2 focus:outline-none focus:border-blue-500 cursor-pointer"
        >
          <option value="amount_desc">금액 높은순</option>
          <option value="payday_asc">결제일 빠른순</option>
          <option value="name_asc">이름 가나다순</option>
        </select>
      </div>

      {/* 3. 소계 안내 바 */}
      <div className="flex items-center justify-between text-xs text-gray-500 px-1">
        <span className="tabular-nums">{sortedItems.length}개 항목</span>
        <span>
          월 합계 <strong className="text-gray-900 font-bold tabular-nums">{formatCurrency(filteredTotal)}</strong>
        </span>
      </div>

      {/* 4. 고정비 목록 */}
      {sortedItems.length === 0 ? (
        <div className="py-14 text-center bg-white rounded-2xl border border-gray-200/80 p-6 space-y-3">
          <p className="text-gray-500 text-xs">일치하는 고정비 항목이 없습니다.</p>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-xs px-4 py-2 rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>새 고정비 추가</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {sortedItems.map(item => {
            const meta = CATEGORIES[item.category];
            const monthlyAmount = getMonthlyEquivalent(item);

            return (
              <div
                key={item.id}
                className={`p-3.5 sm:p-4 rounded-2xl border transition-colors ${
                  item.isActive
                    ? 'bg-white border-gray-200/80 hover:border-gray-300 shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
                    : 'bg-gray-50 border-gray-200/60 opacity-65'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                      style={{ backgroundColor: `${meta.color}14`, color: meta.color }}
                    >
                      <CategoryIcon category={item.category} iconName={item.icon} className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-gray-900">
                          {item.name}
                        </span>
                        {!item.isActive && (
                          <span className="text-[10px] bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded font-medium">
                            일시정지
                          </span>
                        )}
                        {item.sharingCount && item.sharingCount > 1 && (
                          <span className="text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-medium">
                            {item.sharingCount}인 분할
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] text-gray-500 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1">
                        <span className="text-blue-600 font-medium tabular-nums">매월 {item.payDay}일</span>
                        {item.paymentMethod && <span>· {item.paymentMethod}</span>}
                        {item.interestRate && <span className="tabular-nums">· 금리 {item.interestRate}%</span>}
                      </div>

                      {item.memo && (
                        <p className="text-[11px] text-gray-600 mt-1.5 bg-gray-50 px-2.5 py-1.5 rounded-lg border border-gray-200/60">
                          {item.memo}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-gray-900 tabular-nums">
                      {formatCurrency(monthlyAmount)}
                      <span className="text-[10px] font-normal text-gray-400 ml-0.5">/월</span>
                    </div>
                    {item.billingCycle === 'yearly' && (
                      <div className="text-[10px] text-gray-500 mt-0.5 tabular-nums">
                        연납 {formatCurrency(item.amount)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[11px] text-gray-400 font-medium">
                    {meta.label}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleActive(item.id)}
                      title={item.isActive ? '일시정지하기' : '다시 활성화하기'}
                      className="px-2 py-1 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 text-xs flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      {item.isActive ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span className="text-[11px]">정지</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 text-blue-600" />
                          <span className="text-[11px] text-blue-600 font-medium">활성화</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      aria-label="수정"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`'${item.name}' 항목을 삭제하시겠습니까?`)) {
                          onDeleteItem(item.id);
                        }
                      }}
                      aria-label="삭제"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
