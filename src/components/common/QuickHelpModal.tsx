import React from "react";
import { HelpCircle, X, ArrowRight } from "lucide-react";

interface QuickHelpModalProps {
  open: boolean;
  onClose: () => void;
  onGoToFullGuide: () => void;
}

export function QuickHelpModal({
  open,
  onClose,
  onGoToFullGuide,
}: QuickHelpModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 break-keep">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] text-gray-900">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center">
              <HelpCircle className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-gray-900">고정비노트 사용 안내</h3>
              <p className="text-[11px] text-gray-500">핵심 기능과 자주 묻는 질문</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 본문 */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          <div className="space-y-2">
            <span className="font-bold text-xs text-gray-700 block">
              3단계로 간단하게 시작하세요
            </span>
            <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-200/80 space-y-2.5 text-gray-600">
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-gray-900 text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                  1
                </span>
                <div>
                  <strong className="text-gray-900">고정비 등록</strong>: 자주 쓰는 항목을 선택하거나 직접 입력해 매달 나가는 지출을 정리합니다.
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-gray-900 text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                  2
                </span>
                <div>
                  <strong className="text-gray-900">결제일 달력 확인</strong>: 출금 일정과 D-Day를 미리 확인해 통장 잔고 부족을 예방합니다.
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-gray-900 text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                  3
                </span>
                <div>
                  <strong className="text-gray-900">중복 구독 &amp; 절약</strong>: 겹치는 구독을 찾아 바로 해지하고 통신비·대출 이자 절감액을 계산해 보세요.
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <span className="font-bold text-xs text-gray-700 block">
              자주 묻는 질문 TOP 3
            </span>
            <div className="space-y-2">
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/80">
                <span className="font-bold text-gray-900 block mb-1">
                  Q. 회원가입 없이 정말 무료인가요?
                </span>
                <p className="text-gray-600 text-[11px] leading-relaxed">
                  네. 회원가입이나 계좌 인증 없이 바로 사용할 수 있으며, 입력한 데이터는 본인 기기에만 저장됩니다.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/80">
                <span className="font-bold text-gray-900 block mb-1">
                  Q. 다른 기기로 데이터를 옮길 수 있나요?
                </span>
                <p className="text-gray-600 text-[11px] leading-relaxed">
                  우측 상단 <strong>[설정]</strong>에서 JSON 백업 파일을 저장한 뒤 다른 기기에서 불러오면 바로 복원됩니다.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/80">
                <span className="font-bold text-gray-900 block mb-1">
                  Q. 스마트폰 홈 화면에 앱처럼 둘 수 있나요?
                </span>
                <p className="text-gray-600 text-[11px] leading-relaxed">
                  브라우저 메뉴에서 [홈 화면에 추가] 또는 [앱 설치]를 누르면 아이콘이 생성됩니다.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToFullGuide();
            }}
            className="text-blue-600 hover:text-blue-700 font-semibold text-xs flex items-center gap-1 cursor-pointer"
          >
            <span>전체 가이드 &amp; FAQ 보기</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
