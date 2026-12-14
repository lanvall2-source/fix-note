import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const templatePath = path.join(distDir, 'index.html');
const articlesPath = path.join(rootDir, 'src', 'data', 'seoArticlesData.json');

const BASE_URL = 'https://fix-note-alpha.vercel.app';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, '&#39;');
}

if (!fs.existsSync(templatePath)) {
  console.error('Missing dist/index.html. Run vite build first.');
  process.exit(1);
}

const templateHtml = fs.readFileSync(templatePath, 'utf8');
const articles = JSON.parse(fs.readFileSync(articlesPath, 'utf8'));

function buildPageHtml({
  routePath,
  title,
  description,
  keywords,
  ogType = 'website',
  jsonLdScripts = [],
  noscriptHtml,
}) {
  const fullUrl = `${BASE_URL}${routePath}`;
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeAttr(description);
  const safeUrl = escapeAttr(fullUrl);

  let html = templateHtml;

  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${safeUrl}" />`
  );
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta name="title" content="[^"]*"\s*\/>/,
    `<meta name="title" content="${escapeAttr(title)}" />`
  );
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/>/,
    `<meta name="description" content="${safeDesc}" />`
  );
  if (keywords) {
    html = html.replace(
      /<meta name="keywords" content="[^"]*"\s*\/>/,
      `<meta name="keywords" content="${escapeAttr(keywords)}" />`
    );
  }

  html = html.replace(
    /<meta property="og:type" content="[^"]*"\s*\/>/,
    `<meta property="og:type" content="${escapeAttr(ogType)}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${safeUrl}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeAttr(title)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${safeDesc}" />`
  );

  html = html.replace(
    /<meta name="twitter:url" content="[^"]*"\s*\/>/,
    `<meta name="twitter:url" content="${safeUrl}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );

  if (jsonLdScripts.length > 0) {
    const ldBlocks = jsonLdScripts
      .map((obj) => `    <script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n    </script>`)
      .join('\n');
    html = html.replace('  </head>', `${ldBlocks}\n  </head>`);
  }

  if (noscriptHtml) {
    html = html.replace(
      /<noscript>[\s\S]*?<\/noscript>/,
      `<noscript>\n${noscriptHtml}\n    </noscript>`
    );
  }

  return html;
}

function writeRoutePage(routePath, html) {
  const relDir = routePath.replace(/^\//, '');
  const outDir = path.join(distDir, relDir);
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'index.html');
  fs.writeFileSync(outFile, html, 'utf8');
  return outFile;
}

const commonNav = `
      <nav aria-label="고정비노트 주요 기능">
        <ul>
          <li><a href="/">월간 고정비 대시보드</a></li>
          <li><a href="/calendar">결제일 D-Day 달력</a></li>
          <li><a href="/diet">알뜰폰·대환대출 절약 계산기</a></li>
          <li><a href="/guide">고정비 절약 매거진 및 FAQ</a></li>
        </ul>
      </nav>`;

const routes = [
  {
    routePath: '/calendar',
    title: '고정비 결제일 달력 & D-Day 관리｜고정비노트 (FixNote)',
    description:
      '매월 빠져나가는 구독료·통신비·아파트 관리비·보험료·대출이자 결제일을 한눈에 확인해 잔고 부족과 연체를 미리 예방하세요.',
    keywords: '고정비달력, 결제일달력, 구독결제일, 자동이체일정, 고정비관리',
    jsonLdScripts: [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '고정비노트', item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: '결제일 달력', item: `${BASE_URL}/calendar` },
        ],
      },
    ],
    noscriptHtml: `      <header>
        <h1>고정비 결제일 달력 &amp; D-Day 관리｜고정비노트</h1>
        <p>매월 날짜별 고정 지출 일정을 7열 달력으로 한눈에 확인하고 D-3 결제 알림을 미리 대비하세요.</p>
      </header>
      <main>${commonNav}
      </main>`,
  },
  {
    routePath: '/diet',
    title: '통신비 알뜰폰·대환대출 절약 계산기 & 중복 구독 점검｜고정비노트 (FixNote)',
    description:
      '알뜰폰 번호이동과 대환대출 금리 인하 시 연간 예상 절약액을 즉시 계산하고, 겹치는 OTT·쇼핑 구독과 1분 해지 가이드를 확인하세요.',
    keywords: '알뜰폰절약계산기, 대환대출이자계산기, 중복구독점검, 고정비다이어트, 구독해지',
    jsonLdScripts: [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '고정비노트', item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: '고정비 절약 계산기', item: `${BASE_URL}/diet` },
        ],
      },
    ],
    noscriptHtml: `      <header>
        <h1>통신비 알뜰폰·대환대출 절약 계산기｜고정비노트</h1>
        <p>통신 3사 요금제에서 알뜰폰 전환 시 절약액, 대출 금리 0.6%p 인하 시 연간 절약 이자, 중복 OTT 구독 진단 결과를 바로 계산합니다.</p>
      </header>
      <main>${commonNav}
      </main>`,
  },
  {
    routePath: '/guide',
    title: '고정비 절약 매거진·사용법 & FAQ｜고정비노트 (FixNote)',
    description:
      '고정비노트 3단계 활용법, 자주 묻는 질문(FAQ), 적정 고정비 기준표와 알뜰폰·구독 해지·금리인하요구권 가이드를 확인하세요.',
    keywords: '고정비절약방법, 알뜰폰번호이동, OTT구독해지, 금리인하요구권, 고정비노트사용법',
    jsonLdScripts: [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '고정비노트', item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: '이용방법 및 절약 매거진', item: `${BASE_URL}/guide` },
        ],
      },
    ],
    noscriptHtml: `      <header>
        <h1>고정비 절약 매거진·사용법 &amp; FAQ｜고정비노트</h1>
        <p>회원가입·인증서 연동 없이 브라우저에만 보관되는 고정비노트 활용법과 절약 실무 가이드를 모았습니다.</p>
      </header>
      <main>
        <section>
          <h2>절약 매거진 글 목록</h2>
          <ul>
