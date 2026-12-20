import rawEvents from './simulator-events.json';

export interface MacroNewsEvent {
  /** YYYY-MM-DD (해당 날짜 이후 가장 가까운 주봉에 자동 매칭) */
  date: string;
  tag: string;
  title: string;
  summary: string;
  impact: 'bull' | 'bear' | 'neutral';
}

/**
 * 단일 진실 공급원(SSoT): src/data/simulator-events.json
 * - /weekly-update 및 /monthly-update 시 report/report-financial.py 가
 *   '주간 글로벌 top news 5'에서 핵심 1건을 자동 추가(중복 방지)합니다.
 */
export const SIMULATOR_EVENTS: MacroNewsEvent[] = rawEvents as MacroNewsEvent[];
