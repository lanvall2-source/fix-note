import React, { useState, useEffect } from 'react';
import { X, Smartphone, Share2, PlusSquare } from 'lucide-react';
import { isTossApp } from '../utils/env';

interface PwaInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  deferredPrompt: any;
}

export const PwaInstallModal: React.FC<PwaInstallModalProps> = ({
  isOpen,
  onClose,
  deferredPrompt
}) => {
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (isTossApp()) return;
    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));
  }, []);

  if (!isOpen || isTossApp()) return null;

  const handleNativeInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        onClose();
      }
    } else {
      alert('브라우저 메뉴(⋮)에서 [홈 화면에 추가] 또는 [앱 설치]를 선택해주세요.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-gray-900/40 backdrop-blur-[2px] break-keep">
      <div className="w-full sm:max-w-md bg-white border border-gray-200 rounded-t-3xl sm:rounded-2xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden text-gray-900">
        {/* 헤더 */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <span className="text-sm font-bold text-gray-900">홈 화면에 앱 추가</span>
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
          <div className="text-center py-2 space-y-1.5">
            <div className="w-12 h-12 rounded-2xl bg-gray-900 flex items-center justify-center mx-auto text-white">
              <Smartphone className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900 pt-1">
              앱스토어 설치 없이 바로 실행
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              홈 화면에 추가하면 주소창 없이 전체 화면 앱처럼 빠르게 열 수 있습니다.
            </p>
          </div>

          {deferredPrompt && (
            <button
              type="button"
              onClick={handleNativeInstall}
              className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Smartphone className="w-4 h-4" />
              <span>지금 홈 화면에 추가하기</span>
            </button>
          )}

          {isIOS ? (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200/80 space-y-3">
              <span className="text-xs font-bold text-gray-900 block">
                아이폰 (Safari) 추가 방법
              </span>
              <ol className="space-y-2.5 text-xs text-gray-700">
                <li className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-gray-900 text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                    1
                  </span>
                  <span>하단 중앙의 <strong>공유 버튼</strong> [ <Share2 className="w-3.5 h-3.5 inline text-blue-600" /> ] 터치</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-gray-900 text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                    2
                  </span>
                  <span>아래로 내려 <strong>&apos;홈 화면에 추가&apos;</strong> [ <PlusSquare className="w-3.5 h-3.5 inline text-gray-600" /> ] 터치</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-gray-900 text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                    3
                  </span>
                  <span>우측 상단 <strong>&apos;추가&apos;</strong> 터치</span>
                </li>
              </ol>
            </div>
          ) : (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200/80 space-y-3">
              <span className="text-xs font-bold text-gray-900 block">
                안드로이드 (Chrome) 추가 방법
              </span>
              <ol className="space-y-2.5 text-xs text-gray-700">
                <li className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-gray-900 text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                    1
                  </span>
                  <span>우측 상단 더보기 [ <strong>⋮</strong> ] 메뉴 터치</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-gray-900 text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                    2
                  </span>
                  <span><strong>&apos;홈 화면에 추가&apos;</strong> 또는 <strong>&apos;앱 설치&apos;</strong> 터치</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-gray-900 text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                    3
                  </span>
                  <span>팝업에서 <strong>&apos;추가&apos;</strong> 터치</span>
                </li>
              </ol>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 text-xs text-gray-500 hover:text-gray-900 font-medium transition-colors cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
