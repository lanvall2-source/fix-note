import React, { useState, useRef, useEffect } from 'react';
import { UserSettings, ExpenseItem } from '../types';
import { exportDataAsJson, importDataFromJson, INITIAL_DEMO_ITEMS } from '../utils/storage';
import { X, Download, Upload, RotateCcw, ShieldCheck, Trash2, Check } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  items: ExpenseItem[];
  onSaveSettings: (settings: UserSettings) => void;
  onRestoreData: (items: ExpenseItem[], settings: UserSettings) => void;
  onClearAll: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  items,
  onSaveSettings,
  onRestoreData,
  onClearAll
}) => {
  const [salaryDay, setSalaryDay] = useState<number>(settings.salaryDay || 25);
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setSalaryDay(settings.salaryDay || 25);
      setSavedNotice(false);
    }
  }, [settings.salaryDay, isOpen]);

  if (!isOpen) return null;

  const handleSaveSalaryDay = () => {
    const clamped = Math.min(31, Math.max(1, Number(salaryDay) || 25));
    onSaveSettings({
      ...settings,
      salaryDay: clamped
    });
    setSalaryDay(clamped);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleExport = () => {
    exportDataAsJson(items, settings);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const parsed = importDataFromJson(content);
      if (parsed) {
        onRestoreData(parsed.items, parsed.settings);
        alert(`${parsed.items.length}개의 고정비 데이터를 복원했습니다.`);
        onClose();
      } else {
        alert('올바른 FixNote 백업 파일이 아닙니다.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetDemo = () => {
    if (confirm('예시 데이터(11개 항목)를 불러오시겠습니까? 현재 입력된 항목은 교체됩니다.')) {
      onRestoreData(INITIAL_DEMO_ITEMS, settings);
      onClose();
    }
  };

  const handleClearAll = () => {
    if (confirm('모든 고정비 데이터를 삭제하고 빈 상태로 초기화하시겠습니까?')) {
      onClearAll();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-gray-900/40 backdrop-blur-[2px] break-keep">
      <div className="w-full sm:max-w-md bg-white border border-gray-200 rounded-t-3xl sm:rounded-2xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden text-gray-900">
        {/* 헤더 */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">설정 및 데이터 관리</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 본문 */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* 1. 급여일 설정 */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200/80 space-y-2.5">
            <span className="text-xs font-bold text-gray-900 block">
              급여일 설정 (달력 표시)
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600">매월</span>
              <input
                type="number"
                min={1}
                max={31}
                value={salaryDay}
                onChange={(e) => setSalaryDay(Number(e.target.value))}
                className="w-20 bg-white border border-gray-300 rounded-xl px-3 py-1.5 text-xs text-gray-900 text-right font-bold tabular-nums focus:outline-none focus:border-blue-500"
              />
              <span className="text-xs text-gray-600">일</span>
              {savedNotice && (
                <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-0.5 ml-1">
                  <Check className="w-3.5 h-3.5" /> 저장됨
                </span>
              )}
              <button
                type="button"
                onClick={handleSaveSalaryDay}
                className="ml-auto bg-gray-900 hover:bg-gray-800 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                저장
              </button>
            </div>
            <p className="text-[11px] text-gray-500">
              결제일 달력에서 급여일 전후 지출 일정을 함께 확인할 수 있습니다.
            </p>
          </div>

          {/* 2. 데이터 백업 및 복원 */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200/80 space-y-2.5">
            <span className="text-xs font-bold text-gray-900 block">
              데이터 백업 및 기기 변경
            </span>
            <p className="text-[11px] text-gray-500">
              다른 기기로 옮길 때 JSON 파일로 내보내고 바로 복원할 수 있습니다.
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleExport}
                className="flex items-center justify-center gap-1.5 bg-white hover:bg-gray-100 text-gray-800 text-xs font-semibold py-2.5 rounded-xl border border-gray-200 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-gray-600" />
                <span>백업 저장</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-1.5 bg-white hover:bg-gray-100 text-gray-800 text-xs font-semibold py-2.5 rounded-xl border border-gray-200 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4 text-blue-600" />
                <span>백업 불러오기</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          </div>

          {/* 3. 초기화 및 예시 데이터 */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={handleClearAll}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 text-xs text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100/70 rounded-xl border border-rose-200 transition-colors font-semibold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>모든 데이터 지우기</span>
            </button>

            <button
              type="button"
              onClick={handleResetDemo}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 text-xs text-gray-600 hover:text-gray-900 bg-white hover:bg-gray-50 rounded-xl border border-gray-200 transition-colors font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>예시 데이터 11개 불러오기</span>
            </button>
          </div>

          {/* 4. 개인정보 안내 */}
          <div className="p-3 bg-gray-50 rounded-xl border border-gray-200/70 flex items-start gap-2.5">
            <ShieldCheck className="w-4.5 h-4.5 text-gray-500 shrink-0 mt-0.5" />
            <div className="text-[11px] text-gray-600 leading-relaxed">
              <strong className="text-gray-800">개인정보 안심 저장</strong>: 로그인이나 계좌 연동 없이 내 브라우저(LocalStorage)에만 저장되며 외부 서버로 전송되지 않습니다.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
