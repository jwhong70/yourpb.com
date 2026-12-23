'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Brain,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Printer,
  Sparkles,
  Lock,
  MessageCircle,
  Layers,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Award,
  Calendar,
  TrendingUp,
  Compass,
  FileText,
  X,
} from 'lucide-react';
import { BIAS_QUESTIONS } from '@/lib/biases-data';

interface UserSession {
  id: string;
  email: string | null;
  name: string;
  membership_status: string;
}

interface DiagnosisClientPageProps {
  initialUser: UserSession | null;
}

export default function DiagnosisClientPage({ initialUser }: DiagnosisClientPageProps) {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, number>>({}); // questionId -> selectedOptionIndex
  const [submittedSteps, setSubmittedSteps] = useState<Record<number, boolean>>({}); // questionId -> isSubmitted
  const [isStarted, setIsStarted] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [completedDate, setCompletedDate] = useState<string | null>(null);
  const [expandedSolutions, setExpandedSolutions] = useState<Record<number, boolean>>({});
  const [showPremiumModal, setShowPremiumModal] = useState<boolean>(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const isPremium =
    initialUser?.membership_status === 'premium' ||
    initialUser?.email?.includes('admin');

  // 로컬스토리지 복원
  useEffect(() => {
    try {
      const savedAnswers = localStorage.getItem('yourpb_diagnosis_answers');
      const savedSubmitted = localStorage.getItem('yourpb_diagnosis_submitted');
      const savedCompleted = localStorage.getItem('yourpb_diagnosis_completed');
      const savedCompletedDate = localStorage.getItem('yourpb_diagnosis_completed_date');
      const savedStep = localStorage.getItem('yourpb_diagnosis_current_step');

      queueMicrotask(() => {
        if (savedAnswers) setAnswers(JSON.parse(savedAnswers));
        if (savedSubmitted) setSubmittedSteps(JSON.parse(savedSubmitted));
        if (savedCompletedDate) setCompletedDate(savedCompletedDate);

        if (savedCompleted === 'true') {
          setIsCompleted(true);
          setIsStarted(false);
        } else if (savedAnswers || savedSubmitted) {
          setIsStarted(true);
          if (savedStep) {
            const stepNum = parseInt(savedStep, 10);
            if (!isNaN(stepNum) && stepNum >= 0 && stepNum < BIAS_QUESTIONS.length) {
              setCurrentStep(stepNum);
            }
          }
        }
      });
    } catch {
      // 무시
    }
  }, []);

  const saveToStorage = (
    newAnswers: Record<number, number>,
    newSubmitted: Record<number, boolean>,
    newStep?: number,
    isDone?: boolean
  ) => {
    try {
      localStorage.setItem('yourpb_diagnosis_answers', JSON.stringify(newAnswers));
      localStorage.setItem('yourpb_diagnosis_submitted', JSON.stringify(newSubmitted));
      if (newStep !== undefined) {
        localStorage.setItem('yourpb_diagnosis_current_step', newStep.toString());
      }
      if (isDone !== undefined) {
        localStorage.setItem('yourpb_diagnosis_completed', isDone ? 'true' : 'false');
        if (isDone) {
          const nowIso = new Date().toISOString();
          localStorage.setItem('yourpb_diagnosis_completed_date', nowIso);
          setCompletedDate(nowIso);
        }
      }
    } catch {
      // 무시
    }
  };

  const handleSelectOption = (questionId: number, optionIdx: number) => {
    if (submittedSteps[questionId]) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmitCurrentStep = () => {
    const q = BIAS_QUESTIONS[currentStep];
    if (answers[q.id] === undefined) return;

    const newSubmitted = { ...submittedSteps, [q.id]: true };
    setSubmittedSteps(newSubmitted);
    saveToStorage(answers, newSubmitted, currentStep, false);
  };

  const handleNext = () => {
    if (currentStep < BIAS_QUESTIONS.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      saveToStorage(answers, submittedSteps, nextStep, false);
      if (cardRef.current) {
        cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      setIsCompleted(true);
      setIsStarted(false);
      saveToStorage(answers, submittedSteps, currentStep, true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      saveToStorage(answers, submittedSteps, prevStep, false);
      if (cardRef.current) {
        cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  // 새로 다시 진단하기 (초기화 후 1번부터 시작)
  const handleStartNewDiagnosis = () => {
    if (
      isCompleted &&
      !window.confirm(
        '새롭게 진단을 시작하시겠습니까?\n(기존 진단 기록을 초기화하고 1번 문항부터 새로 진행합니다.)'
      )
    ) {
      return;
    }
    setAnswers({});
    setSubmittedSteps({});
    setCurrentStep(0);
    setIsStarted(true);
    setIsCompleted(false);
    saveToStorage({}, {}, 0, false);
    try {
      localStorage.removeItem('yourpb_diagnosis_completed');
    } catch {
      // 무시
    }
    setTimeout(() => {
      cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleReset = () => {
    if (window.confirm('진단 기록을 모두 초기화하고 처음부터 다시 시작하시겠습니까?')) {
      setAnswers({});
      setSubmittedSteps({});
      setCurrentStep(0);
      setIsStarted(false);
      setIsCompleted(false);
      try {
        localStorage.removeItem('yourpb_diagnosis_answers');
        localStorage.removeItem('yourpb_diagnosis_submitted');
        localStorage.removeItem('yourpb_diagnosis_completed');
        localStorage.removeItem('yourpb_diagnosis_completed_date');
        localStorage.removeItem('yourpb_diagnosis_current_step');
      } catch {
        // 무시
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleSolution = (qId: number) => {
    setExpandedSolutions((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  // 통계 집계
  const evaluatedQuestions = BIAS_QUESTIONS.map((q) => {
    const selectedIdx = answers[q.id];
    const isAnswered = selectedIdx !== undefined && submittedSteps[q.id];
    const isBiased = isAnswered && q.options[selectedIdx]?.isBias;
    return {
      ...q,
      selectedIdx,
      isAnswered,
      isBiased,
    };
  });

  const biasedList = evaluatedQuestions.filter((q) => q.isBiased);
  const cognitiveBiasedCount = biasedList.filter((q) => q.category === 'cognitive').length;
  const emotionalBiasedCount = biasedList.filter((q) => q.category === 'emotional').length;
  const totalBiasedCount = biasedList.length;

  const getRiskGrade = (count: number) => {
    if (count <= 3) return { label: '안정 (Mind Master)', color: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
    if (count <= 7) return { label: '주의 (Normal Investor)', color: 'text-amber-700', badge: 'bg-amber-100 text-amber-800 border-amber-300' };
    return { label: '고위험 (Bias Alert)', color: 'text-rose-700', badge: 'bg-rose-100 text-rose-800 border-rose-300' };
  };

  const riskGrade = getRiskGrade(totalBiasedCount);

  const handlePrintPdf = () => {
    if (isPremium) {
      window.print();
    } else {
      setShowPremiumModal(true);
    }
  };

  const currentQ = BIAS_QUESTIONS[currentStep];
  const currentSelectedIdx = answers[currentQ.id];
  const isCurrentSubmitted = submittedSteps[currentQ.id];
  const isCurrentBiased = isCurrentSubmitted && currentSelectedIdx !== undefined && currentQ.options[currentSelectedIdx]?.isBias;

  const progressPercent = Math.round(((currentStep + 1) / BIAS_QUESTIONS.length) * 100);

  // 최근 진단 날짜 포맷 (예: 2026.09.21)
  const formattedCompletedDate = completedDate
    ? new Date(completedDate).toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
    : null;

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-black selection:text-white">
      {/* ============================================================ */}
      {/* 인쇄 전용 CSS (A4 2페이지 규격) */}
      {/* ============================================================ */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @page {
              size: A4 portrait;
              margin: 12mm 15mm;
            }
            @media print {
              html, body {
                background: #ffffff !important;
                color: #000000 !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
            }
          `,
        }}
      />

      {/* ============================================================ */}
      {/* 1. 화면 전용 (Web View) 컨테이너 */}
      {/* ============================================================ */}
      <div className="print:hidden">
        {/* 상단 히어로 배너 */}
        <section className="relative overflow-hidden bg-white border-b border-black/10 pt-28 pb-14 select-none shadow-xs">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-left space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#EA580C]/15 border border-[#EA580C]/40 text-[#EA580C] text-xs font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              <span>행동재무학 기반 실전 진단 솔루션</span>
            </div>
            
            <h1 className="ui-section-heading w-full text-xl sm:text-2xl font-extrabold tracking-tight select-none">
              투자 행동 편향 정밀 진단
            </h1>
            
            <p className="text-xs sm:text-sm text-gray-600 max-w-2xl leading-relaxed font-normal">
              워런 버핏은 &ldquo;투자는 지능이 아니라 감정을 다스리는 싸움&rdquo;이라 했습니다.<br className="hidden sm:inline" />
              19가지 실전 문항을 통해 나의 무의식적 투자 심리 약점을 진단하고, 맞춤형 극복 처방전을 발급받으세요.
            </p>

            <div className="flex flex-wrap items-center justify-start gap-2.5 pt-2 text-xs text-gray-600 font-semibold">
              <span className="px-3 py-1 bg-box-bg border border-gray-300">⏱️ 소요시간 약 5분</span>
              <span className="px-3 py-1 bg-box-bg border border-gray-300">📊 총 19문항 정밀 분석</span>
              <span className="px-3 py-1 bg-box-bg border border-gray-300">🎁 진단 및 해설 100% 무료</span>
            </div>

            {/* 진단 완료 고객 전용 요약 스냅샷 배너 */}
            {isCompleted && (
              <div className="max-w-xl mt-4 p-3.5 bg-box-bg border border-black/20 text-xs text-gray-800 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-2 font-bold">
                  <Award className="w-4 h-4 text-[#EA580C]" />
                  <span>
                    최근 진단: <span className="text-black font-extrabold">{formattedCompletedDate || '완료'}</span>
                  </span>
                  <span className="text-gray-300">|</span>
                  <span>주의 편향: <span className="text-rose-600 font-black">{totalBiasedCount}개</span></span>
                </div>
                <div>
                  <span className={`px-2 py-0.5 font-black border text-[11px] ${riskGrade.badge}`}>
                    {riskGrade.label}
                  </span>
                </div>
              </div>
            )}

            {/* 히어로 CTA 버튼 영역 */}
            <div className="pt-6 flex flex-wrap items-center justify-center gap-3">
              {/* CASE 1: 진단 완료 고객 (결과 확인하기 + 다시 진단하기 둘 다 활성화) */}
              {isCompleted ? (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      if (typeof window !== 'undefined') {
                        window.getSelection()?.removeAllRanges();
                      }
                      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="px-6 sm:px-8 py-4 bg-[#EA580C] hover:bg-[#c2410c] text-white text-sm sm:text-base font-extrabold flex items-center justify-center gap-2 transition-all shadow-md hover:scale-102 cursor-pointer select-none"
                  >
                    <Sparkles className="w-5 h-5 text-white" />
                    <span>진단 종합 결과 확인하기</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleStartNewDiagnosis}
                    className="px-6 sm:px-7 py-4 bg-white hover:bg-gray-50 text-gray-900 text-sm sm:text-base font-bold flex items-center justify-center gap-2 border-2 border-black transition-all shadow-md hover:scale-105 cursor-pointer select-none"
                  >
                    <Brain className="w-5 h-5 text-[#EA580C]" />
                    <span>새롭게 다시 진단하기</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePrintPdf}
                    className="px-5 py-4 bg-[#EA580C]/15 hover:bg-[#EA580C]/25 text-gray-900 text-sm font-bold flex items-center justify-center gap-2 border border-[#EA580C] transition-all cursor-pointer select-none"
                  >
                    <Printer className="w-4 h-4 text-[#EA580C]" />
                    <span>처방전 출력 (PDF)</span>
                  </button>
                </>
              ) : isStarted ? (
                /* CASE 2: 진단 진행 중 고객 (이어하기 + 종합 결과 확인 + 처음부터 풀기) */
                <>
                  <button
                    type="button"
                    onClick={() => {
                      cardRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-6 sm:px-8 py-4 bg-[#EA580C] hover:bg-[#c2410c] text-white text-sm sm:text-base font-extrabold flex items-center justify-center gap-2 transition-all shadow-md hover:scale-102 cursor-pointer select-none"
                  >
                    <Brain className="w-5 h-5" />
                    <span>진단 이어하기 (Q{currentStep + 1})</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsCompleted(true);
                      setTimeout(() => {
                        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }, 100);
                    }}
                    className="px-5 sm:px-6 py-4 bg-white hover:bg-gray-50 text-gray-900 text-sm font-bold flex items-center justify-center gap-2 border border-black transition-all shadow-xs cursor-pointer select-none"
                  >
                    <Sparkles className="w-4 h-4 text-[#EA580C]" />
                    <span>진단 종합 결과 확인하기</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold flex items-center justify-center gap-1.5 border border-gray-300 transition-all cursor-pointer select-none"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>처음부터</span>
                  </button>
                </>
              ) : (
                /* CASE 3: 신규 방문 고객 (진단 시작하기) */
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setTimeout(() => {
                      cardRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  }}
                  className="px-8 py-4 bg-[#EA580C] hover:bg-[#c2410c] text-white text-base font-extrabold flex items-center justify-center gap-2 transition-all shadow-md hover:scale-102 cursor-pointer select-none"
                >
                  <Brain className="w-5 h-5" />
                  <span>진단 시작하기</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 2. 카드뉴스 설문 진행 영역 (진행 중일 때) */}
        {/* ============================================================ */}
        {(!isCompleted || !isStarted) && (
          <div ref={cardRef} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            {isStarted && (
              <div className="ui-card-accent p-6 sm:p-8 space-y-6 relative">
                {/* 상단 프로그레스 바 */}
                <div className="space-y-2 tabular-nums">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-black tracking-wider">
                      QUESTION {currentStep + 1} / {BIAS_QUESTIONS.length}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 text-[11px] font-bold border ${
                          currentQ.category === 'cognitive'
                            ? 'bg-blue-50 text-blue-800 border-blue-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {currentQ.categoryLabel}
                      </span>
                      <span className="text-gray-500 font-bold">{progressPercent}%</span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-100 border border-gray-200 h-2 overflow-hidden">
                    <div
                      className="bg-[#EA580C] h-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* 문항 헤더 */}
                <div className="pt-2 border-b border-gray-200 pb-3">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-gray-500">
                      편향 #{currentQ.id} · {currentQ.englishName}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                      {currentQ.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {currentQ.shortDesc}
                    </p>
                  </div>
                </div>

                {/* 질문 박스 */}
                <div className="p-4 sm:p-5 bg-[#FAF9F5] border border-black/10 text-sm sm:text-base font-semibold text-gray-900 leading-relaxed text-pretty break-keep">
                  <span className="text-[#EA580C] font-black mr-2">Q.</span>
                  {currentQ.question}
                </div>

                {/* 선지 리스트 */}
                <div className="space-y-3">
                  {currentQ.options.map((opt, idx) => {
                    const isSelected = currentSelectedIdx === idx;
                    const isSubmitted = isCurrentSubmitted;
                    const isOptBiased = opt.isBias;

                    let borderClass = 'border-black/15 hover:border-brand bg-white text-gray-800 hover:bg-gray-50';
                    if (isSelected && !isSubmitted) {
                      borderClass = 'border-brand bg-amber-50/70 ring-2 ring-brand text-gray-900';
                    } else if (isSubmitted) {
                      if (isSelected) {
                        borderClass = isOptBiased
                          ? 'border-rose-500 bg-rose-50/90 ring-2 ring-rose-500 text-rose-950'
                          : 'border-emerald-500 bg-emerald-50/90 ring-2 ring-emerald-500 text-emerald-950';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isSubmitted}
                        onClick={() => handleSelectOption(currentQ.id, idx)}
                        className={`w-full text-left p-4 sm:p-4.5 border transition-all flex items-start gap-3.5 ${
                          isSubmitted ? 'cursor-default' : 'cursor-pointer'
                        } ${borderClass}`}
                      >
                        <span
                          className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black border ${
                            isSelected
                              ? isSubmitted
                                ? isOptBiased
                                  ? 'bg-rose-600 text-white border-rose-600'
                                  : 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-dark-surface text-white border-black/20'
                              : 'bg-gray-100 text-gray-700 border-gray-300'
                          }`}
                        >
                          {opt.label}
                        </span>
                        <span className="text-xs sm:text-sm leading-relaxed font-medium pt-0.5">
                          {opt.text}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* 판정 전 제출 버튼 */}
                {!isCurrentSubmitted && (
                  <div className="pt-2">
                    <button
                      type="button"
                      disabled={currentSelectedIdx === undefined}
                      onClick={handleSubmitCurrentStep}
                      className={`w-full py-4 font-black text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-md ${
                        currentSelectedIdx === undefined
                          ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                          : 'bg-dark-surface hover:bg-dark-surface-hover text-white cursor-pointer shadow-xs'
                      }`}
                    >
                      <Brain className="w-4 h-4" />
                      <span>선택 완료 및 진단 판정하기</span>
                    </button>
                  </div>
                )}

                {/* 판정 결과 피드백 섹션 */}
                {isCurrentSubmitted && (
                  <div className="space-y-4 pt-2 animate-in fade-in slide-in-from-bottom-3 duration-300">
                    {/* 판정 결과 배너 */}
                    <div
                      className={`p-4 sm:p-5 border-2 ${
                        isCurrentBiased
                          ? 'bg-rose-50 border-rose-400 text-rose-950'
                          : 'bg-emerald-50 border-emerald-400 text-emerald-950'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-black text-base sm:text-lg mb-1.5">
                        {isCurrentBiased ? (
                          <>
                            <AlertTriangle className="w-5 h-5 text-rose-600" />
                            <span className="text-rose-700">⚠️ [{currentQ.name}] 주의 판정!</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            <span className="text-emerald-700">✅ 합리적 투자 판단! (편향 없음)</span>
                          </>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed font-normal">
                        {currentQ.explanation}
                      </p>
                    </div>

                    {/* 편향에 걸렸을 때: 상세 솔루션 아코디언 */}
                    <div className="border border-gray-300 bg-white overflow-hidden shadow-xs">
                      <button
                        type="button"
                        onClick={() => toggleSolution(currentQ.id)}
                        className="w-full p-4 flex items-center justify-between text-left text-xs sm:text-sm font-bold bg-box-bg hover:bg-gray-100 text-gray-900 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-[#EA580C]" />
                          <span>💡 {currentQ.name}의 핵심 특징 & 맞춤 극복 처방전 확인</span>
                        </span>
                        {expandedSolutions[currentQ.id] ? (
                          <ChevronUp className="w-4 h-4 text-gray-600" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-600" />
                        )}
                      </button>

                      {expandedSolutions[currentQ.id] && (
                        <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm border-t border-gray-300 text-gray-800 leading-relaxed bg-white">
                          <div className="space-y-1.5">
                            <h4 className="font-bold text-xs uppercase tracking-wider">
                              1. 편향의 본질 및 영향
                            </h4>
                            <p className="text-gray-700">{currentQ.concept.definition}</p>
                            <p className="text-gray-500 text-xs">{currentQ.concept.impact}</p>
                          </div>

                          <div className="space-y-1.5">
                            <h4 className="font-bold text-xs uppercase tracking-wider">
                              2. 주요 발현 특징
                            </h4>
                            <ul className="space-y-1 text-gray-600 text-xs list-disc list-inside">
                              {currentQ.traits.map((t, i) => (
                                <li key={i}>{t}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-1.5">
                            <h4 className="font-bold text-emerald-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5" />
                              3. 당신의 피비 추천 실천 솔루션
                            </h4>
                            <div className="space-y-1.5 p-3 bg-emerald-50 border border-emerald-300">
                              {currentQ.actionPlans.map((plan, i) => (
                                <div key={i} className="flex items-start gap-2 text-xs text-emerald-950">
                                  <span className="font-black text-emerald-700 shrink-0">✓</span>
                                  <span>{plan}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 하단 이전/다음 네비게이션 버튼 */}
                    <div className="flex items-center justify-between gap-3 pt-4 border-t border-gray-200">
                      <button
                        type="button"
                        disabled={currentStep === 0}
                        onClick={handlePrev}
                        className={`px-5 py-3 bg-white hover:bg-gray-100 text-xs font-bold text-gray-700 flex items-center gap-2 border border-gray-300 ${
                          currentStep === 0 ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'
                        }`}
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>이전 문항</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleNext}
                        className="px-6 py-3 bg-dark-surface hover:bg-dark-surface-hover text-white text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer border border-black/20 hover:border-[#EA580C]"
                      >
                        <span>
                          {currentStep < BIAS_QUESTIONS.length - 1
                            ? `다음 문항 (${currentStep + 2}/${BIAS_QUESTIONS.length})`
                            : '종합 진단 결과 확인하기 🎉'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* 3. 종합 결과 대시보드 (19문항 모두 완료 시) */}
        {/* ============================================================ */}
        {isCompleted && (
          <div ref={resultRef} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
            {/* 결과 종합 헤더 카드 */}
            <div className="ui-card-accent p-6 sm:p-8 space-y-6 relative overflow-hidden">
              <div className="space-y-2 text-center sm:text-left">
                <span className="text-xs font-bold text-[#EA580C] uppercase tracking-widest flex items-center justify-center sm:justify-start gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  진단 완료 리포트
                </span>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight break-keep">
                  {initialUser?.name || '고객'}님의 투자 행동 편향 진단 종합 결과
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal text-pretty break-keep">
                  19가지 행동재무학적 투자 문항을 정밀 분석한 결과, 아래와 같은 심리적 취약점이 확인되었습니다.
                </p>
              </div>

              {/* 스코어보드 그리드 */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 tabular-nums">
                <div className="p-4 bg-[#FAF9F5] border border-black/10 text-center space-y-1">
                  <span className="text-xs text-gray-600 font-medium">주의 판정 편향 수</span>
                  <div className="text-3xl font-black text-gray-900">
                    {totalBiasedCount} <span className="text-sm font-normal text-gray-500">/ 19개</span>
                  </div>
                </div>

                <div className="p-4 bg-[#FAF9F5] border border-black/10 text-center space-y-1">
                  <span className="text-xs text-gray-600 font-medium">유형별 취약도</span>
                  <div className="text-xs text-gray-800 font-bold pt-1 space-y-0.5">
                    <div>인지적 오류: <span className="text-blue-700">{cognitiveBiasedCount}개</span></div>
                    <div>감정적 편향: <span className="text-amber-700">{emotionalBiasedCount}개</span></div>
                  </div>
                </div>

                <div className="p-4 bg-[#FAF9F5] border border-black/10 text-center space-y-1">
                  <span className="text-xs text-gray-600 font-medium">심리적 위험도 등급</span>
                  <div className="pt-0.5">
                    <span className={`inline-block px-3 py-1 text-xs font-black border ${riskGrade.badge}`}>
                      {riskGrade.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* PDF 인쇄 버튼 & 다시 풀기 버튼 */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full sm:w-auto px-4 py-3 bg-white hover:bg-gray-50 text-gray-800 font-bold text-xs flex items-center justify-center gap-2 border border-gray-300 cursor-pointer shadow-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>진단 다시 풀기</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="w-full sm:w-auto px-6 py-3.5 bg-[#EA580C] hover:bg-[#c2410c] text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-md hover:scale-102 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-white" />
                  <span>📄 맞춤형 행동편향 컨설팅 처방전 다운로드 (PDF)</span>
                  {!isPremium && (
                    <span className="ml-1 px-1.5 py-0.5 bg-black text-white text-[10px] font-extrabold">
                      PREMIUM
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* 취약 편향 집중 분석 카드 리스트 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg sm:text-xl font-black flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                  <span>집중 관리 대상 편향 ({totalBiasedCount}건)</span>
                </h3>
                <span className="text-xs text-gray-500 font-medium">
                  세부 극복 솔루션을 확인하세요
                </span>
              </div>

              {biasedList.length === 0 ? (
                <div className="p-8 bg-white border-2 border-emerald-400 text-center space-y-2 shadow-sm">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <h4 className="text-base font-bold text-emerald-800">완벽한 심리 통제력!</h4>
                  <p className="text-xs text-gray-600">
                    19개 편향 중 단 한 건의 주의 편향도 발견되지 않았습니다. 현재의 냉정하고 원칙적인 투자 태도를 지속하세요.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {biasedList.map((q) => (
                    <div
                      key={q.id}
                      className="bg-white border border-gray-300 hover:border-black p-5 sm:p-6 space-y-4 transition-all shadow-xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200 pb-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-rose-600">#{q.id}</span>
                            <h4 className="text-base sm:text-lg font-black">{q.name}</h4>
                            <span className="text-xs text-gray-500">({q.englishName})</span>
                          </div>
                          <p className="text-xs text-gray-600">{q.shortDesc}</p>
                        </div>
                        <span
                          className={`self-start sm:self-center px-2 py-0.5 text-[11px] font-bold border ${
                            q.category === 'cognitive'
                              ? 'bg-blue-50 text-blue-800 border-blue-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {q.categoryLabel}
                        </span>
                      </div>

                      {/* 실천 극복 솔루션 */}
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          당신의 피비 실천 극복 처방전
                        </span>
                        <div className="p-3.5 bg-emerald-50/70 border border-emerald-300 space-y-1.5">
                          {q.actionPlans.map((plan, i) => (
                            <div key={i} className="flex items-start gap-2 text-xs text-emerald-950">
                              <span className="font-black text-emerald-700 shrink-0">✓</span>
                              <span>{plan}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 전체 19개 편향 점검 매트릭스 표 */}
            <div className="ui-card p-5 sm:p-6 space-y-4">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Brain className="w-4 h-4 text-[#EA580C]" />
                <span>19개 행동 편향 종합 진단 현황표</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs">
                {evaluatedQuestions.map((q) => (
                  <div
                    key={q.id}
                    className={`p-2.5 border flex items-center justify-between ${
                      q.isBiased
                        ? 'bg-rose-50 border-rose-300 text-rose-950 font-bold'
                        : 'bg-box-bg border-gray-300 text-gray-800'
                    }`}
                  >
                    <span className="truncate max-w-45">
                      {q.id}. {q.name}
                    </span>
                    <span
                      className={`font-black text-[11px] shrink-0 ${
                        q.isBiased ? 'text-rose-600' : 'text-emerald-700'
                      }`}
                    >
                      {q.isBiased ? '⚠️ 주의' : '✅ 정상'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 진단 완료 고객 전용: 4단계 심리 극복 & 자산관리 연계 로드맵 (CX 향상) */}
            <div className="ui-card-accent p-6 sm:p-8 space-y-6">
              <div className="space-y-1.5 border-b border-gray-200 pb-4">
                <span className="text-xs font-bold text-[#EA580C] uppercase tracking-widest flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-[#EA580C]" />
                  당신의 피비 Action Roadmap
                </span>
                <h3 className="text-xl sm:text-2xl font-black">
                  진단 완료 후, 어떻게 나의 투자 수익률을 지킬 수 있을까요?
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 font-normal">
                  행동 편향을 인지하는 것은 첫걸음일 뿐입니다. 시스템과 알고리즘을 통해 감정을 통제하는 실천 단계로 나아가세요.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 1. 정기 재진단 */}
                <div className="p-5 bg-box-bg border border-gray-300 space-y-2.5">
                  <div className="w-8 h-8 rounded-full bg-dark-surface text-[#EA580C] border border-[#EA580C]/30 flex items-center justify-center font-black text-xs shadow-xs">
                    01
                  </div>
                  <h4 className="text-sm font-black flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#EA580C]" />
                    <span>분기별 심리 정기 리체크</span>
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    강세장에서는 과신 편향이, 약세장에서는 손실회피 편향이 극대화됩니다. 시장 국면 전환기마다 재진단을 통해 심리 상태를 점검하세요.
                  </p>
                </div>

                {/* 2. 감정 배제 무감정 퀀트 자산배분 */}
                <div className="p-5 bg-box-bg border border-gray-300 space-y-2.5">
                  <div className="w-8 h-8 rounded-full bg-dark-surface text-[#EA580C] border border-[#EA580C]/30 flex items-center justify-center font-black text-xs shadow-xs">
                    02
                  </div>
                  <h4 className="text-sm font-black flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-emerald-700" />
                    <span>무감정 HRP 분산투자</span>
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    감정적 매매를 원천 차단하는 가장 확실한 방법은 기계적 분산입니다. 당신의 피비의 월간 계층적 리스크 패리티 모델을 확인하세요.
                  </p>
                  <div className="pt-1">
                    <Link
                      href="/monthly"
                      className="inline-flex items-center gap-1 text-xs font-bold text-black hover:underline"
                    >
                      <span>이달의 모델 포트폴리오 보기</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* 3. 맞춤 처방전 소장 & PB 상담 */}
                <div className="p-5 bg-box-bg border border-gray-300 space-y-2.5">
                  <div className="w-8 h-8 rounded-full bg-dark-surface text-[#EA580C] border border-[#EA580C]/30 flex items-center justify-center font-black text-xs shadow-xs">
                    03
                  </div>
                  <h4 className="text-sm font-black flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-blue-700" />
                    <span>처방전 출력 및 상담 연계</span>
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    PDF로 발급된 2페이지 맞춤 처방전을 매매 전 항상 곁에 두시고, 나의 편향을 보완하는 1:1 자산배분 솔루션을 요청하세요.
                  </p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={handlePrintPdf}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#EA580C] hover:underline cursor-pointer"
                    >
                      <span>처방전 PDF 다운로드</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* 4. 하단 Contact Us & 1:1 VIP 자산관리 상담 배너 (Monthly 스타일) */}
        {/* ============================================================ */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-4">
          <div className="p-6 sm:p-8 bg-linear-to-br from-amber-50/90 via-white to-amber-50/60 border border-black/20 text-gray-900 space-y-6 shadow-xs">
            <div className="space-y-2 text-center sm:text-left">
              <span className="text-xs font-bold text-[#EA580C] uppercase tracking-widest flex items-center justify-center sm:justify-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                당신의 피비 VIP 자산관리
              </span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                나의 투자 편향을 보완하는 맞춤형 포트폴리오가 필요하신가요?
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-2xl font-normal">
                감정과 충동을 배제한 <strong>HRP(계층적 리스크 패리티) 자산배분 모델</strong>과 룰 기반 분산 전략을 당신의 피비 전담 피비가 1:1로 설계해 드립니다.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <Link
                href="/support"
                className="w-full sm:w-auto px-6 py-3.5 bg-[#EA580C] hover:bg-[#c2410c] text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>1:1 상담 및 문의하기</span>
              </Link>
              <Link
                href="/monthly"
                className="w-full sm:w-auto px-6 py-3.5 bg-dark-surface hover:bg-dark-surface-hover text-white font-bold text-sm flex items-center justify-center gap-2 border border-black/15 transition-all cursor-pointer shadow-xs"
              >
                <Layers className="w-4 h-4" />
                <span>이달의 모델 포트폴리오 둘러보기</span>
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* ============================================================ */}
      {/* 5. 프리미엄 유료 혜택 안내 모달 (무료 회원 클릭 시) */}
      {/* ============================================================ */}
      {showPremiumModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 print:hidden">
          <div className="bg-white border border-black/15 max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl relative text-gray-900 animate-modal-in">
            <button
              onClick={() => setShowPremiumModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-black transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 bg-amber-50 border border-[#EA580C] flex items-center justify-center mx-auto text-[#EA580C]">
              <Lock className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <span className="text-xs font-bold text-[#EA580C] uppercase tracking-widest">
                프리미엄 멤버십 전용 혜택
              </span>
              <h3 className="text-xl font-black">
                정밀 컨설팅 처방전 PDF 출력
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed font-normal">
                고객 맞춤형 3페이지 정밀 행동편향 분석 및 영구 보관용 PDF 리포트 출력은 <strong className="text-black font-bold">프리미엄 회원</strong> 전용 서비스입니다.
              </p>
            </div>

            <div className="p-3.5 bg-box-bg border border-gray-300 space-y-2 text-xs text-gray-700">
              <div className="flex items-center gap-2 font-bold text-gray-900">
                <Sparkles className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>프리미엄 회원 제공 혜택</span>
              </div>
              <ul className="space-y-1 text-gray-600 pl-4 list-disc">
                <li>3페이지 고해상도 행동편향 맞춤 처방전 PDF 무제한 인쇄 및 소장</li>
                <li>1,000대 글로벌 주식 & ETF 원본 리서치 보고서 무제한 다운로드</li>
                <li>HRP 기반 글로벌 모델 포트폴리오 비중 실시간 열람</li>
                <li>1:1 전담 피비 자산배분 상담 우선 배정</li>
              </ul>
            </div>

            <div className="space-y-2 pt-2">
              <Link
                href="/subscribe"
                className="w-full py-3.5 bg-[#EA580C] hover:bg-[#c2410c] text-white font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
              >
                <span>프리미엄 멤버십 업그레이드</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={() => setShowPremiumModal(false)}
                className="w-full py-2.5 text-xs text-gray-500 hover:text-black font-medium transition-colors cursor-pointer"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 6. [PRINT ONLY] 브로셔 디자인 통일 고해상도 A4 PDF 인쇄 전용 레이아웃 */}
      {/* ============================================================ */}
      <div className="hidden print:block text-[#111111] bg-white max-w-[210mm] mx-auto font-sans leading-normal">
        {/* 인쇄 1페이지: 표지 및 19개 종합 진단 현황표 */}
        <div className="space-y-3">
          {/* 상단 기관용 블랙 마스트헤드 바 */}
          <div className="bg-[#111111] px-4 py-1.5 flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-[0.14em] text-[#EA580C] uppercase">
              BEHAVIORAL FINANCE CONSULTING REPORT
            </span>
            <span className="text-[9px] font-bold text-white/80 tracking-wide">
              https://yourpb.vercel.app
            </span>
          </div>

          {/* 리포트 타이틀 & 오렌지 구분선 */}
          <div className="border-b-2 border-[#EA580C] pb-2.5 space-y-0.5">
            <h1 className="text-[22px] font-black tracking-tight text-[#111111] leading-tight">
              당신의 피비
            </h1>
            <p className="text-[12px] font-extrabold text-[#EA580C] leading-snug">
              투자 행동 편향 정밀 진단 및 행동 교정 처방전
            </p>
            <p className="text-[9.5px] font-medium text-[#374151]">
              CFA Level III 기반 19대 투자 심리 편향 정량 진단 및 맞춤 교정 리포트
            </p>
          </div>

          {/* 메타데이터 스트립 */}
          <div className="bg-[#F9FAFB] border border-[#E5E7EB] px-3 py-1.5 flex items-center justify-between text-[9.5px] text-[#374151]">
            <div className="flex items-center gap-2">
              <span>공식 웹사이트: <strong className="text-[#111111]">https://yourpb.vercel.app</strong></span>
              <span className="text-[#D1D5DB]">|</span>
              <span>발행일자: <strong className="text-[#111111]">{new Date().toLocaleDateString('ko-KR')}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <span>고객명: <strong className="text-[#111111]">{initialUser?.name || '고객'} 님</strong></span>
              <span className="text-[#D1D5DB]">|</span>
              <span>주의 편향: <strong className="text-[#9A3412]">{totalBiasedCount}개 / 19개</strong></span>
            </div>
          </div>

          {/* 총평 콜아웃 박스 */}
          <div className="bg-[#FFF7ED] border border-[#E5E7EB] border-l-4 border-l-[#EA580C] px-3.5 py-2.5 space-y-1">
            <div className="text-[10.5px] font-extrabold text-[#9A3412] tracking-wide uppercase">
              EXECUTIVE SUMMARY (종합 진단 총평)
            </div>
            <p className="text-[10px] text-[#222222] leading-relaxed">
              본 리포트는 고객님의 무의식적 투자 심리 및 인지적 오류를 정량 진단하고 교정하기 위해 발행된 맞춤형 처방전입니다.
              진단 결과, 총 19개 핵심 편향 중 <strong className="text-[#9A3412]">{totalBiasedCount}개</strong>의 심리 편향에 집중 관리가 필요한 것으로 분석되었습니다.
            </p>
          </div>

          {/* 19개 편향 매트릭스 표 */}
          <div className="space-y-1">
            <div className="border-b border-[#111111] pb-1 text-[10.5px] font-extrabold text-[#111111]">
              19대 행동재무학 편향 진단 결과표
            </div>
            <table className="w-full text-[9px] border-collapse border border-[#E5E7EB]">
              <thead>
                <tr className="bg-[#111111] text-white">
                  <th className="py-1.5 px-1.5 text-center w-9 font-bold">No</th>
                  <th className="py-1.5 px-2 text-left font-bold">편향 명칭</th>
                  <th className="py-1.5 px-1.5 text-center w-20 font-bold">구분</th>
                  <th className="py-1.5 px-1.5 text-center w-20 font-bold">진단 결과</th>
                </tr>
              </thead>
              <tbody>
                {evaluatedQuestions.map((q, idx) => (
                  <tr
                    key={q.id}
                    className={
                      q.isBiased
                        ? 'bg-[#FFF7ED]'
                        : idx % 2 === 1
                        ? 'bg-[#F9FAFB]'
                        : 'bg-white'
                    }
                  >
                    <td className="border-b border-[#E5E7EB] py-1 px-1.5 text-center font-bold text-[#374151]">{q.id}</td>
                    <td className="border-b border-[#E5E7EB] py-1 px-2 font-medium text-[#111111]">
                      {q.name} <span className="text-[#6B7280]">({q.englishName})</span>
                    </td>
                    <td className="border-b border-[#E5E7EB] py-1 px-1.5 text-center text-[#374151]">{q.categoryLabel}</td>
                    <td className="border-b border-[#E5E7EB] py-1 px-1.5 text-center font-bold">
                      {q.isBiased ? (
                        <span className="text-[#9A3412]">주의 판정</span>
                      ) : (
                        <span className="text-[#374151]">정상</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 1페이지 하단 푸터 */}
          <div className="border-t border-[#E5E7EB] pt-2 mt-2 flex items-center justify-between text-[8.5px] text-[#6B7280]">
            <span>당신의 피비 (https://yourpb.vercel.app)  |  행동재무학 정밀 진단실</span>
            <span className="font-bold text-[#374151]">Page 1 / 2</span>
          </div>
        </div>

        {/* 인쇄 2페이지: 취약 편향별 맞춤 실천 솔루션 */}
        <div className="space-y-3 pt-4 break-before-page">
          <div className="bg-[#111111] px-4 py-1.5 flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-[0.14em] text-[#EA580C] uppercase">
              ACTION PLANS &amp; BEHAVIORAL PRESCRIPTION
            </span>
            <span className="text-[9px] font-bold text-white/80">
              {initialUser?.name || '고객'} 님 맞춤 처방전
            </span>
          </div>

          <div className="border-b-2 border-[#EA580C] pb-2">
            <h2 className="text-[17px] font-black text-[#111111]">
              취약 행동 편향 집중 처방 강령 (Action Plans)
            </h2>
            <p className="text-[9.5px] text-[#374151] pt-0.5">
              아래 항목들은 고객님의 장기 복리 수익률을 훼손할 수 있는 핵심 심리 약점입니다. 매매 실행 전 반드시 점검하십시오.
            </p>
          </div>

          {biasedList.length === 0 ? (
            <div className="p-8 bg-[#FFF7ED] border border-[#E5E7EB] border-l-4 border-l-[#EA580C] text-center space-y-2">
              <div className="text-sm font-extrabold text-[#9A3412]">우수한 심리 통제력 유지 중</div>
              <p className="text-xs text-[#374151]">
                주의 판정을 받은 편향이 없습니다. 현재의 룰 기반 분산투자 원칙을 꾸준히 고수하십시오.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {biasedList.map((q) => (
                <div
                  key={q.id}
                  className="p-3 border border-[#E5E7EB] border-l-4 border-l-[#EA580C] bg-[#F9FAFB] space-y-1.5 break-inside-avoid"
                >
                  <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-1">
                    <span className="font-extrabold text-[11px] text-[#111111]">
                      #{q.id}. {q.name} <span className="text-[#6B7280] font-semibold">({q.categoryLabel})</span>
                    </span>
                    <span className="text-[9px] bg-[#FFF7ED] text-[#9A3412] border border-[#EA580C]/40 px-1.5 py-0.5 font-bold">
                      집중 관리
                    </span>
                  </div>
                  <p className="text-[9.5px] text-[#374151] leading-snug">
                    <strong className="text-[#111111]">본질:</strong> {q.concept.definition}
                  </p>
                  <div className="space-y-0.5 pt-0.5">
                    <div className="text-[9px] font-extrabold text-[#9A3412] uppercase tracking-wide">
                      실천 극복 행동 체크리스트
                    </div>
                    <div className="grid grid-cols-1 gap-0.5 text-[9.5px] text-[#222222] pl-1">
                      {q.actionPlans.map((plan, i) => (
                        <div key={i} className="flex items-start gap-1.5">
                          <span className="text-[#EA580C] font-bold shrink-0">•</span>
                          <span>{plan}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 하단 면책 공고 */}
          <div className="p-2.5 bg-[#F9FAFB] border border-[#E5E7EB] text-[8px] text-[#6B7280] leading-relaxed">
            <strong className="text-[#374151]">[면책 공고 및 저작권 안내]</strong> 본 처방전은 투자 심리 학습 및 리스크 관리 참고 자료이며, 특정 유가증권의 매수·매도를 권유하거나 원금 및 수익률을 보장하지 않습니다. Copyright © 2026 당신의 피비. All Rights Reserved.
          </div>

          {/* 2페이지 하단 푸터 */}
          <div className="border-t border-[#E5E7EB] pt-2 mt-2 flex items-center justify-between text-[8.5px] text-[#6B7280]">
            <span>당신의 피비 (https://yourpb.vercel.app)  |  CONFIDENTIAL &amp; PROPRIETARY</span>
            <span className="font-bold text-[#374151]">Page 2 / 2</span>
          </div>
        </div>
      </div>
    </div>
  );
}
