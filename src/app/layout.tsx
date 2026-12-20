import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import NextTopLoader from "nextjs-toploader";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import "sonner/dist/styles.css";
import GlobalToaster from "@/components/GlobalToaster";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import InstallPrompt from "@/components/InstallPrompt";
import AppSplashScreen from "@/components/AppSplashScreen";
import "./globals.css";

const pretendard = localFont({
  src: "../../public/fonts/PretendardVariable.woff2",
  display: "swap",
  weight: "45 920",
  variable: "--font-pretendard",
});

export const viewport: Viewport = {
  themeColor: "#F9F8F6",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://yourpb.vercel.app"),
  title: "당신의 피비 - ETF 포트폴리오 자산관리 파트너",
  description: "매크로 진단, 글로벌 ETF 엑스레이, 개별 우량주 리서치, ETF 투자 시뮬레이터를 한 곳에서 경험하세요",
  manifest: "/manifest.json?v=4",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "당신의 피비",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    title: "당신의 피비",
    description: "매크로 진단, 글로벌 ETF 엑스레이, 개별 우량주 리서치, ETF 투자 시뮬레이터를 한 곳에서 경험하세요",
    url: "https://yourpb.vercel.app",
    siteName: "당신의 피비",
    images: [
      {
        url: "/icon-512x512.png",
        width: 512,
        height: 512,
        alt: "당신의 피비 로고",
      },
    ],
    locale: "ko_KR",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://yourpb.vercel.app/#organization",
      "name": "당신의 피비",
      "url": "https://yourpb.vercel.app",
      "logo": "https://yourpb.vercel.app/icon-512x512.png",
      "description": "30~50대 스마트 투자자를 위한 글로벌 ETF 중심 포트폴리오 자산관리 파트너",
    },
    {
      "@type": "WebSite",
      "@id": "https://yourpb.vercel.app/#website",
      "url": "https://yourpb.vercel.app",
      "name": "당신의 피비",
      "description": "매크로 분석, 글로벌 ETF 엑스레이, 개별 우량주 리서치, 행동 편향 진단 및 ETF 투자 시뮬레이터를 제공하는 자산관리 플랫폼",
      "publisher": {
        "@id": "https://yourpb.vercel.app/#organization",
      },
      "inLanguage": "ko-KR",
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ko"
      className={`h-full antialiased ${pretendard.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="apple-touch-startup-image" href="/splash-icon-512x512.png?v=4" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans" suppressHydrationWarning>
        <AppSplashScreen />
        <NextTopLoader
          color="#EA580C"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow="0 0 10px #EA580C,0 0 5px #EA580C"
        />
        <NuqsAdapter>
          {children}
        </NuqsAdapter>
        <GlobalToaster />
        <ScrollToTopButton />
        <InstallPrompt />
      </body>
    </html>
  );
}
