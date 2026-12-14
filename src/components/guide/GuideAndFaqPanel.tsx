import React, { useState, useMemo, useEffect } from "react";
import {
  Calendar,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  HelpCircle,
  Search,
  ChevronDown,
  ChevronUp,
  Smartphone,
  Download,
  Building2,
  BookOpen,
  TrendingDown,
  Plus,
  AlertTriangle,
  Lightbulb,
  PieChart,
  LogOut,
  FileText,
} from "lucide-react";
import { FIXNOTE_SEO_ARTICLES } from "../../data/seoArticles";
import { trackEvent } from "../../lib/ga4";

interface GuideAndFaqPanelProps {
  onOpenAddModal: () => void;
  onGoToCalendar: () => void;
  onGoToDiet: () => void;
  onOpenCancelGuide: () => void;
  onOpenSettingsModal: () => void;
  initialArticleSlug?: string | null;
  onSelectArticleSlug?: (slug: string) => void;
}

type FaqCategory = "all" | "start" | "diet" | "backup" | "tips";

interface FaqItem {
  id: string;
  category: "start" | "diet" | "backup" | "tips";
  question: string;
  answer: React.ReactNode;
}

export function GuideAndFaqPanel({
  onOpenAddModal,
  onGoToCalendar,
  onGoToDiet,
  onOpenCancelGuide,
  initialArticleSlug,
  onSelectArticleSlug,
}: GuideAndFaqPanelProps) {
  const [activeTab, setActiveTab] = useState<"guide" | "faq" | "standard" | "magazine">(
    initialArticleSlug ? "magazine" : "guide"
  );
  const [selectedArticleId, setSelectedArticleId] = useState<string>(
    initialArticleSlug || FIXNOTE_SEO_ARTICLES[0].id
  );
  const [openArticleFaq, setOpenArticleFaq] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFaqCategory, setSelectedFaqCategory] = useState<FaqCategory>("all");
  const [openFaqIds, setOpenFaqIds] = useState<Record<string, boolean>>({
    faq_1: true,
    faq_4: true,
  });

  useEffect(() => {
    if (!initialArticleSlug) return;
    const matched = FIXNOTE_SEO_ARTICLES.find(
      (a) => a.slug === initialArticleSlug || a.id === initialArticleSlug
    );
    if (matched) {
      setActiveTab("magazine");
      setSelectedArticleId(matched.id);
    }
  }, [initialArticleSlug]);

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const faqList: FaqItem[] = [
    {
      id: "faq_1",
      category: "start",
      question: "회원가입이나 금융 공인인증서 연동이 꼭 필요한가요?",
      answer: (
        <div className="space-y-1.5 text-xs text-gray-600 leading-relaxed">
          <p>
            <strong className="text-gray-900">전혀 필요 없습니다.</strong> 고정비노트는 번거로운 회원가입, 휴대폰 본인인증, 공인인증서/마이데이터 계좌 연동 없이 즉시 열리는 PWA(Progressive Web App)입니다.
          </p>
          <p>
            개인 식별 정보나 계좌 비밀번호를 요구하지 않으므로 접속 즉시 모든 기능을 <strong className="text-gray-900">100% 무료</strong>로 안심하고 사용하실 수 있습니다.
          </p>
        </div>
      ),
    },
    {
      id: "faq_2",
      category: "start",
      question: "내가 등록한 고정비 지출 내역이 외부 서버로 유출되지는 않나요?",
      answer: (
        <div className="space-y-1.5 text-xs text-gray-600 leading-relaxed">
          <p>
            <strong className="text-gray-900">고객님의 스마트폰/PC 브라우저 내부(LocalStorage)에만 안전하게 보관됩니다.</strong>
          </p>
          <p>
            고정비노트는 외부 중앙 데이터베이스 서버로 어떤 고정 지출 내역도 전송하거나 수집하지 않습니다.
          </p>
        </div>
      ),
    },
    {
      id: "faq_3",
      category: "start",
      question: "스마트폰에서 앱처럼 설치하여 홈 화면에 두고 쓰려면 어떻게 하나요?",
      answer: (
        <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
          <p>
            스마트폰 브라우저의 <strong className="text-gray-900">&apos;홈 화면에 추가&apos;</strong> 기능을 이용하시면 앱스토어 설치 없이 앱처럼 작동합니다:
          </p>
          <div className="bg-white p-3 rounded-xl border border-gray-200 space-y-2">
            <p className="flex items-start gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-blue-600 mt-0.5 shrink-0" />
              <span><strong className="text-gray-900">아이폰 (iOS Safari)</strong>: 하단 중앙 <strong>[공유 아이콘]</strong> ➔ <strong>[홈 화면에 추가]</strong> 선택</span>
            </p>
            <p className="flex items-start gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
              <span><strong className="text-gray-900">안드로이드 (Chrome / 삼성인터넷)</strong>: 상단 <strong>[더보기 ⋮]</strong> ➔ <strong>[홈 화면에 추가]</strong> 또는 <strong>[앱 설치]</strong> 선택</span>
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "faq_4",
      category: "diet",
      question: "넷플릭스, 디즈니+, 유튜브 프리미엄 등 OTT 중복 구독은 어떻게 찾나요?",
      answer: (
        <div className="space-y-1.5 text-xs text-gray-600 leading-relaxed">
          <p>
            고정비노트에는 <strong className="text-gray-900">중복 구독 실시간 감지 알고리즘</strong>이 내장되어 있습니다.
          </p>
          <p>
            동일한 분야(영상 스트리밍, 음원 앱, 쇼핑 멤버십)에 2개 이상의 서비스가 등록되어 있으면 홈 화면과 절약 탭에서 즉시 알려드립니다.
          </p>
        </div>
      ),
    },
    {
      id: "faq_5",
      category: "diet",
      question: "사용하지 않는 구독 서비스의 해지 방법을 잘 모르겠어요.",
      answer: (
        <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
          <p>
            고정비노트의 <strong className="text-gray-900">[구독 1분 해지 가이드]</strong>에서 공식 해지 다이렉트 링크와 단계별 경로를 바로 확인하실 수 있습니다.
          </p>
        </div>
      ),
    },
    {
      id: "faq_6",
      category: "backup",
      question: "스마트폰에서 작성하던 데이터를 다른 폰이나 PC로 옮기거나 백업할 수 있나요?",
      answer: (
        <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
          <p>
            우측 상단 <strong className="text-gray-900">[설정(톱니바퀴)]</strong> 메뉴에서 간편하게 백업하고 복원할 수 있습니다:
          </p>
          <ol className="list-decimal list-inside space-y-1 pl-1 bg-white p-3 rounded-xl border border-gray-200">
            <li>기존 기기에서 <strong>[백업 저장]</strong>(.json) 클릭</li>
            <li>파일을 카카오톡(나에게 보내기) 또는 메일로 전달</li>
            <li>새 기기에서 <strong>[백업 불러오기]</strong>로 파일 선택</li>
          </ol>
        </div>
      ),
    },
    {
      id: "faq_7",
      category: "tips",
      question: "아파트 관리비나 전기세, 대출이자처럼 매달 금액이 조금씩 바뀌면 어떻게 하나요?",
      answer: (
        <div className="space-y-1.5 text-xs text-gray-600 leading-relaxed">
          <p>
            <strong className="text-gray-900">평균 예상 금액</strong>으로 먼저 등록해 두신 후, 고지서가 나올 때 금액을 수정하시면 편리합니다.
          </p>
        </div>
      ),
    },
    {
      id: "faq_8",
      category: "tips",
      question: "신용카드 결제일과 통장 출금일이 다른 경우는 결제일을 며칠로 해야 하나요?",
      answer: (
        <div className="space-y-1.5 text-xs text-gray-600 leading-relaxed">
          <p>
            <strong className="text-gray-900">&apos;실제 내 계좌에서 돈이 빠져나가는 출금일&apos;</strong> 기준으로 등록하시는 것을 추천합니다.
          </p>
        </div>
      ),
    },
    {
      id: "faq_9",
      category: "tips",
      question: "토스 앱이나 카카오톡 인앱 브라우저에서도 깨짐 없이 바로 열리나요?",
      answer: (
        <div className="space-y-1.5 text-xs text-gray-600 leading-relaxed">
          <p>
            <strong className="text-gray-900">네.</strong> 모바일 뷰포트에 맞춰 설계되어 카카오톡, 네이버, 토스 인앱 브라우저에서도 깔끔하게 작동합니다.
          </p>
        </div>
      ),
    },
  ];

  const filteredFaqs = useMemo(() => {
    return faqList.filter((item) => {
      const matchCategory =
        selectedFaqCategory === "all" || item.category === selectedFaqCategory;
      const matchQuery =
        !searchQuery ||
        item.question.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchQuery;
    });
  }, [faqList, selectedFaqCategory, searchQuery]);

  return (
    <div className="space-y-4 max-w-xl mx-auto break-keep pb-6">
      {/* 1. 상단 안내 헤더 */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <span className="text-xs font-semibold text-blue-600 block mb-1">
          사용 안내 &amp; FAQ
        </span>
        <h2 className="text-xl font-bold text-gray-900">
          고정비노트 100% 활용 가이드
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1.5 leading-relaxed">
          구독, 통신비, 관리비, 보험, 대출까지 6대 고정 지출을 한곳에서 정리하고 절약하세요.
        </p>

        {/* 탭 전환 버튼 */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("guide")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === "guide"
                ? "bg-gray-900 text-white"
                : "bg-gray-100 hover:bg-gray-200/70 text-gray-600"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>사용법</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("faq")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === "faq"
                ? "bg-gray-900 text-white"
                : "bg-gray-100 hover:bg-gray-200/70 text-gray-600"
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>FAQ ({faqList.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("standard")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === "standard"
                ? "bg-gray-900 text-white"
                : "bg-gray-100 hover:bg-gray-200/70 text-gray-600"
            }`}
          >
            <PieChart className="w-3.5 h-3.5" />
            <span>절약 기준표</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("magazine")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === "magazine"
                ? "bg-gray-900 text-white"
                : "bg-gray-100 hover:bg-gray-200/70 text-gray-600"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>절약 매거진 ({FIXNOTE_SEO_ARTICLES.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: 사용법 */}
      {activeTab === "guide" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3.5">
            <h3 className="text-sm font-bold text-gray-900">
              3단계로 끝내는 고정비 관리
            </h3>

            <div className="space-y-3">
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200/70 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-gray-900 text-white font-bold text-xs flex items-center justify-center">
                    1
                  </span>
                  <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-blue-600" />
                    <span>고정비 빠르게 등록하기</span>
                  </h4>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  OTT, 통신비, 아파트 관리비, 보험, 대출 등 자주 쓰는 항목을 프리셋으로 선택해 금액과 결제일만 확인하면 등록됩니다.
                </p>
                <button
                  type="button"
                  onClick={onOpenAddModal}
                  className="w-full py-2 px-3 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  고정비 추가하기
                </button>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200/70 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-gray-900 text-white font-bold text-xs flex items-center justify-center">
                    2
                  </span>
                  <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span>결제일 달력 &amp; D-Day 확인</span>
                  </h4>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  매월 며칠에 얼마가 빠져나가는지 달력으로 확인해 통장 잔고 부족이나 연체를 미리 방지합니다.
                </p>
                <button
                  type="button"
                  onClick={onGoToCalendar}
                  className="w-full py-2 px-3 bg-white hover:bg-gray-100 text-gray-900 border border-gray-200 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  결제일 달력 보기
                </button>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200/70 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-gray-900 text-white font-bold text-xs flex items-center justify-center">
                    3
                  </span>
                  <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                    <TrendingDown className="w-4 h-4 text-blue-600" />
                    <span>중복 구독 감지 &amp; 절약 계산</span>
                  </h4>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  겹치는 스트리밍·쇼핑 구독을 자동 감지하고 1분 해지 링크와 알뜰폰·대환대출 절감액을 확인하세요.
                </p>
                <button
                  type="button"
                  onClick={onGoToDiet}
                  className="w-full py-2 px-3 bg-white hover:bg-gray-100 text-gray-900 border border-gray-200 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  절약 계산기 열기
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between space-y-3">
              <div>
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-2.5">
                  <AlertTriangle className="w-4.5 h-4.5" />
                </div>
                <h3 className="text-sm font-bold text-gray-900 mb-1">중복 구독 감지기</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  같은 분야의 유료 구독이 2개 이상이면 자동으로 찾아내 월 지출액을 알려드립니다.
                </p>
              </div>
              <button
                type="button"
                onClick={onGoToDiet}
                className="w-full py-2 px-3 rounded-xl bg-gray-100 hover:bg-gray-200/70 text-gray-900 font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <span>중복 구독 확인</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between space-y-3">
              <div>
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-2.5">
                  <LogOut className="w-4.5 h-4.5" />
                </div>
                <h3 className="text-sm font-bold text-gray-900 mb-1">구독 1분 해지 링크</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  찾기 힘든 서비스별 해지 페이지 바로가기와 단계별 안내를 제공합니다.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenCancelGuide}
                className="w-full py-2 px-3 rounded-xl bg-gray-100 hover:bg-gray-200/70 text-gray-900 font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <span>해지 가이드 열기</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FAQ */}
      {activeTab === "faq" && (
        <div className="space-y-3.5">
          <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="궁금한 내용 검색 (해지, 백업, 무료, 알뜰폰...)"
                className="w-full pl-10 pr-12 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 text-gray-900 placeholder:text-gray-400 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-900 cursor-pointer"
                >
                  지우기
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs">
              {[
                { id: "all", label: `전체 (${faqList.length})` },
                { id: "start", label: "시작 & 보안", icon: ShieldCheck },
                { id: "diet", label: "구독 & 절약", icon: TrendingDown },
                { id: "backup", label: "백업", icon: Download },
                { id: "tips", label: "사용 팁" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedFaqCategory(cat.id as FaqCategory)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 ${
                    selectedFaqCategory === cat.id
                      ? "bg-gray-900 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200/70"
                  }`}
                >
                  {cat.icon && <cat.icon className="w-3.5 h-3.5 shrink-0" />}
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {filteredFaqs.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-gray-200/80 text-gray-400">
                <HelpCircle className="w-7 h-7 text-gray-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-gray-600">검색 결과가 없습니다.</p>
              </div>
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = !!openFaqIds[faq.id];
                return (
                  <div
                    key={faq.id}
                    className="bg-white rounded-xl border border-gray-200/80 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(faq.id)}
                      className="w-full p-4 text-left flex items-start justify-between gap-3 cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <span className="text-blue-600 font-bold text-sm shrink-0">Q.</span>
                        <h4 className="text-xs sm:text-sm font-bold text-gray-900 leading-snug">
                          {faq.question}
                        </h4>
                      </div>
                      <div className="p-0.5 text-gray-400 shrink-0">
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-gray-700" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 pt-2 border-t border-gray-100 bg-gray-50/70">
                        <div className="flex items-start gap-2">
                          <span className="text-gray-400 font-bold text-sm shrink-0">A.</span>
                          <div className="flex-1 min-w-0">{faq.answer}</div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 3: 절약 기준표 */}
      {activeTab === "standard" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-2">
            <span className="text-xs font-semibold text-blue-600 block">권장 지출 비율</span>
            <h3 className="text-base font-bold text-gray-900">
              소득 대비 적정 고정비 가이드
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              건강한 가계의 고정비 지출 상한선은 <strong className="text-gray-900">세후 월소득의 20~25% 이내</strong>(주거 대출 포함 시 최대 30% 이하)입니다.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-gray-500 shrink-0" />
              <span>6대 고정비 영역별 절약 포인트</span>
            </h3>

            <div className="space-y-2.5 text-xs">
              {[
                {
                  category: "디지털 & 구독",
                  items: "넷플릭스, 유튜브, 쿠팡, 디즈니+",
                  saving: "연 20~35만 원",
                  tip: "동일 분야 1개만 유지하고 안 보는 구독은 일시 정지",
                },
                {
                  category: "통신 & 방송",
                  items: "스마트폰 요금제, 인터넷+IPTV",
                  saving: "연 50~75만 원",
                  tip: "통신 3사(8만 원) ➔ 알뜰폰(1.9만 원) 번호이동",
                },
                {
                  category: "주거 & 공과금",
                  items: "아파트 관리비, 전기세, 난방비",
                  saving: "연 15~30만 원",
                  tip: "관리비 할인 제휴카드 자동이체 청구할인 활용",
                },
                {
                  category: "보험 & 렌탈",
                  items: "실손보험, 정수기, 암보험",
                  saving: "연 30~50만 원",
                  tip: "중복 특약 정리 및 제휴카드 렌탈료 할인 적용",
                },
                {
                  category: "대출 & 금융",
                  items: "주택담보대출, 전세대출, 신용대출",
                  saving: "연 100만 원+",
                  tip: "대환대출 비교 서비스로 0.5~1.0%p 금리 인하",
                },
                {
                  category: "자동차 & 모빌리티",
                  items: "장기렌터카, 차량할부, 자동차보험",
                  saving: "연 20~40만 원",
                  tip: "다이렉트 자동차보험 비교 + 마일리지 특약 환급",
                },
              ].map((row, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-gray-200/80 bg-gray-50/70 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-gray-900">{row.category}</span>
                    <span className="font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md tabular-nums">
                      {row.saving}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-500">{row.items}</div>
                  <div className="text-[11px] pt-1.5 border-t border-gray-200/70 text-gray-700 flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{row.tip}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 절약 매거진 */}
      {activeTab === "magazine" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-gray-500" />
                <span>고정비 절약 매거진</span>
              </h3>
              <span className="text-[11px] text-gray-400">실무 가이드</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {FIXNOTE_SEO_ARTICLES.map((art) => {
                const isSelected = art.id === selectedArticleId;
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => {
                      setSelectedArticleId(art.id);
                      onSelectArticleSlug?.(art.slug);
                      trackEvent("guide_article_select", { slug: art.slug });
                    }}
                    className={`p-3 rounded-xl text-left transition-colors border cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? "bg-blue-50/70 border-blue-500 text-gray-900"
                        : "bg-gray-50/70 border-gray-200/80 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5 mb-1">
                        <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-white border border-gray-200 text-gray-700 whitespace-nowrap truncate">
                          {art.category}
                        </span>
                        <span className="text-[10px] text-gray-400 shrink-0 whitespace-nowrap">{art.readTime}</span>
                      </div>
                      <h4 className="text-xs font-bold text-gray-900 line-clamp-2 leading-snug">{art.title}</h4>
                    </div>
                    <span className="text-[10px] text-gray-400 mt-2 block tabular-nums">{art.date}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {(() => {
            const currentArt =
              FIXNOTE_SEO_ARTICLES.find((a) => a.id === selectedArticleId) ||
              FIXNOTE_SEO_ARTICLES[0];

            return (
              <div className="space-y-3">
                <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                    <span className="font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
                      {currentArt.category}
                    </span>
                    <span className="tabular-nums">{currentArt.date}</span>
                    <span>·</span>
                    <span>{currentArt.author}</span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 tracking-tight leading-snug">
                    {currentArt.title}
                  </h3>

                  <p className="text-gray-600 text-xs sm:text-sm leading-relaxed bg-gray-50 p-3.5 rounded-xl border border-gray-200/70">
                    {currentArt.summary}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {currentArt.tags.map((t) => (
                      <span key={t} className="text-[11px] px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {currentArt.content.map((sec, idx) => (
                    <div key={idx} className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-2">
                      <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>{sec.heading}</span>
                      </h4>
                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed whitespace-pre-line pl-6">
                        {sec.body}
                      </p>
                    </div>
                  ))}
                </div>

                {currentArt.faqs.length > 0 && (
                  <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-2.5">
                    <h4 className="text-sm font-bold text-gray-900 flex items-center gap-1.5 mb-1">
                      <HelpCircle className="w-4 h-4 text-gray-500 shrink-0" />
                      <span>관련 FAQ</span>
                    </h4>
                    {currentArt.faqs.map((faq, idx) => (
                      <div key={idx} className="border border-gray-200/80 rounded-xl overflow-hidden bg-gray-50/50">
                        <button
                          type="button"
                          onClick={() => setOpenArticleFaq(openArticleFaq === idx ? null : idx)}
                          className="w-full text-left p-3.5 font-semibold text-xs sm:text-sm text-gray-900 flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <span className="flex items-center gap-1.5">
                            <span className="text-blue-600 font-bold">Q.</span>
                            {faq.q}
                          </span>
                          {openArticleFaq === idx ? (
                            <ChevronUp className="w-4 h-4 text-gray-500 shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-500 shrink-0" />
                          )}
                        </button>
                        {openArticleFaq === idx && (
                          <div className="px-4 pb-3.5 pt-2 text-xs text-gray-600 border-t border-gray-200/70 bg-white">
                            <p className="leading-relaxed">{faq.a}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-gray-900">
                      우리 집 고정비는 얼마나 줄일 수 있을까요?
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      알뜰폰 전환과 대환대출 절감액을 10초 만에 계산해 보세요.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      trackEvent("guide_to_diet_cta", { slug: currentArt.slug });
                      onGoToDiet();
                    }}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                  >
                    <TrendingDown className="w-3.5 h-3.5" />
                    <span>내 고정비 절약액 바로 계산하기</span>
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
