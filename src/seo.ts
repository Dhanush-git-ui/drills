import { PRODUCTS } from '@/data/products';

export const SITE_URL = 'https://psrs-rockdrills.in';
const SITE_NAME = 'PSRS Rock Drills';

export interface PageSeo {
  /** Address with a trailing slash, which is how a static host serves a folder's index.html. */
  path: string;
  title: string;
  description: string;
  image: string;
  noindex?: boolean;
}

const DEFAULT_IMAGE = '/images/products/crawler_drill_rig.png';

const PAGES: PageSeo[] = [
  {
    path: '/',
    title: 'PSRS Rock Drills | Rock Drill Manufacturer in Hyderabad',
    description:
      "Official website of PSRS Rock Drills (PSR'S Rock Drills), Balanagar, Hyderabad. Wagon drills, crawler drills, water well rigs, pneumatic rock drills, air motors and spare parts.",
    image: DEFAULT_IMAGE,
  },
  {
    path: '/products/',
    title: 'Rock Drills, Wagon Drills & Spare Parts | PSRS Rock Drills',
    description:
      'Browse crawler drills, pneumatic wagon drills, water well rigs, Airtech rotation motors, DTH hammers, button bits and spare parts from PSRS Rock Drills, Hyderabad.',
    image: DEFAULT_IMAGE,
  },
  {
    path: '/about/',
    title: 'About PSRS Rock Drills | Drilling Equipment, Hyderabad',
    description:
      'Learn about PSRS Rock Drills, a manufacturer of rock drilling machines, air motors and drilling spares based in IDA Balanagar, Hyderabad, Telangana.',
    image: '/images/products/factory_plant.png',
  },
  {
    path: '/contact/',
    title: 'Contact PSRS Rock Drills | IDA Balanagar, Hyderabad',
    description:
      'Call, WhatsApp or visit PSRS Rock Drills at A-13, IDA, Balanagar, Hyderabad, Telangana 500037 for drilling machines, spare parts and service.',
    image: DEFAULT_IMAGE,
  },
  {
    path: '/quote/',
    title: 'Request a Quote for Rock Drills & Spares | PSRS Rock Drills',
    description:
      'Request a price for wagon drills, crawler drills, rotation motors and drilling spare parts from PSRS Rock Drills, Hyderabad.',
    image: DEFAULT_IMAGE,
  },
  {
    path: '/brochure/',
    title: 'Company Brochure | PSRS Rock Drills',
    description:
      'View or download the PSRS Rock Drills brochure covering drilling rigs, air motors, drilling tools and spare parts.',
    image: DEFAULT_IMAGE,
  },
  {
    path: '/inventory/',
    title: 'Inventory | PSRS Rock Drills',
    description: 'Stock lookup for PSRS Rock Drills parts.',
    image: DEFAULT_IMAGE,
    noindex: true,
  },
];

const PRODUCT_PAGES: PageSeo[] = PRODUCTS.map((p) => ({
  path: `/products/${p.categorySlug}/${p.slug}/`,
  title: `${p.name} | PSRS Rock Drills`,
  description: `${p.description} Request a quote from PSRS Rock Drills, Balanagar, Hyderabad.`,
  image: p.imageUrl,
}));

export const ALL_PAGES: PageSeo[] = [...PAGES, ...PRODUCT_PAGES];

export function withSlash(pathname: string): string {
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

export function getSeo(pathname: string): PageSeo {
  const path = withSlash(pathname);
  return (
    ALL_PAGES.find((page) => page.path === path) ?? {
      path,
      title: SITE_NAME,
      description: PAGES[0].description,
      image: DEFAULT_IMAGE,
      noindex: true,
    }
  );
}

function structuredData(page: PageSeo): object[] {
  if (page.path === '/') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        alternateName: ["PSR'S Rock Drills", 'psrs-rockdrills.in'],
        url: `${SITE_URL}/`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        '@id': `${SITE_URL}/#business`,
        name: SITE_NAME,
        alternateName: "PSR'S Rock Drills",
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/images/logo-red.png`,
        image: SITE_URL + DEFAULT_IMAGE,
        telephone: '+919666316818',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'A-13, IDA, Balanagar',
          addressLocality: 'Hyderabad',
          addressRegion: 'Telangana',
          postalCode: '500037',
          addressCountry: 'IN',
        },
      },
    ];
  }
  if (page.path.startsWith('/products/') && page.path !== '/products/') {
    const crumbs = [
      ['Home', '/'],
      ['Products', '/products/'],
      [page.title.split(' | ')[0], page.path],
    ];
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map(([name, path], i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name,
          item: SITE_URL + path,
        })),
      },
    ];
  }
  return [];
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Head tags written into each page's HTML file at build time. */
export function renderHead(page: PageSeo): string {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const url = SITE_URL + page.path;
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...(page.noindex ? ['<meta name="robots" content="noindex" />'] : []),
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${escapeHtml(SITE_URL + encodeURI(page.image))}" />`,
    ...structuredData(page).map(
      (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`,
    ),
  ].join('\n    ');
}

export function renderSitemap(): string {
  const urls = ALL_PAGES.filter((page) => !page.noindex)
    .map((page) => `  <url><loc>${SITE_URL}${page.path}</loc></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** Keeps the head right when a visitor moves between pages without a reload. */
export function applySeo(pathname: string) {
  const page = getSeo(pathname);
  document.title = page.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', page.description);
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', SITE_URL + page.path);
  const robots = document.querySelector('meta[name="robots"]');
  if (!page.noindex) {
    robots?.remove();
  } else if (!robots) {
    const tag = document.createElement('meta');
    tag.name = 'robots';
    tag.content = 'noindex';
    document.head.append(tag);
  }
}
