import { CategoryMeta, CategoryType } from '../types';

export const CATEGORIES: Record<CategoryType, CategoryMeta> = {
  digital: {
    id: 'digital',
    label: '디지털 & 구독',
    shortLabel: '구독',
    icon: 'Tv',
    color: '#6366F1',
    bgColor: 'bg-indigo-50 text-indigo-700',
    borderColor: 'border-indigo-200',
    textColor: 'text-indigo-600',
    description: 'OTT, 음악, AI, 클라우드, 쇼핑 멤버십'
  },
  telecom: {
    id: 'telecom',
    label: '통신 & 방송',
    shortLabel: '통신',
    icon: 'Smartphone',
    color: '#2563EB',
    bgColor: 'bg-blue-50 text-blue-700',
    borderColor: 'border-blue-200',
    textColor: 'text-blue-600',
    description: '스마트폰 요금제, 인터넷, IPTV, 결합상품'
  },
  housing: {
    id: 'housing',
    label: '주거 & 공과금',
    shortLabel: '주거',
    icon: 'Home',
    color: '#0D9488',
    bgColor: 'bg-teal-50 text-teal-700',
    borderColor: 'border-teal-200',
    textColor: 'text-teal-600',
    description: '아파트/원룸 관리비, 도시가스, 전기, 수도'
  },
  insurance: {
    id: 'insurance',
    label: '보험',
    shortLabel: '보험',
    icon: 'Shield',
    color: '#D97706',
    bgColor: 'bg-amber-50 text-amber-700',
    borderColor: 'border-amber-200',
    textColor: 'text-amber-600',
    description: '실손의료비, 암/건강종합, 운전자, 자동차보험'
  },
  vehicle: {
    id: 'vehicle',
    label: '자동차 & 모빌리티',
    shortLabel: '차량',
    icon: 'Car',
    color: '#E11D48',
    bgColor: 'bg-rose-50 text-rose-700',
    borderColor: 'border-rose-200',
    textColor: 'text-rose-600',
    description: '장기렌트, 오토리스, 차량할부, 정기주차'
  },
  finance: {
    id: 'finance',
    label: '대출 & 금융',
    shortLabel: '대출',
    icon: 'Landmark',
    color: '#475569',
    bgColor: 'bg-slate-100 text-slate-700',
    borderColor: 'border-slate-200',
    textColor: 'text-slate-600',
    description: '주택담보대출, 전세대출, 신용대출, 렌탈'
  }
};

export const CATEGORY_LIST = Object.values(CATEGORIES);