${articles
  .map((a) => `            <li><a href="/guide/${escapeAttr(a.slug)}">${escapeHtml(a.title)}</a></li>`)
  .join('\n')}
          </ul>
        </section>${commonNav}
      </main>`,
  },
];

for (const art of articles) {
  const routePath = `/guide/${art.slug}`;
  routes.push({
    routePath,
    title: `${art.title}｜고정비노트 (FixNote)`,
    description: art.summary,
    keywords: [...art.tags, '고정비노트', 'FixNote'].join(', '),
    ogType: 'article',
    jsonLdScripts: [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '고정비노트', item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: '절약 매거진', item: `${BASE_URL}/guide` },
          { '@type': 'ListItem', position: 3, name: art.title, item: `${BASE_URL}${routePath}` },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: art.title,
        description: art.summary,
        datePublished: art.date,
        dateModified: '2026-12-14',
        author: { '@type': 'Organization', name: art.author },
        publisher: { '@type': 'Organization', name: '고정비노트 (FixNote)' },
        mainEntityOfPage: `${BASE_URL}${routePath}`,
      },
      ...(art.faqs?.length
        ? [
            {
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: art.faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            },
          ]
        : []),
    ],
    noscriptHtml: `      <header>
        <h1>${escapeHtml(art.title)}</h1>
        <p>${escapeHtml(art.summary)}</p>
      </header>
      <main>
        ${art.content
          .map(
            (sec) => `        <section>
          <h2>${escapeHtml(sec.heading)}</h2>
          <p>${escapeHtml(sec.body)}</p>
        </section>`
          )
          .join('\n')}${commonNav}
      </main>`,
  });
}

const generatedFiles = [];
for (const route of routes) {
  const html = buildPageHtml(route);
  const outFile = writeRoutePage(route.routePath, html);
  generatedFiles.push(path.relative(rootDir, outFile));
}

console.log(`Generated ${generatedFiles.length} SEO prerendered pages:`);
for (const f of generatedFiles) {
  console.log(` - ${f}`);
}
