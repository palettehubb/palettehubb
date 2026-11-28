import type { Metadata } from 'next';
import './globals.css';
import Providers from '@/components/Providers';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import {
  SITE_METADATA,
  SITE_URL,
  getOrganizationSchema,
  getWebSiteSchema,
} from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'PALETTE HUB | Official Website',
    template: `%s | ${SITE_METADATA.name}`,
  },
  description:
    'Welcome to PALETTE HUB – Explore our products, discover our collections and shop with us. Visit our official website.',
  keywords: SITE_METADATA.keywords,
  applicationName: SITE_METADATA.name,
  authors: [{ name: SITE_METADATA.name, url: SITE_URL }],
  creator: SITE_METADATA.name,
  publisher: SITE_METADATA.name,
  category: 'Fashion & Apparel',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: SITE_URL,
    languages: {
      'en-AE': SITE_URL,
      en: SITE_URL,
      'x-default': SITE_URL,
    },
  },
  icons: {
    icon: [
      { url: '/images/phlogo.jpeg' },
      { url: '/favicon.ico' },
    ],
    shortcut: '/images/phlogo.jpeg',
    apple: '/images/phlogo.jpeg',
  },
  openGraph: {
    title: SITE_METADATA.title,
    description: SITE_METADATA.description,
    url: SITE_URL,
    siteName: SITE_METADATA.name,
    images: [
      {
        url: '/images/hero/hero-card-exact.png',
        width: 1200,
        height: 630,
        alt: 'PALETTE HUB — Premier Fashion Dropshipping Dubai UAE',
      },
    ],
    locale: SITE_METADATA.locale,
    alternateLocale: SITE_METADATA.alternateLocales,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_METADATA.title,
    description: SITE_METADATA.description,
    images: ['/images/hero/hero-card-exact.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: '_hFJdrDBvpj35Rc_2RXJFftOzG1fe3nFMW3tyt_Zx14',
  },
};

export const instant = false;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = getOrganizationSchema();
  const websiteSchema = getWebSiteSchema();

  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/images/phlogo.jpeg" />
        <link rel="apple-touch-icon" href="/images/phlogo.jpeg" />
        {/* Google Site Verification */}
        <meta
          name="google-site-verification"
          content="_hFJdrDBvpj35Rc_2RXJFftOzG1fe3nFMW3tyt_Zx14"
        />
        {/* Local SEO Meta Tags for Dubai & United Arab Emirates */}
        <meta name="geo.region" content={SITE_METADATA.geo.region} />
        <meta name="geo.placename" content={SITE_METADATA.geo.placename} />
        <meta name="geo.position" content={SITE_METADATA.geo.position} />
        <meta name="ICBM" content={SITE_METADATA.geo.icbm} />
        {/* Global JSON-LD Structured Data: Organization & WebSite */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        {/* Google Tag Manager */}
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-T9CFNQQZ"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
        {/* Microsoft Clarity Analytics */}
        <script
          type="text/javascript"
          dangerouslySetInnerHTML={{
            __html: `(function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "zehkzyaff7");`,
          }}
        />
        {/* Meta Pixel Code */}
        <script
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1807105643952189');
fbq('track', 'PageView');`,
          }}
        />
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src="https://www.facebook.com/tr?id=1807105643952189&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        {/* End Meta Pixel Code */}
      </head>
      <body className="min-h-screen flex flex-col bg-[#f7f5ee] text-neutral-900 antialiased selection:bg-black selection:text-white">
        <Providers>
          <Navbar />
          <main className="flex-1 min-h-[calc(100vh-80px)]">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
