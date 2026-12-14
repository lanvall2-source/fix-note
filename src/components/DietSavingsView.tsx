import React, { useState } from 'react';
import { ExpenseItem } from '../types';
import { formatCurrency, formatShortWon } from '../utils/formatters';
import { detectSubscriptionOverlaps } from '../utils/overlapDetector';
import { isTossApp } from '../utils/env';
import { trackEvent } from '../lib/ga4';
import {
  Smartphone, Landmark, ExternalLink, ChevronRight,
  AlertTriangle, Gift, LogOut, Info, Lightbulb, Copy, Check
} from 'lucide-react';

interface DietSavingsViewProps {
  items: ExpenseItem[];
  onOpenCancelGuide: (serviceId?: string) => void;
}

export const DietSavingsView: React.FC<DietSavingsViewProps> = ({
  items,
  onOpenCancelGuide
}) => {
  const inToss = isTossApp();
  const overlaps = detectSubscriptionOverlaps(items);
  const [copiedReport, setCopiedReport] = useState(false);
  const [includeShareLink, setIncludeShareLink] = useState(!inToss);

  const telecomItem = items.find(it => it.category === 'telecom' && it.name.includes('스마트폰'));
  const [currentTelecom, setCurrentTelecom] = useState<number>(telecomItem ? telecomItem.amount : 79000);
  const budgetPhoneRate = 19800;

  const monthlyTelecomSaving = Math.max(0, currentTelecom - budgetPhoneRate);
  const yearlyTelecomSaving = monthlyTelecomSaving * 12;

  const loanItem = items.find(it => it.category === 'finance' && (it.loanBalance || 0) > 0);
  const [loanBalance, setLoanBalance] = useState<number>(loanItem?.loanBalance || 150000000);
  const interestDrop = 0.6;

  const yearlyLoanSaving = Math.round(loanBalance * (interestDrop / 100));
  const monthlyLoanSaving = Math.round(yearlyLoanSaving / 12);

  const carInsuranceItem = items.find(it => it.category === 'insurance' && it.name.includes('자동차'));
  const carInsuranceAmount = carInsuranceItem ? carInsuranceItem.amount : 850000;
  const estimatedCarSaving = Math.round(carInsuranceAmount * 0.17);

  const totalPotentialYearlySaving = yearlyTelecomSaving + yearlyLoanSaving + estimatedCarSaving;

  const handleCopyReport = async () => {
    const shareFooter =
      !inToss && includeShareLink
        ? '\n\n고정비노트 무료 절약 계산기: https://fix-note-alpha.vercel.app/diet'
        : '';

    const text =
      [
        `[고정비노트] 연간 고정비 절약 진단`,
        `• 예상 총 절약액: 연 ${formatShortWon(totalPotentialYearlySaving)}`,
        `• 통신비(알뜰폰 전환): 연 ${formatShortWon(yearlyTelecomSaving)} (월 ${formatCurrency(monthlyTelecomSaving)})`,
        `• 대출이자(${interestDrop}%p 인하): 연 ${formatShortWon(yearlyLoanSaving)} (월 ${formatCurrency(monthlyLoanSaving)})`,
        `• 자동차보험 예상 절감: 연 ${formatShortWon(estimatedCarSaving)}`,
        overlaps.length > 0 ? `• 중복 구독 감지: ${overlaps.length}건 정리 권장` : '',
      ]
        .filter(Boolean)
        .join('\n') + shareFooter;

    try {
      await navigator.clipboard?.writeText(text);
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted webview
    }

    trackEvent('copy_savings_report', {
      source: 'diet',
      yearly_saving: totalPotentialYearlySaving,
      include_link: !inToss && includeShareLink,
    });
  };

  return (
    <div className="space-y-4 pb-6 break-keep">
      {/* 1. 상단 총 절약 가능액 요약 카드 */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <span className="text-xs font-medium text-gray-500 block">연간 예상 절약 금액</span>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1 leading-snug">
          1년에 최대 <span className="text-blue-600 tabular-nums">{formatShortWon(totalPotentialYearlySaving)}</span> 아낄 수 있어요
        </h2>
        <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
          통신사와 대출 금리만 점검해도 고정 지출을 크게 줄일 수 있습니다.
        </p>

        <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="bg-gray-50 border border-gray-100 p-2.5 rounded-xl">
            <span className="text-[11px] text-gray-500 block whitespace-nowrap">통신비 절약</span>
            <div className="font-bold text-gray-900 mt-0.5 tabular-nums">{formatShortWon(yearlyTelecomSaving)}</div>
          </div>
          <div className="bg-gray-50 border border-gray-100 p-2.5 rounded-xl">
            <span className="text-[11px] text-gray-500 block whitespace-nowrap">대출이자 절약</span>
            <div className="font-bold text-gray-900 mt-0.5 tabular-nums">{formatShortWon(yearlyLoanSaving)}</div>
          </div>
          <div className="bg-gray-50 border border-gray-100 p-2.5 rounded-xl">
            <span className="text-[11px] text-gray-500 block whitespace-nowrap">자동차보험</span>
            <div className="font-bold text-gray-900 mt-0.5 tabular-nums">{formatShortWon(estimatedCarSaving)}</div>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between gap-2 flex-wrap">
          {!inToss ? (
            <label className="inline-flex items-center gap-1.5 text-[11px] text-gray-500 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeShareLink}
                onChange={(e) => setIncludeShareLink(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span>서비스 링크 포함</span>
            </label>
          ) : (
            <span className="text-[11px] text-gray-400">내 진단 요약 복사</span>
          )}
          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-800 hover:text-gray-900 bg-gray-100 hover:bg-gray-200/70 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            {copiedReport ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">진단 결과 복사됨</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>절약 진단 결과 복사</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. 중복 구독 감지 섹션 */}
      {overlaps.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>겹치는 구독 서비스 ({overlaps.length}건)</span>
            </h3>
            <span className="text-[11px] text-amber-700 font-semibold">정리 추천</span>
          </div>

          {overlaps.map((overlap, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-gray-900 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold text-gray-900">{overlap.title}</span>
                    <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-semibold">
                      {overlap.badge}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-600 mt-1">
                    {overlap.items.map(it => it.name).join(', ')}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] text-gray-500 block">월 지출</span>
                  <span className="text-xs font-bold text-amber-900 tabular-nums">
                    {formatCurrency(overlap.monthlyTotal)}
                  </span>
                </div>
              </div>

              <div className="p-2.5 bg-white rounded-xl text-xs text-gray-600 border border-amber-200/70 flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{overlap.advice}</span>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onOpenCancelGuide(overlap.items[0]?.name.includes('넷플릭스') ? 'netflix' : undefined)}
                  className="flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-white px-3 py-1.5 rounded-lg border border-rose-200 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>해지 방법 보기</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. 구독 해지 가이드 배너 */}
      <button
        type="button"
        onClick={() => onOpenCancelGuide()}
        className="w-full p-4 rounded-2xl bg-white border border-gray-200/80 hover:border-gray-300 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between cursor-pointer transition-colors text-left"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <LogOut className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-gray-900">
              주요 구독 서비스 1분 해지 바로가기
            </div>
            <div className="text-[11px] text-gray-500 mt-0.5 truncate">
              넷플릭스·유튜브·쿠팡 공식 해지 경로 안내
            </div>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
      </button>

      {/* 4. 통신비 절약 계산기 */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">통신비 절약 (알뜰폰 전환)</h3>
              <p className="text-[11px] text-gray-500">기존 번호·통화 품질 그대로</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 whitespace-nowrap tabular-nums">
            연 {formatShortWon(yearlyTelecomSaving)}
          </span>
        </div>

        <div className="bg-gray-50 p-3.5 rounded-xl space-y-2 border border-gray-200/70">
          <div className="flex justify-between text-xs">
            <span className="text-gray-600">현재 월 통신비 (1인)</span>
            <span className="font-bold text-gray-900 tabular-nums">{formatCurrency(currentTelecom)} / 월</span>
          </div>
          <input
            type="range"
            min={30000}
            max={130000}
            step={5000}
            value={currentTelecom}
            onChange={(e) => setCurrentTelecom(Number(e.target.value))}
            className="w-full accent-blue-600 h-2 bg-gray-200 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-gray-400 tabular-nums">
            <span>3만 원</span>
            <span>8만 원 (평균)</span>
            <span>13만 원</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 flex items-center justify-between gap-2">
          <div className="text-xs">
            <div className="text-gray-800 font-medium tabular-nums">
              알뜰폰(월 {formatCurrency(budgetPhoneRate)}) 전환 시
            </div>
            <div className="text-[11px] text-gray-600 mt-0.5 tabular-nums">
              매월 <strong className="text-blue-600 font-bold">{formatCurrency(monthlyTelecomSaving)}</strong> 절약
            </div>
          </div>
          <a
            href="https://www.mvnohub.kr"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('outbound_affiliate_click', { target: 'mvnohub' })}
            className="flex items-center gap-1 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-xs px-3 py-2 rounded-lg transition-colors whitespace-nowrap"
          >
            <span>요금제 비교</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* 5. 대출 금리 인하 시뮬레이터 */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <Landmark className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">대출 대환 (금리 낮추기)</h3>
              <p className="text-[11px] text-gray-500">주담대·신용대출 갈아타기</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 whitespace-nowrap tabular-nums">
            연 {formatShortWon(yearlyLoanSaving)}
          </span>
        </div>

        <div className="bg-gray-50 p-3.5 rounded-xl space-y-2.5 border border-gray-200/70">
          <div className="flex justify-between text-xs">
            <span className="text-gray-600">현재 대출 잔액</span>
            <span className="font-bold text-gray-900 tabular-nums">{formatShortWon(loanBalance)}</span>
          </div>
          <div className="flex gap-1.5">
            {[50000000, 100000000, 200000000, 300000000].map(amount => (
              <button
                type="button"
                key={amount}
                onClick={() => {
                  setLoanBalance(amount);
                  trackEvent('diet_loan_preset_click', { loan_balance: amount });
                }}
                className={`flex-1 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer tabular-nums ${
                  loanBalance === amount
                    ? 'bg-gray-900 border-gray-900 text-white font-semibold'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
              >
                {formatShortWon(amount)}
              </button>
            ))}
          </div>

          <div className="pt-1 flex items-center justify-between text-xs gap-2">
            <span className="text-gray-600">금리 {interestDrop}%p 인하 시</span>
            <span className="font-bold text-blue-600 tabular-nums">
              월 {formatCurrency(monthlyLoanSaving)} (연 {formatShortWon(yearlyLoanSaving)})
            </span>
          </div>
        </div>

        <div className="text-[11px] text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-xl border border-gray-200/60 flex items-start gap-2">
          <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <span>
            <strong className="text-gray-800">대환대출 팁</strong>: 토스, 카카오페이, 핀다 등에서 신용점수 영향 없이 갈아타기 금리를 비교할 수 있습니다.
          </span>
        </div>
      </div>

      {/* 6~7. 일반 웹 전용 제휴 배너 (앱인토스 WebView에서는 정책상 숨김) */}
      {!inToss && (
        <>
          {/* 6. 토스 숨은 환급금 찾기 제휴 카드 */}
          <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Gift className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                  <span>토스 숨은 환급금 찾기</span>
                  <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-semibold">무료</span>
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5 truncate">
                  놓친 연말정산·종합소득세 환급금 조회
                </div>
              </div>
            </div>
            <a
              href="https://tossincome.im/_m/d7vJn62"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('outbound_affiliate_click', { target: 'toss_refund' })}
              className="shrink-0 flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-3 py-2 rounded-xl transition-colors whitespace-nowrap"
            >
              <span>조회하기</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* 7. 쿠팡 생필품 정기배송 위젯 */}
          <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center font-bold text-xs shrink-0">
                C
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4 className="text-xs font-bold text-gray-900">생필품 정기배송 절약</h4>
                  <span className="text-[10px] font-medium text-gray-600 bg-gray-100 px-1.5 py-0.5 rounded">
                    정기할인
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  생수·세제·화장지 등 반복 지출을 정기배송으로 줄여보세요
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <a
                href="https://link.coupang.com/gateway.ec?landing=https%3A%2F%2Fwww.coupang.com%2Fnp%2Fsearch%3Fcomponent%3D%26q%3D%25EC%2583%259D%25EC%2588%2598%2B%25EC%25A0%2595%25EA%25B8%25B0%25EB%25B0%25B0%25EC%2586%25A1%26channel%3Duser&trackingCode=AF5768110&subId=fixnote_water"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('outbound_affiliate_click', { target: 'coupang_water' })}
                className="p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200/80 text-center transition-colors"
              >
                <div className="text-gray-500 text-[10px]">생수/음료</div>
                <div className="font-semibold text-gray-900 text-xs mt-0.5">최저가 →</div>
              </a>
              <a
                href="https://link.coupang.com/gateway.ec?landing=https%3A%2F%2Fwww.coupang.com%2Fnp%2Fsearch%3Fcomponent%3D%26q%3D%25EB%25A1%25A4%25ED%2599%2594%25EC%259E%25A5%25EC%25A7%2580%2B%25EB%258C%2580%25EC%259A%25A9%25EB%259F%2589%26channel%3Duser&trackingCode=AF5768110&subId=fixnote_tissue"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('outbound_affiliate_click', { target: 'coupang_tissue' })}
                className="p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200/80 text-center transition-colors"
              >
                <div className="text-gray-500 text-[10px]">화장지/세제</div>
                <div className="font-semibold text-gray-900 text-xs mt-0.5">특가 →</div>
              </a>
              <a
                href="https://link.coupang.com/gateway.ec?landing=https%3A%2F%2Fwww.coupang.com%2Fnp%2Fsearch%3Fcomponent%3D%26q%3D%25ED%2596%2587%25EB%25B0%2598%2B%25EC%25A0%2595%25EA%25B8%25B0%25EB%25B0%25B0%25EC%2586%25A1%26channel%3Duser&trackingCode=AF5768110&subId=fixnote_food"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('outbound_affiliate_click', { target: 'coupang_food' })}
                className="p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200/80 text-center transition-colors"
              >
                <div className="text-gray-500 text-[10px]">햇반/간편식</div>
                <div className="font-semibold text-gray-900 text-xs mt-0.5">할인 →</div>
              </a>
            </div>
            <p className="text-[10px] text-gray-400 text-center">
              쿠팡 파트너스 활동의 일환으로, 구매 시 서비스 운영자에게 소정의 수수료가 제공될 수 있습니다.
            </p>
          </div>
        </>
      )}
    </div>
  );
};
