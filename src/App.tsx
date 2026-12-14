import React, { useState, useEffect } from 'react';
import { ExpenseItem, CategoryType, PresetItem, UserSettings } from './types';
import {
  loadExpenseItems, saveExpenseItems, loadUserSettings, saveUserSettings,
  checkIsDemoData, INITIAL_DEMO_ITEMS
} from './utils/storage';
import { calculateDDay } from './utils/formatters';
import { isTossApp } from './utils/env';
import { trackPageView, trackEvent } from './lib/ga4';
import { FIXNOTE_SEO_ARTICLES } from './data/seoArticles';
import { Header } from './components/Header';
import { BottomNav, NavTab } from './components/BottomNav';
import { DashboardView } from './components/DashboardView';
import { CalendarTimelineView } from './components/CalendarTimelineView';
import { DietSavingsView } from './components/DietSavingsView';
import { ItemsListView } from './components/ItemsListView';
import { ExpenseModal } from './components/ExpenseModal';
import { SettingsModal } from './components/SettingsModal';
import { PwaInstallModal } from './components/PwaInstallModal';
import { CancelGuideModal } from './components/CancelGuideModal';
import { DemoBanner } from './components/DemoBanner';
import { OnboardingEmptyState } from './components/OnboardingEmptyState';
import { GuideAndFaqPanel } from './components/guide/GuideAndFaqPanel';
import { QuickHelpModal } from './components/common/QuickHelpModal';

const BASE_SITE_URL = 'https://fix-note-alpha.vercel.app';

const ROUTE_SEO_META: Record<NavTab, { title: string; description: string }> = {
  dashboard: {
    title: '고정비노트 (FixNote) - 숨은 고정비 & 구독·통신·관리비·보험·대출 통합 관리기',
    description:
      '숨만 쉬어도 매달 나가는 내 돈 얼마인지 아시나요? OTT 구독부터 통신비, 아파트 관리비, 실비보험, 자동차 렌트/리스, 주택담보대출까지 로그인 없이 10초 만에 정리하는 초경량 스마트 고정비 달력 & 절약 계산기.',
  },
  calendar: {
    title: '고정비 결제일 달력 & D-Day 관리｜고정비노트 (FixNote)',
    description:
      '매월 빠져나가는 구독료·통신비·관리비·보험료·대출이자 결제일을 한눈에 확인해 잔고 부족과 연체를 미리 예방하세요.',
  },
  diet: {
    title: '통신비 알뜰폰·대환대출 절약 계산기 & 중복 구독 점검｜고정비노트 (FixNote)',
    description:
      '알뜰폰 번호이동과 대환대출 금리 인하 시 연간 예상 절약액을 즉시 계산하고, 겹치는 OTT·쇼핑 구독과 1분 해지 가이드를 확인하세요.',
  },
  items: {
    title: '내 고정 지출 전체 목록 관리｜고정비노트 (FixNote)',
    description:
      '등록한 6대 생활 고정비 항목을 카테고리별로 필터링하고 활성/일시정지 및 금액을 간편하게 관리하세요.',
  },
  guide: {
    title: '고정비 절약 매거진·사용법 & FAQ｜고정비노트 (FixNote)',
    description:
      '고정비노트 3단계 활용법, 자주 묻는 질문(FAQ), 소득 대비 적정 고정비 기준표와 알뜰폰·구독 해지·금리인하요구권 가이드를 확인하세요.',
  },
};

