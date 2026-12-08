import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { initGA4 } from './lib/ga4';
import { isTossApp } from './utils/env';

initGA4();

const inToss = isTossApp();

// PWA Service Worker 등록 (웹 환경 전용 — 앱인토스 WebView 캐시 충돌 방지)
if ('serviceWorker' in navigator && import.meta.env.PROD && !inToss) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.log('SW registration failed:', err);
    });
  });
}

// 구글 애드센스 스크립트 (일반 웹 전용 — 앱인토스 정책상 WebView 내 미노출)
if (typeof document !== 'undefined' && import.meta.env.PROD && !inToss) {
  const existingAdSense = document.querySelector('script[src*="pagead2.googlesyndication.com"]');
  if (!existingAdSense) {
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6673811107062081';
    script.crossOrigin = 'anonymous';
    document.head.appendChild(script);
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
