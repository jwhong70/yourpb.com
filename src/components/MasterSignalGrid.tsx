'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { MasterProfile } from '@/data/masterProfiles';

export interface SignalCardItem {
  analystName: string;
  displayName: string;
  avatarUrl: string;
  signal: string;
  confidence: number;
  reasoning: string;
  canOpenProfile: boolean;
  profile: MasterProfile | null;
}

interface MasterSignalGridProps {
  items: SignalCardItem[];
  isPremium: boolean;
  ticker: string;
  stockName: string;
  returnUrl: string;
}

function getSignalBadge(signal: string) {
  if (signal === 'Bullish') {
    return {
      bg: 'bg-green-100 text-green-800 border-green-300',
      bar: 'bg-green-600',
      text: '매수',
    };
  }
  if (signal === 'Bearish') {
    return {
      bg: 'bg-red-100 text-red-800 border-red-300',
      bar: 'bg-red-600',
      text: '매도',
    };
  }
  return {
    bg: 'bg-amber-100 text-amber-800 border-amber-300',
    bar: 'bg-amber-500',
    text: '중립',
  };
}

export default function MasterSignalGrid({
  items,
  isPremium,
  ticker,
  stockName,
  returnUrl,
}: MasterSignalGridProps) {
  const [selectedItem, setSelectedItem] = useState<SignalCardItem | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [lockedMasterName, setLockedMasterName] = useState('');

  const isModalOpen = selectedItem !== null || showUpgradeModal;

  useEffect(() => {
    if (!isModalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedItem(null);
        setShowUpgradeModal(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalOpen]);

  const handleCardClick = (item: SignalCardItem) => {
    if (!item.canOpenProfile) return;
    if (isPremium && item.profile) {
      setSelectedItem(item);
    } else {
      setLockedMasterName(item.displayName);
      setShowUpgradeModal(true);
    }
  };

  const closeAll = () => {
    setSelectedItem(null);
    setShowUpgradeModal(false);
  };

  const renderCardInner = (item: SignalCardItem) => {
    const badge = getSignalBadge(item.signal);
    return (
      <>
        <div className="w-full">
          {/* 탑 헤더 영역 */}
          <div className="flex items-start justify-between mb-4 gap-3">
            {/* 좌측: 대가 이름 및 매수/매도 뱃지 */}
            <div className="flex flex-col justify-center gap-1.5 min-w-0">
              <span className="text-base font-extrabold text-gray-900 tracking-tight break-keep">
                {item.displayName}
              </span>
              <div className="flex items-center">
                <span
                  className={`px-2.5 py-0.5 text-xs font-black border uppercase tracking-wider rounded-none ${badge.bg}`}
                >
                  {badge.text}
                </span>
              </div>
            </div>

            {/* 우측: 3D 픽사 아바타 */}
            <div className="shrink-0 relative group-hover:scale-105 transition-transform duration-300">
              <Image
                src={item.avatarUrl}
                alt={item.displayName}
                width={44}
                height={44}
                className="w-11 h-11 rounded-full object-cover border-2 border-brand/80 shadow-sm bg-gray-900"
                loading="lazy"
              />
            </div>
          </div>

          {/* 신뢰도 게이지 바 */}
          <div className="mb-4">
            <div className="flex justify-between items-center text-xs font-bold text-gray-500 mb-1 tabular-nums">
              <span>AI 분석 신뢰도</span>
              <span>{item.confidence}%</span>
            </div>
            <div className="w-full bg-gray-200 h-1.5 rounded-none overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${badge.bar}`}
                style={{ width: `${item.confidence}%` }}
              />
            </div>
          </div>

          {/* 분석 세부 내용 */}
          <p className="text-gray-700 text-sm font-semibold leading-relaxed font-sans whitespace-pre-line italic text-pretty break-keep">
            &ldquo;{item.reasoning}&rdquo;
          </p>
        </div>

        {/* 클릭 가능 대가 카드 안내 라벨 (기본적/기술적 분석가 2종 제외) */}
        {item.canOpenProfile && (
          <div className="w-full mt-4 pt-3 border-t border-black/5 flex items-center justify-end">
            <span
              className={`text-xs font-bold whitespace-nowrap transition-colors ${
                isPremium
                  ? 'text-brand-dark group-hover:text-brand'
                  : 'text-gray-500 group-hover:text-brand-dark'
              }`}
            >
              {isPremium ? '철학 보기' : '프리미엄 전용 · 철학 보기'}
            </span>
          </div>
        )}
      </>
    );
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item, idx) =>
          item.canOpenProfile ? (
            <button
              key={`${item.analystName}-${idx}`}
              type="button"
              onClick={() => handleCardClick(item)}
              aria-label={`${item.displayName} 프로필 및 투자철학 보기`}
              className="cv-card w-full text-left p-5 bg-white border border-black/10 rounded-none shadow-xs flex flex-col justify-between hover:border-brand/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand transition-all relative overflow-hidden group cursor-pointer"
            >
              {renderCardInner(item)}
            </button>
          ) : (
            <div
              key={`${item.analystName}-${idx}`}
              className="cv-card p-5 bg-white border border-black/10 rounded-none shadow-xs flex flex-col justify-between relative overflow-hidden"
            >
              {renderCardInner(item)}
            </div>
          )
        )}
      </div>

      {/* 프리미엄 회원: 대가 상세 프로필 & 투자철학 중앙 모달 */}
      {selectedItem && selectedItem.profile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs"
          onClick={closeAll}
          role="dialog"
          aria-modal="true"
          aria-labelledby="master-profile-modal-title"
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-canvas border border-black/20 shadow-2xl rounded-none animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 상단 헤더 (초상화 확대 + 기본 정보) */}
            <div className="p-5 sm:p-7 bg-white border-b border-black/10">
              <div className="flex flex-col sm:flex-row gap-5 sm:gap-6 items-center sm:items-start">
                <div className="shrink-0 w-44 h-44 sm:w-48 sm:h-48 overflow-hidden border-2 border-brand/70 bg-gray-900 shadow-md">
                  <Image
                    src={selectedItem.profile.largeAvatar}
                    alt={selectedItem.profile.nameKo}
                    width={360}
                    height={360}
                    className="w-full h-full object-cover"
                    loading="eager"
                  />
                </div>

                <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
                  <p className="text-xs font-bold text-brand-dark uppercase tracking-wider">
                    {selectedItem.profile.nameEn}
                  </p>
                  <h3
                    id="master-profile-modal-title"
                    className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight break-keep"
                  >
                    {selectedItem.profile.nameKo}
                  </h3>
                  <p className="text-sm font-bold text-gray-800 break-keep">
                    {selectedItem.profile.title}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-500 font-medium break-keep">
                    {selectedItem.profile.era}
                  </p>

                  {/* 현재 종목에 대한 의견 요약 */}
                  <div className="pt-2 flex flex-wrap justify-center sm:justify-start items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 text-xs font-black border rounded-none whitespace-nowrap ${
                        getSignalBadge(selectedItem.signal).bg
                      }`}
                    >
                      {ticker} 의견: {getSignalBadge(selectedItem.signal).text}
                    </span>
                    <span className="px-2.5 py-0.5 text-xs font-bold text-gray-700 bg-canvas border border-black/10 rounded-none tabular-nums whitespace-nowrap">
                      신뢰도 {selectedItem.confidence}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 본문 (생애 / 핵심 투자철학 / 종목 적용 원리) */}
            <div className="p-5 sm:p-7 space-y-6">
              <section className="space-y-2">
                <h4 className="text-sm sm:text-base font-bold text-gray-900">
                  생애 및 투자 이력
                </h4>
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed break-keep text-pretty">
                  {selectedItem.profile.bio}
                </p>
              </section>

              <section className="space-y-2.5">
                <h4 className="text-sm sm:text-base font-bold text-gray-900">
                  핵심 투자철학
                </h4>
                <ol className="space-y-2">
                  {selectedItem.profile.philosophy.map((point, index) => (
                    <li
                      key={index}
                      className="flex gap-3 p-3 bg-white border border-black/10 text-sm text-gray-800 leading-relaxed break-keep"
                    >
                      <span className="shrink-0 font-extrabold text-brand-dark tabular-nums">
                        {index + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="p-4 sm:p-5 bg-brand-surface border border-brand/25 space-y-2">
                <h4 className="text-sm sm:text-base font-bold text-brand-dark">
                  {stockName} ({ticker}) 분석에 적용된 기준
                </h4>
                <p className="text-sm text-gray-800 leading-relaxed break-keep text-pretty">
                  {selectedItem.profile.appliedRule}
                </p>
                <p className="pt-2 border-t border-brand/15 text-xs text-gray-600 break-keep">
                  대표 저서·자료: {selectedItem.profile.representativeBook}
                </p>
              </section>

              <div className="flex flex-col sm:flex-row sm:justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={closeAll}
                  className="ui-btn-dark w-full sm:w-auto min-h-[44px] px-6 text-sm"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 무료 회원: 프리미엄 전용 안내 모달 */}
      {showUpgradeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={closeAll}
          role="dialog"
          aria-modal="true"
          aria-labelledby="master-upgrade-modal-title"
        >
          <div
            className="relative w-full max-w-md bg-white border border-black/20 shadow-2xl rounded-none p-6 sm:p-7 space-y-5 animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-2">
              <span className="ui-badge-brand">프리미엄 회원 전용</span>
              <h3
                id="master-upgrade-modal-title"
                className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight break-keep"
              >
                {lockedMasterName
                  ? `${lockedMasterName} 프로필 및 투자철학`
                  : '투자 대가 프로필 및 투자철학'}
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed break-keep text-pretty">
                전설적인 투자 대가 19인의 생애, 핵심 투자철학 그리고 이 종목 분석에 적용된 세부 기준은 프리미엄 구독 회원께만 제공됩니다.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <Link
                href={`/subscribe?returnUrl=${encodeURIComponent(returnUrl)}`}
                onClick={closeAll}
                className="ui-btn-primary w-full sm:flex-1 min-h-[44px] text-sm whitespace-nowrap"
              >
                프리미엄 멤버십 안내
              </Link>
              <button
                type="button"
                onClick={closeAll}
                className="ui-btn-outline w-full sm:w-auto min-h-[44px] px-5 text-sm whitespace-nowrap"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