export function App() {
  const [items, setItems] = useState<ExpenseItem[]>(() => loadExpenseItems());
  const [settings, setSettings] = useState<UserSettings>(() => loadUserSettings());
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [selectedArticleSlug, setSelectedArticleSlug] = useState<string | null>(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<CategoryType | 'all'>('all');

  // 모달 상태
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ExpenseItem | null>(null);
  const [presetForModal, setPresetForModal] = useState<PresetItem | null>(null);
  const [initialPayDayForModal, setInitialPayDayForModal] = useState<number | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPwaModalOpen, setIsPwaModalOpen] = useState(false);
  const [isCancelGuideOpen, setIsCancelGuideOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [cancelGuideServiceId, setCancelGuideServiceId] = useState<string | undefined>(undefined);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  // 현재 데이터가 데모(체험) 데이터인지 여부
  const isDemo = checkIsDemoData(items);
  const inToss = isTossApp();

  // URL 해시 및 클린 경로 동기화 (/calendar, /diet, /items, /guide, /guide/:slug, #...)
  useEffect(() => {
    const syncRoute = () => {
      const hash = window.location.hash.replace('#', '');
      const segments = window.location.pathname.replace(/^\//, '').split('/').filter(Boolean);
      const pathRoot = segments[0] || '';
      const target = hash || pathRoot;

      if (target === 'guide' || target === 'faq') {
        setCurrentTab('guide');
        const subSlug = pathRoot === 'guide' ? segments[1] : undefined;
        const matchedArticle = subSlug
          ? FIXNOTE_SEO_ARTICLES.find((art) => art.slug === subSlug || art.id === subSlug)
          : undefined;
        setSelectedArticleSlug(matchedArticle ? matchedArticle.slug : null);
      } else if (target === 'calendar') {
        setCurrentTab('calendar');
        setSelectedArticleSlug(null);
      } else if (target === 'diet') {
        setCurrentTab('diet');
        setSelectedArticleSlug(null);
      } else if (target === 'items') {
        setCurrentTab('items');
        setSelectedArticleSlug(null);
      } else if (target === 'dashboard' || !target) {
        setCurrentTab('dashboard');
        setSelectedArticleSlug(null);
      }
    };

    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const handleTabChange = (tab: NavTab, articleSlug?: string | null) => {
    setCurrentTab(tab);
    const nextSlug = tab === 'guide' ? (articleSlug ?? null) : null;
    setSelectedArticleSlug(nextSlug);

    if (inToss) {
      const targetHash = tab === 'dashboard' ? '' : `#${tab}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
    } else {
      const targetPath =
        tab === 'dashboard'
          ? '/'
          : tab === 'guide' && nextSlug
          ? `/guide/${nextSlug}`
          : `/${tab}`;
      if (window.location.pathname !== targetPath || window.location.hash) {
        window.history.pushState({}, '', targetPath);
      }
    }

    trackEvent('tab_switch', {
      tab,
      ...(nextSlug ? { article_slug: nextSlug } : {}),
    });
  };

  // 라우트별 동적 title / description / canonical 업데이트 & GA4 page_view 전송
  useEffect(() => {
    const matchedArticle =
      currentTab === 'guide' && selectedArticleSlug
        ? FIXNOTE_SEO_ARTICLES.find(
            (art) => art.slug === selectedArticleSlug || art.id === selectedArticleSlug
          )
        : undefined;

    const targetPath =
      currentTab === 'dashboard'
        ? '/'
        : matchedArticle
        ? `/guide/${matchedArticle.slug}`
        : `/${currentTab}`;

    const routeMeta = matchedArticle
      ? {
          title: `${matchedArticle.title}｜고정비노트 (FixNote)`,
          description: matchedArticle.summary,
        }
      : ROUTE_SEO_META[currentTab];

    document.title = routeMeta.title;

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute('content', routeMeta.description);
    }

    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) {
      canonicalLink.setAttribute('href', `${BASE_SITE_URL}${targetPath}`);
    }

    if (!inToss) {
      trackPageView(targetPath);
    }
  }, [currentTab, selectedArticleSlug, inToss]);

  // 3일 이내 다가오는 결제 건수
  const upcomingCount = items.filter(it => it.isActive && calculateDDay(it.payDay).dDay <= 3).length;

  // 로컬 스토리지 자동 저장
  useEffect(() => {
    saveExpenseItems(items);
  }, [items]);

  useEffect(() => {
    saveUserSettings(settings);
  }, [settings]);

  // PWA beforeinstallprompt 리스너
  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  // 고정비 등록/수정 핸들러
  const handleSaveItem = (item: ExpenseItem) => {
    const isEdit = items.some(it => it.id === item.id);
    setItems(prev => {
      const existsIndex = prev.findIndex(it => it.id === item.id);
      if (existsIndex >= 0) {
        const next = [...prev];
        next[existsIndex] = item;
        return next;
      }
      return [item, ...prev];
    });
    trackEvent('save_expense', {
      is_edit: isEdit,
      category: item.category,
      billing_cycle: item.billingCycle || 'monthly',
    });
    setEditingItem(null);
    setPresetForModal(null);
    setInitialPayDayForModal(null);
  };

  // 온보딩 다중 프리셋 한 번에 등록
  const handleAddMultipleItems = (newItems: ExpenseItem[]) => {
    setItems(prev => [...newItems, ...prev]);
    trackEvent('onboarding_bulk_add', { count: newItems.length });
  };

  // 삭제 핸들러
  const handleDeleteItem = (id: string) => {
    setItems(prev => prev.filter(it => it.id !== id));
  };

  // 활성/일시정지 토글 핸들러
  const handleToggleActive = (id: string) => {
    setItems(prev => prev.map(it => {
      if (it.id === id) {
        return { ...it, isActive: !it.isActive, updatedAt: new Date().toISOString() };
      }
      return it;
    }));
  };

  // 수정 열기
  const handleOpenEdit = (item: ExpenseItem) => {
    setEditingItem(item);
    setPresetForModal(null);
    setInitialPayDayForModal(null);
    setIsExpenseModalOpen(true);
  };

  // 프리셋으로 추가 모달 열기
  const handleOpenAddWithPreset = (preset: PresetItem) => {
    setEditingItem(null);
    setPresetForModal(preset);
    setInitialPayDayForModal(null);
    setIsExpenseModalOpen(true);
    trackEvent('add_preset_click', {
      preset_name: preset.name,
      category: preset.category,
    });
  };

  // 특정 결제일로 추가 모달 열기
  const handleOpenAddWithPayDay = (payDay: number) => {
    setEditingItem(null);
    setPresetForModal(null);
    setInitialPayDayForModal(payDay);
    setIsExpenseModalOpen(true);
  };

  // 일반 추가 모달 열기
  const handleOpenAdd = () => {
    setEditingItem(null);
    setPresetForModal(null);
    setInitialPayDayForModal(null);
    setIsExpenseModalOpen(true);
  };

  // 해지 가이드 열기
  const handleOpenCancelGuide = (serviceId?: string) => {
    setCancelGuideServiceId(serviceId);
    setIsCancelGuideOpen(true);
    trackEvent('open_cancel_guide', {
      service_id: serviceId || 'all',
    });
  };

  // 대시보드에서 카테고리 클릭 시 목록 탭으로 이동 & 필터 적용
  const handleSelectCategoryFilterFromDashboard = (cat: CategoryType) => {
    setSelectedCategoryFilter(cat);
    handleTabChange('items');
  };

  // 데이터 복원
  const handleRestoreData = (newItems: ExpenseItem[], newSettings: UserSettings) => {
    setItems(newItems);
    setSettings(newSettings);
  };

  // 예시 데이터 모두 지우기
  const handleClearAll = () => {
    setItems([]);
  };

  // 예시 데이터 불러오기
  const handleLoadDemoData = () => {
    setItems(INITIAL_DEMO_ITEMS);
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-gray-900 flex flex-col font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* 상단 고정 헤더 */}
      <Header
        onOpenAddModal={handleOpenAdd}
        onOpenSettingsModal={() => setIsSettingsOpen(true)}
        onOpenPwaModal={() => setIsPwaModalOpen(true)}
        onOpenHelpModal={() => setIsHelpModalOpen(true)}
        onLogoClick={() => handleTabChange('dashboard')}
        itemCount={items.length}
      />

      {/* 예시 데이터 둘러보기 모드 배너 */}
      {isDemo && (
        <DemoBanner
          onClearDemoData={handleClearAll}
          onOpenAddModal={handleOpenAdd}
        />
      )}

      {/* 메인 컨텐츠 영역 */}
      <main className="flex-1 max-w-xl w-full mx-auto px-4 pt-4 pb-12">
        {currentTab === 'dashboard' && (
          items.length === 0 ? (
            <OnboardingEmptyState
              onOpenAddModal={handleOpenAdd}
              onOpenAddWithPreset={handleOpenAddWithPreset}
              onAddMultipleItems={handleAddMultipleItems}
              onLoadDemoData={handleLoadDemoData}
            />
          ) : (
            <DashboardView
              items={items}
              settings={settings}
              onOpenAddModalWithPreset={handleOpenAddWithPreset}
              onOpenAddModal={handleOpenAdd}
              onSelectCategoryFilter={handleSelectCategoryFilterFromDashboard}
              onGoToDietTab={() => handleTabChange('diet')}
              onEditItem={handleOpenEdit}
              onOpenCancelGuide={handleOpenCancelGuide}
            />
          )
        )}

        {currentTab === 'calendar' && (
          items.length === 0 ? (
            <div className="py-14 text-center space-y-3 bg-white rounded-2xl p-6 border border-gray-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <p className="text-sm font-semibold text-gray-900">등록된 고정비 일정이 없습니다</p>
              <p className="text-xs text-gray-500">고정비를 등록하면 매달 결제일 달력에 자동으로 표시됩니다.</p>
              <div className="pt-2 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenAdd}
                  className="bg-gray-900 hover:bg-gray-800 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  고정비 등록하기
                </button>
                <button
                  type="button"
                  onClick={handleLoadDemoData}
                  className="bg-white hover:bg-gray-50 text-gray-700 font-medium text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 transition-colors cursor-pointer"
                >
                  예시로 체험하기
                </button>
              </div>
            </div>
          ) : (
            <CalendarTimelineView
              items={items}
              settings={settings}
              onEditItem={handleOpenEdit}
              onOpenAddModalWithPayDay={handleOpenAddWithPayDay}
            />
          )
        )}

        {currentTab === 'diet' && (
          <DietSavingsView
            items={items}
            onOpenCancelGuide={handleOpenCancelGuide}
          />
        )}

        {currentTab === 'items' && (
          <ItemsListView
            items={items}
            selectedCategoryFilter={selectedCategoryFilter}
            onSelectCategoryFilter={setSelectedCategoryFilter}
            onEditItem={handleOpenEdit}
            onDeleteItem={handleDeleteItem}
            onToggleActive={handleToggleActive}
            onOpenAddModal={handleOpenAdd}
          />
        )}

        {currentTab === 'guide' && (
          <GuideAndFaqPanel
            onOpenAddModal={handleOpenAdd}
            onGoToCalendar={() => handleTabChange('calendar')}
            onGoToDiet={() => handleTabChange('diet')}
            onOpenCancelGuide={handleOpenCancelGuide}
            onOpenSettingsModal={() => setIsSettingsOpen(true)}
            initialArticleSlug={selectedArticleSlug}
            onSelectArticleSlug={(slug) => handleTabChange('guide', slug)}
          />
        )}
      </main>

      {/* 하단 푸터 */}
      <footer className="max-w-xl w-full mx-auto px-4 py-8 text-center text-xs text-gray-500 border-t border-gray-200 mt-4 space-y-3 pb-24">
        <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs font-medium text-gray-500">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleTabChange('dashboard');
            }}
            className={`hover:text-gray-900 transition-colors cursor-pointer ${currentTab === 'dashboard' ? 'text-gray-900 font-semibold' : ''}`}
          >
            대시보드
          </a>
          <span className="text-gray-300">·</span>
          <a
            href="/calendar"
            onClick={(e) => {
              e.preventDefault();
              handleTabChange('calendar');
            }}
            className={`hover:text-gray-900 transition-colors cursor-pointer ${currentTab === 'calendar' ? 'text-gray-900 font-semibold' : ''}`}
          >
            결제일 달력
          </a>
          <span className="text-gray-300">·</span>
          <a
            href="/diet"
            onClick={(e) => {
              e.preventDefault();
              handleTabChange('diet');
            }}
            className={`hover:text-gray-900 transition-colors cursor-pointer ${currentTab === 'diet' ? 'text-gray-900 font-semibold' : ''}`}
          >
            고정비 절약
          </a>
          <span className="text-gray-300">·</span>
          <a
            href="/items"
            onClick={(e) => {
              e.preventDefault();
              handleTabChange('items');
            }}
            className={`hover:text-gray-900 transition-colors cursor-pointer ${currentTab === 'items' ? 'text-gray-900 font-semibold' : ''}`}
          >
            전체 목록
          </a>
          <span className="text-gray-300">·</span>
          <a
            href="/guide"
            onClick={(e) => {
              e.preventDefault();
              handleTabChange('guide');
            }}
            className={`hover:text-gray-900 transition-colors cursor-pointer ${currentTab === 'guide' ? 'text-gray-900 font-semibold' : ''}`}
          >
            이용방법 &amp; FAQ
          </a>
          {!inToss && (
            <>
              <span className="text-gray-300">·</span>
              <a
                href="https://room-tetris.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-900 transition-colors cursor-pointer text-gray-500"
              >
                룸테트리스
              </a>
              <span className="text-gray-300">·</span>
              <a
                href="https://gongsu-note-326s.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-900 transition-colors cursor-pointer text-gray-500"
              >
                공수노트
              </a>
            </>
          )}
        </div>

        <div className="space-y-1 text-[11px] text-gray-500 leading-relaxed">
          <p className="font-semibold text-gray-700 text-xs">
            고정비노트 (FixNote) · 숨은 고정비 &amp; 구독·통신·관리비·보험·대출 통합 관리
          </p>
          <p>
            중복 구독 감지 | 1분 해지 가이드 | 알뜰폰·대환대출 절약 계산기 | PWA 모바일 앱 지원
          </p>
          <div className="pt-2 border-t border-gray-200/80 text-[10px] text-gray-400 space-y-0.5">
            <p>
              <strong className="text-gray-600 font-medium">서비스 운영사: 트리니티 (Trinity)</strong> | 대표자: 김성우 | 사업자등록번호: 412-11-52425
            </p>
            <p>
              사업장 소재지: 서울특별시 광진구 용마산로32길 23, 301호(중곡동, 덕산빌라) | 업태/종목: 도매 및 소매업 / 전자상거래 소매업 | 문의: lanvall2@gmail.com
            </p>
            <p>
              &copy; {new Date().getFullYear()} 트리니티 (FixNote). All rights reserved. 100% 브라우저 LocalStorage에만 보관됩니다.
            </p>
          </div>
        </div>
      </footer>

      {/* 하단 네비게이션 바 */}
      <BottomNav
        currentTab={currentTab}
        onSelectTab={handleTabChange}
        onOpenAddModal={handleOpenAdd}
        upcomingCount={upcomingCount}
      />

      {/* 1분 퀵 도움말 모달 */}
      <QuickHelpModal
        open={isHelpModalOpen}
        onClose={() => setIsHelpModalOpen(false)}
        onGoToFullGuide={() => {
          setIsHelpModalOpen(false);
          handleTabChange('guide');
        }}
      />

      {/* 등록/수정 모달 */}
      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => {
          setIsExpenseModalOpen(false);
          setEditingItem(null);
          setPresetForModal(null);
          setInitialPayDayForModal(null);
        }}
        onSave={handleSaveItem}
        editingItem={editingItem}
        initialPreset={presetForModal}
        initialPayDay={initialPayDayForModal}
      />

      {/* 환경설정 및 백업 모달 */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        items={items}
        onSaveSettings={setSettings}
        onRestoreData={handleRestoreData}
        onClearAll={handleClearAll}
      />

      {/* PWA 홈 화면 추가 모달 */}
      <PwaInstallModal
        isOpen={isPwaModalOpen}
        onClose={() => setIsPwaModalOpen(false)}
        deferredPrompt={deferredPrompt}
      />

      {/* 구독 해지 1분 가이드 모달 */}
      <CancelGuideModal
        isOpen={isCancelGuideOpen}
        onClose={() => setIsCancelGuideOpen(false)}
        initialServiceId={cancelGuideServiceId}
      />
    </div>
  );
}

export default App;
