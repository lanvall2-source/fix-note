import React, { useState, useEffect } from 'react';
import { CANCEL_GUIDES } from '../data/cancelGuides';
import { X, ExternalLink, AlertTriangle, CheckCircle2, Smartphone, Info } from 'lucide-react';

interface CancelGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialServiceId?: string;
}

export const CancelGuideModal: React.FC<CancelGuideModalProps> = ({
  isOpen,
  onClose,
  initialServiceId
}) => {
  const [selectedGuideId, setSelectedGuideId] = useState<string>(
    initialServiceId || CANCEL_GUIDES[0].id
  );

  useEffect(() => {
    if (isOpen && initialServiceId) {
      setSelectedGuideId(initialServiceId);
    }
  }, [initialServiceId, isOpen]);

  if (!isOpen) return null;

  const activeGuide = CANCEL_GUIDES.find(g => g.id === selectedGuideId) || CANCEL_GUIDES[0];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-gray-900/40 backdrop-blur-[2px] break-keep">
      <div className="w-full sm:max-w-lg bg-white border border-gray-200 rounded-t-3xl sm:rounded-2xl max-h-[92vh] flex flex-col shadow-xl overflow-hidden text-gray-900">
        {/* 헤더 */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              구독 해지 1분 가이드
            </h2>
            <p className="text-[11px] text-gray-500 mt-0.5">
              숨겨진 해지 메뉴 경로와 공식 바로가기를 안내합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 서비스 선택 가로 스크롤 */}
        <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex gap-1.5 overflow-x-auto scrollbar-none">
          {CANCEL_GUIDES.map(guide => {
            const isSelected = guide.id === activeGuide.id;
            return (
              <button
                type="button"
                key={guide.id}
                onClick={() => setSelectedGuideId(guide.id)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-gray-900 text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {guide.serviceName}
              </button>
            );
          })}
        </div>

        {/* 본문 */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200/80 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-base font-bold text-gray-900">{activeGuide.serviceName}</span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                  activeGuide.difficulty === '까다로움'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-emerald-100 text-emerald-700'
                }`}>
                  해지 난이도: {activeGuide.difficulty}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mt-1">
                공식 계정 관리 페이지로 바로 이동할 수 있습니다.
              </p>
            </div>

            {activeGuide.directUrl && (
              <a
                href={activeGuide.directUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 flex items-center gap-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs px-3.5 py-2.5 rounded-xl transition-colors"
              >
                <span>해지 페이지</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            {activeGuide.appScheme && (
              <a
                href={activeGuide.appScheme}
                className="shrink-0 flex items-center gap-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs px-3.5 py-2.5 rounded-xl transition-colors"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>구독 관리</span>
              </a>
            )}
          </div>

          {activeGuide.warningNotice && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 leading-relaxed font-medium">
                {activeGuide.warningNotice}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <h3 className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>순서대로 따라하기</span>
            </h3>
            <div className="space-y-2">
              {activeGuide.steps.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-gray-50 border border-gray-200/70 text-xs text-gray-700"
                >
                  <span className="w-5 h-5 rounded-full bg-gray-900 text-white font-bold flex items-center justify-center text-[11px] shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed mt-0.5">{step}</span>
                </div>
              ))}
            </div>
          </div>

          {activeGuide.tips && (
            <div className="p-3 bg-blue-50/70 border border-blue-200/70 rounded-xl flex items-start gap-2 text-xs text-gray-700">
              <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong className="text-gray-900">참고</strong>: {activeGuide.tips}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
