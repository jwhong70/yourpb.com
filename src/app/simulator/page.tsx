import type { Metadata } from 'next';
import { getSessionUser } from '@/app/actions/auth';
import Header from '@/components/Header';
import SimulatorClient from '@/components/SimulatorClient';

export const metadata: Metadata = {
  title: 'ETF 투자 시뮬레이터 | 당신의 피비',
  description:
    '대표 36종 및 순수 1배수 전체 ETF와 실제 매크로 신호·핵심 뉴스·5/20주 시그널로 투자 타이밍을 연습하는 실전 시뮬레이터',
};

interface SimulatorPageProps {
  searchParams: Promise<{ ticker?: string }>;
}

export default async function SimulatorPage({ searchParams }: SimulatorPageProps) {
  const [user, sp] = await Promise.all([getSessionUser(), searchParams]);
  const initialTicker = typeof sp.ticker === 'string' ? sp.ticker.trim().toUpperCase() : '';
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <Header initialUser={user} />
      <main className="flex-1">
        <SimulatorClient initialTicker={initialTicker} />
      </main>
    </div>
  );
}
