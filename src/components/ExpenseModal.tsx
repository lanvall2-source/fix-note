import React, { useState, useEffect } from 'react';
import { ExpenseItem, CategoryType, BillingCycle, PresetItem } from '../types';
import { CATEGORIES, CATEGORY_LIST } from '../data/categories';
import { POPULAR_PRESETS } from '../data/presets';
import { CategoryIcon } from './CategoryIcon';
import { X, Check, ChevronDown, ChevronUp } from 'lucide-react';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: ExpenseItem) => void;
  editingItem: ExpenseItem | null;
  initialPreset?: PresetItem | null;
  initialPayDay?: number | null;
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingItem,
  initialPreset,
  initialPayDay
}) => {
  const [tab, setTab] = useState<'preset' | 'custom'>('custom');

  // 폼 상태
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryType>('digital');
  const [amountInput, setAmountInput] = useState<string>('');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [payDay, setPayDay] = useState<number>(25);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [sharingCount, setSharingCount] = useState<number>(1);
  const [memo, setMemo] = useState('');
  const [showOptional, setShowOptional] = useState(false);

  // 대출/금융 전용
  const [interestRate, setInterestRate] = useState<string>('');
  const [loanBalance, setLoanBalance] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;

    if (editingItem) {
      setTab('custom');
      setName(editingItem.name);
      setCategory(editingItem.category);
      setAmountInput(String(editingItem.amount));
      setBillingCycle(editingItem.billingCycle || 'monthly');
      setPayDay(editingItem.payDay || 25);
      setPaymentMethod(editingItem.paymentMethod || '');
      setSharingCount(editingItem.sharingCount || 1);
      setMemo(editingItem.memo || '');
      setInterestRate(editingItem.interestRate ? String(editingItem.interestRate) : '');
      setLoanBalance(editingItem.loanBalance ? String(editingItem.loanBalance) : '');
      const hasOptional = Boolean(
        editingItem.paymentMethod ||
        (editingItem.sharingCount && editingItem.sharingCount > 1) ||
        editingItem.memo ||
        editingItem.interestRate ||
        editingItem.loanBalance ||
        (editingItem.billingCycle && editingItem.billingCycle !== 'monthly') ||
        editingItem.category === 'finance'
      );
      setShowOptional(hasOptional);
    } else if (initialPreset) {
      setTab('custom');
      setName(initialPreset.name);
      setCategory(initialPreset.category);
      setAmountInput(String(initialPreset.defaultAmount));
      setBillingCycle(initialPreset.defaultCycle);
      setPayDay(initialPayDay || 25);
      setPaymentMethod('');
      setSharingCount(1);
      setMemo(initialPreset.tip || '');
      setInterestRate('');
      setLoanBalance('');
      setShowOptional(Boolean(initialPreset.tip || initialPreset.defaultCycle !== 'monthly' || initialPreset.category === 'finance'));
    } else {
      setTab(initialPayDay ? 'custom' : 'preset');
      setName('');
      setCategory('digital');
      setAmountInput('');
      setBillingCycle('monthly');
      setPayDay(initialPayDay || 25);
      setPaymentMethod('');
      setSharingCount(1);
      setMemo('');
      setInterestRate('');
      setLoanBalance('');
      setShowOptional(false);
    }
  }, [editingItem, initialPreset, initialPayDay, isOpen]);

  if (!isOpen) return null;

  const parsedAmount = parseInt(amountInput.replace(/[^0-9]/g, ''), 10) || 0;

  const handleSelectPreset = (preset: PresetItem) => {
    setName(preset.name);
    setCategory(preset.category);
    setAmountInput(String(preset.defaultAmount));
    setBillingCycle(preset.defaultCycle);
    setMemo(preset.tip || '');
    setShowOptional(Boolean(preset.tip || preset.defaultCycle !== 'monthly' || preset.category === 'finance'));
    setTab('custom');
  };

  const handleAddQuickAmount = (delta: number) => {
    const next = parsedAmount + delta;
    setAmountInput(String(next));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('고정비 이름을 입력해주세요.');
      return;
    }
    if (parsedAmount <= 0) {
      alert('0원보다 큰 금액을 입력해주세요.');
      return;
    }

    const clampedPayDay = Math.min(31, Math.max(1, Number(payDay) || 1));

    const itemToSave: ExpenseItem = {
      id: editingItem ? editingItem.id : `fix-${Date.now()}`,
      name: name.trim(),
      category,
      amount: Math.round(parsedAmount),
      billingCycle,
      payDay: clampedPayDay,
      paymentMethod: paymentMethod.trim() || undefined,
      sharingCount: sharingCount > 1 ? Number(sharingCount) : undefined,
      memo: memo.trim() || undefined,
      interestRate: interestRate ? parseFloat(interestRate) : undefined,
      loanBalance: loanBalance ? parseInt(loanBalance, 10) : undefined,
      isActive: editingItem ? editingItem.isActive : true,
      createdAt: editingItem ? editingItem.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSave(itemToSave);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-gray-900/40 backdrop-blur-[2px]">
      <div className="w-full sm:max-w-lg bg-white border border-gray-200 rounded-t-3xl sm:rounded-2xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden text-gray-900">
        {/* 헤더 */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <span className="text-base font-bold text-gray-900">
            {editingItem ? '고정비 수정' : '고정비 추가'}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 신규 등록 시 탭 전환 */}
        {!editingItem && (
          <div className="flex border-b border-gray-100 bg-gray-50/60 px-5 pt-2">
            <button
              type="button"
              onClick={() => setTab('preset')}
              className={`pb-2.5 px-3 text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'preset'
                  ? 'text-gray-900 border-b-2 border-gray-900'
                  : 'text-gray-400 hover:text-gray-700'
              }`}
            >
              자주 쓰는 항목 선택
            </button>
            <button
              type="button"
              onClick={() => setTab('custom')}
              className={`pb-2.5 px-3 text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'custom'
                  ? 'text-gray-900 border-b-2 border-gray-900'
                  : 'text-gray-400 hover:text-gray-700'
              }`}
            >
              직접 입력
            </button>
          </div>
        )}

        {/* 본문 */}
        <div className="p-5 overflow-y-auto space-y-4">
          {tab === 'preset' && !editingItem ? (
            <div className="space-y-3">
              <p className="text-xs text-gray-500">
                항목을 누르면 기본 금액이 자동으로 채워집니다.
              </p>
              <div className="grid grid-cols-2 gap-2 max-h-[52vh] overflow-y-auto pr-1">
                {POPULAR_PRESETS.map(preset => {
                  const meta = CATEGORIES[preset.category];
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className="p-2.5 rounded-xl bg-gray-50/70 hover:bg-gray-100 border border-gray-200/80 text-left transition-colors flex items-start gap-2.5 cursor-pointer"
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                        style={{ backgroundColor: `${meta.color}14`, color: meta.color }}
                      >
                        <CategoryIcon category={preset.category} iconName={preset.icon} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-gray-900 truncate">{preset.name}</div>
                        <div className="text-[11px] text-gray-500 mt-0.5 tabular-nums">
                          {preset.defaultAmount.toLocaleString('ko-KR')}원 / {preset.defaultCycle === 'yearly' ? '연' : '월'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* 카테고리 선택 */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  카테고리
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {CATEGORY_LIST.map(cat => {
                    const isSelected = category === cat.id;
                    return (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() => {
                          setCategory(cat.id);
                          if (cat.id === 'finance') setShowOptional(true);
                        }}
                        className={`p-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50 border-blue-500 text-blue-700 font-semibold'
                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        <CategoryIcon category={cat.id} className="w-3.5 h-3.5" />
                        <span>{cat.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 고정비 이름 */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  고정비 이름 *
                </label>
                <input
                  type="text"
                  required
                  placeholder="예: 넷플릭스, 아파트 관리비, 통신비"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* 금액 & 결제일 */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    금액 (원) *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    placeholder="예: 14900"
                    value={amountInput ? parsedAmount.toLocaleString('ko-KR') : ''}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/[^0-9]/g, '');
                      setAmountInput(digits);
                    }}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 font-bold text-right tabular-nums placeholder:text-gray-400 placeholder:font-normal focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    매월 결제일
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      max={31}
                      value={payDay}
                      onChange={(e) => setPayDay(Number(e.target.value))}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 font-semibold text-right tabular-nums focus:outline-none focus:border-blue-500"
                    />
                    <span className="text-xs text-gray-500 shrink-0">일</span>
                  </div>
                </div>
              </div>

              {/* 금액 빠른 추가 버튼 */}
              <div className="flex gap-1.5">
                {[10000, 50000, 100000].map(add => (
                  <button
                    type="button"
                    key={add}
                    onClick={() => handleAddQuickAmount(add)}
                    className="flex-1 py-1.5 text-[11px] font-medium bg-gray-100 hover:bg-gray-200/80 text-gray-700 rounded-lg transition-colors cursor-pointer tabular-nums"
                  >
                    +{add / 10000}만
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setAmountInput('')}
                  className="px-3 py-1.5 text-[11px] font-medium bg-white hover:bg-gray-50 text-gray-500 rounded-lg border border-gray-200 transition-colors cursor-pointer"
                >
                  초기화
                </button>
              </div>

              {/* 추가 옵션 접기/펼치기 */}
              <button
                type="button"
                onClick={() => setShowOptional(prev => !prev)}
                className="w-full py-2 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200/80 flex items-center justify-between text-xs font-medium text-gray-600 transition-colors cursor-pointer"
              >
                <span>납부 주기 · 결제수단 · 메모 등 추가 옵션</span>
                {showOptional ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
              </button>

              {showOptional && (
                <div className="space-y-3.5 pt-1 border-t border-gray-100">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        납부 주기
                      </label>
                      <select
                        value={billingCycle}
                        onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
                      >
                        <option value="monthly">매월 납부 (월납)</option>
                        <option value="yearly">매년 1회 (연납)</option>
                        <option value="quarterly">3개월마다 (분기납)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        결제 수단 (선택)
                      </label>
                      <input
                        type="text"
                        placeholder="예: 신한카드, 국민은행"
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      공유 인원 (N분의 1 분할)
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4].map(count => (
                        <button
                          type="button"
                          key={count}
                          onClick={() => setSharingCount(count)}
                          className={`flex-1 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                            sharingCount === count
                              ? 'bg-blue-50 border-blue-500 text-blue-700 font-semibold'
                              : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {count === 1 ? '본인 전액' : `${count}인 분할`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {category === 'finance' && (
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                      <span className="text-[11px] font-semibold text-gray-700 block">
                        대출 추가 정보 (금리 비교용)
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] text-gray-500 block mb-0.5">대출 금리 (%)</span>
                          <input
                            type="number"
                            step={0.01}
                            placeholder="예: 4.15"
                            value={interestRate}
                            onChange={(e) => setInterestRate(e.target.value)}
                            className="w-full bg-white border border-gray-300 rounded-lg p-2 text-xs text-gray-900 tabular-nums"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] text-gray-500 block mb-0.5">대출 잔액 (원)</span>
                          <input
                            type="number"
                            step={1000000}
                            placeholder="예: 150000000"
                            value={loanBalance}
                            onChange={(e) => setLoanBalance(e.target.value)}
                            className="w-full bg-white border border-gray-300 rounded-lg p-2 text-xs text-gray-900 tabular-nums"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      메모 / 약정 만료일 (선택)
                    </label>
                    <input
                      type="text"
                      placeholder="예: 2027년 11월 약정 만료"
                      value={memo}
                      onChange={(e) => setMemo(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              )}

              {/* 저장 버튼 */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-gray-900 hover:bg-gray-800 active:scale-[0.99] text-white font-semibold py-3 rounded-xl text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>{editingItem ? '수정 완료' : '저장하기'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
