import type { Metadata } from 'next';
import SimulatorClient from '@/components/SimulatorClient';

export const metadata: Metadata = {
  title: 'ETF 투자 시뮬레이터 | 당신의 피비',
  description:
    '주간 리포트 36종 글로벌 자산군 ETF와 실제 매크로 신호·핵심 뉴스·5/20주 시그널로 투자 타이밍을 연습하는 실전 시뮬레이터',
};

export default function SimulatorPage() {
  return <SimulatorClient />;
}
