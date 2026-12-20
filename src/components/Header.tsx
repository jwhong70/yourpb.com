'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, LogIn, LogOut, Award, ChevronRight } from 'lucide-react';
import { signOut } from '@/app/actions/auth';

interface HeaderProps {
  initialUser: {
    id: string;
    email: string | null;
    name: string;
    membership_status: string;
  } | null;
}

export default function Header({ initialUser }: HeaderProps) {
  const pathname = usePathname();
  const user = initialUser;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSimulatorFocusHidden, setIsSimulatorFocusHidden] = useState(false);

  // 시뮬레이터 집중 모드 연동 (/simulator 페이지에서만 헤더 슬라이드 숨김/복귀)
  useEffect(() => {
    if (pathname !== '/simulator') {
      setIsSimulatorFocusHidden(false);
      return;
    }
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ hidden?: boolean }>;
      setIsSimulatorFocusHidden(Boolean(custom.detail?.hidden));
    };
    window.addEventListener('yourpb:simulator-focus', handler);
    return () => {
      window.removeEventListener('yourpb:simulator-focus', handler);
    };
  }, [pathname]);

  const handleLogout = async () => {
    document.cookie = "demo_user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    document.cookie = "demo_membership_status=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    await signOut();
  };

  const navLinks = [
    { name: 'HOME', href: '/' },
    { name: '매크로', href: '/macro' },
    { name: 'ETF', href: '/etf' },
    { name: '주식', href: '/stock' },
    { name: '선행학습실', href: '/learning' },
    { name: '진단', href: '/diagnosis' },
    { name: '시뮬레이터', href: '/simulator' },
    { name: '당신의 피비는?', href: '/about' },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 bg-white/55 backdrop-blur-lg backdrop-saturate-150 border-b border-white/70 ring-1 ring-inset ring-white/40 py-3.5 transition-all duration-300 shadow-[0_4px_24px_rgba(0,0,0,0.06)] ${
          isSimulatorFocusHidden && pathname === '/simulator'
            ? '-translate-y-full pointer-events-none'
            : 'translate-y-0'
        }`}
      >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* 로고 영역 */}
          <div className="flex items-center gap-4 xl:gap-8">
            <Link href="/" className="flex items-center shrink-0 group">
              <Image
                src="/logo-luxury-gold.png"
                alt="당신의 피비"
                width={132}
                height={33}
                className="h-7.5 xl:h-8.5 w-auto object-contain select-none drop-shadow-[0_1px_3px_rgba(234,88,12,0.25)] transition-transform group-hover:scale-105"
                priority
              />
            </Link>

            {/* 데스크톱 네비게이션 */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-3.5">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    prefetch={true}
                    className={`text-sm xl:text-base font-bold xl:font-black transition-colors duration-200 px-2 xl:px-3 h-14 flex items-center relative rounded-none shrink-0 whitespace-nowrap ${isActive
                      ? 'text-black'
                      : 'text-gray-600 hover:text-black'
                      }`}
                  >
                    <span>{link.name}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-1 bg-[#EA580C]" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* 오른쪽 로그인/로그아웃 버튼 */}
          <div className="hidden lg:flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <Link
                  href="/mypage"
                  className="flex items-center gap-3 border-r border-black/10 pr-4 hover:opacity-80 transition-opacity cursor-pointer group"
                  title="내 정보 및 멤버십 관리"
                >
                  <span className="text-base font-black text-gray-900 group-hover:text-[#EA580C] transition-colors">
                    {user.name}
                  </span>
                  {user.membership_status === 'premium' ? (
                    <span className="flex items-center gap-1 text-xs font-black text-white bg-[#EA580C] border border-[#EA580C]/50 px-3 py-1 rounded-full animate-badge-glow select-none">
                      <Award className="w-4 h-4 text-black" />
                      Premium
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-gray-600 bg-gray-100 border border-black/10 px-3 py-1 rounded-full select-none group-hover:border-black/30 transition-colors">
                      Free
                    </span>
                  )}
                </Link>
                <Link
                  href="/mypage"
                  className="text-xs font-bold text-gray-700 hover:text-black bg-black/5 hover:bg-black/10 border border-black/10 px-2.5 py-1.5 transition-colors"
                >
                  내 정보
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-sm font-black text-gray-600 hover:text-black transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>로그아웃</span>
                </button>
              </div>
            ) : (
              <Link
                href={`/login?redirectTo=${encodeURIComponent(pathname)}`}
                className="flex items-center gap-1.5 px-4.5 py-1.5 bg-[#EA580C] hover:bg-[#c2410c] active:scale-95 text-white text-sm font-black rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>로그인</span>
              </Link>
            )}
          </div>

          {/* 모바일 햄버거 버튼 */}
          <div className="flex lg:hidden items-center">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
              aria-expanded={isMobileMenuOpen}
              className="p-2 bg-white/55 backdrop-blur-md border border-white/80 ring-1 ring-black/10 hover:border-[#EA580C] text-gray-900 active:scale-95 transition-all cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </header>

      {/* 모바일 우측 슬라이드 드로어 메뉴 */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* 반투명 백드롭 (터치 시 닫힘) */}
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/20 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* 우측 슬라이드 패널 */}
          <aside className="relative ml-auto h-full w-full max-w-[320px] bg-white/40 backdrop-blur-xl backdrop-saturate-150 border-l border-white/75 ring-1 ring-inset ring-white/50 shadow-2xl flex flex-col animate-drawer-in overflow-y-auto">
            {/* 상단 패널 헤더 */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/60 bg-white/30">
              <Image
                src="/logo-luxury-gold.png"
                alt="당신의 피비"
                width={112}
                height={28}
                className="h-6.5 w-auto object-contain select-none"
              />
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="메뉴 닫기"
                className="p-1.5 border border-black/10 bg-[#F9F8F6] text-gray-700 hover:text-black hover:border-black/30 transition-colors cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="p-4 space-y-5 flex-1">
              {/* 1. 회원 상태 카드 (최상단 배치) */}
              {user ? (
                <Link
                  href="/mypage"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3.5 bg-white/55 backdrop-blur-md border border-white/75 hover:border-[#EA580C] shadow-2xs transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-base font-black text-gray-900 truncate">
                      {user.name}
                    </span>
                    {user.membership_status === 'premium' ? (
                      <span className="flex items-center gap-1 text-[11px] font-black text-white bg-[#EA580C] px-2 py-0.5 rounded-full shrink-0">
                        <Award className="w-3 h-3 text-white" />
                        Premium
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-gray-600 bg-gray-100 border border-black/10 px-2 py-0.5 rounded-full shrink-0">
                        Free
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-[#9A3412] flex items-center gap-0.5 shrink-0">
                    내 정보
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ) : (
                <Link
                  href={`/login?redirectTo=${encodeURIComponent(pathname)}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#EA580C] hover:bg-[#c2410c] active:scale-[0.99] text-white text-sm font-black shadow-xs transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  <span>로그인 / 회원가입</span>
                </Link>
              )}

              {/* 2. 핵심 4대 메뉴 (2x2 타일 그리드) */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-0.5">
                  Core Service
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { name: 'HOME', desc: '자산배분 홈', href: '/' },
                    { name: '매크로', desc: '4대 거시 지표', href: '/macro' },
                    { name: 'ETF', desc: '글로벌 X-Ray', href: '/etf' },
                    { name: '주식', desc: '1,000대 우량주', href: '/stock' },
                  ].map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        prefetch={true}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`p-3 border transition-all flex flex-col justify-between min-h-[68px] ${
                          isActive
                            ? 'bg-[#FFF7ED]/70 border-[#EA580C] shadow-2xs'
                            : 'bg-white/55 border-white/75 hover:border-[#EA580C]/60'
                        }`}
                      >
                        <span className={`text-sm font-black tracking-tight ${isActive ? 'text-[#9A3412]' : 'text-gray-900'}`}>
                          {item.name}
                        </span>
                        <span className="text-[11px] font-medium text-gray-600 mt-1 break-keep">
                          {item.desc}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* 3. 보조 메뉴 (슬림 리스트) */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-0.5">
                  Guide &amp; Insights
                </div>
                <div className="bg-white/55 backdrop-blur-md border border-white/75">
                  {[
                    { name: '선행학습실', href: '/learning' },
                    { name: '행동 편향 진단', href: '/diagnosis' },
                    { name: 'ETF 투자 시뮬레이터', href: '/simulator' },
                    { name: '당신의 피비는?', href: '/about' },
                  ].map((item, idx) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        prefetch={true}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-3.5 py-3 min-h-[44px] text-sm font-bold transition-colors ${
                          idx > 0 ? 'border-t border-black/10' : ''
                        } ${
                          isActive
                            ? 'bg-[#FFF7ED] text-[#9A3412]'
                            : 'text-gray-800 hover:bg-gray-50'
                        }`}
                      >
                        <span>{item.name}</span>
                        <ChevronRight className={`w-4 h-4 ${isActive ? 'text-[#EA580C]' : 'text-gray-400'}`} />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 하단 로그아웃 / 푸터 */}
            <div className="p-4 border-t border-white/60 bg-white/30 space-y-2.5">
              {user && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-black/15 hover:border-black/30 hover:bg-gray-50 text-gray-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>로그아웃</span>
                </button>
              )}
              <p className="text-[10px] text-center text-gray-400 font-medium">
                당신의 피비 · ETF 포트폴리오 자산관리 파트너
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
