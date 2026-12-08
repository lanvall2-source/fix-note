import React, { useState, useEffect } from "react";
import {
  Plus,
  Calendar,
  TrendingDown,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
} from "lucide-react";

interface FirstTimeOnboardingBannerProps {
  onOpenAddModal: () => void;
  onGoToCalendar: () => void;
  onGoToDiet: () => void;
  onGoToGuide: () => void;
}

export function FirstTimeOnboardingBanner({
  onOpenAddModal,
  onGoToCalendar,
  onGoToDiet,
  onGoToGuide,
}: FirstTimeOnboardingBannerProps) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("fn_onboarding_collapsed");
    if (saved === "true") {
      setCollapsed(true);
    }
  }, []);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem("fn_onboarding_collapsed", String(next));
  };

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 text-gray-900 shadow-[0_1px_2px_rgba(15,23,42,0.04)] border border-gray-200/80 break-keep mb-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center bg-blue-50 text-blue-700 font-semibold text-[11px] px-2.5 py-0.5 rounded-full">
            빠른 시작 가이드
          </span>
          <span className="text-gray-600 text-xs font-medium">
            3단계로 고정 지출을 정리해 보세요
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onGoToGuide}
            className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200/70 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>상세 FAQ</span>
          </button>
          <button
            type="button"
            onClick={toggleCollapsed}
            className="inline-flex items-center gap-1 text-[11px] text-gray-500 hover:text-gray-900 bg-gray-100 hover:bg-gray-200/70 px-2 py-1 rounded-lg transition-colors cursor-pointer"
          >
            <span>{collapsed ? "펼치기" : "접기"}</span>
            {collapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {collapsed ? (
        <div className="mt-2.5 flex items-center justify-between text-xs text-gray-600">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>1단계 등록 · 2단계 결제일 달력 · 3단계 중복 구독 절약</span>
          </div>
          <button
            type="button"
            onClick={onGoToGuide}
            className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer shrink-0"
          >
            FAQ 보기
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200/70 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="w-6 h-6 rounded-full bg-gray-900 text-white font-bold text-xs flex items-center justify-center">
                    1
                  </span>
                  <Plus className="w-4 h-4 text-gray-400" />
                </div>
                <h4 className="font-bold text-sm text-gray-900 mb-1">고정비 10초 등록</h4>
                <p className="text-[11px] text-gray-500 leading-relaxed mb-3">
                  구독, 통신비, 관리비, 보험, 대출을 간편하게 추가하세요.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenAddModal}
                className="w-full py-2 px-3 rounded-lg bg-gray-900 hover:bg-gray-800 text-white font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <span>항목 추가</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200/70 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="w-6 h-6 rounded-full bg-gray-900 text-white font-bold text-xs flex items-center justify-center">
                    2
                  </span>
                  <Calendar className="w-4 h-4 text-gray-400" />
                </div>
                <h4 className="font-bold text-sm text-gray-900 mb-1">결제일 달력 확인</h4>
                <p className="text-[11px] text-gray-500 leading-relaxed mb-3">
                  월간 결제 일정과 D-Day를 확인해 출금 전 잔고를 점검하세요.
                </p>
              </div>
              <button
                type="button"
                onClick={onGoToCalendar}
                className="w-full py-2 px-3 rounded-lg bg-white hover:bg-gray-100 border border-gray-200 text-gray-900 font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <span>달력 보기</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200/70 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="w-6 h-6 rounded-full bg-gray-900 text-white font-bold text-xs flex items-center justify-center">
                    3
                  </span>
                  <TrendingDown className="w-4 h-4 text-gray-400" />
                </div>
                <h4 className="font-bold text-sm text-gray-900 mb-1">중복 구독 &amp; 절약</h4>
                <p className="text-[11px] text-gray-500 leading-relaxed mb-3">
                  중복 구독 감지와 알뜰폰·대환대출 절약 계산기를 활용해 보세요.
                </p>
              </div>
              <button
                type="button"
                onClick={onGoToDiet}
                className="w-full py-2 px-3 rounded-lg bg-white hover:bg-gray-100 border border-gray-200 text-gray-900 font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <span>절약 계산</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-gray-400" />
                회원가입 불필요
              </span>
              <span className="inline-flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5 text-gray-400" />
                브라우저 로컬 저장
              </span>
            </div>
            <button
              type="button"
              onClick={onGoToGuide}
              className="text-blue-600 hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <span>FAQ 전체보기</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
