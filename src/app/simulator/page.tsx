import type { Metadata } from 'next';
import { getSessionUser } from '@/app/actions/auth';
import Header from '@/components/Header';
import SimulatorClient from '@/components/SimulatorClient';

export const metadata: Metadata = {
  title: 'ETF 투자 시뮬레이터 | 당신의 피비',
  description:
    '주간 리포트 36종 글로벌 자산군 ETF와 실제 매크로 신호·핵심 뉴스·5/20주 시그널로 투자 타이밍을 연습하는 실전 시뮬레이터',
};

export default async function SimulatorPage() {
  const user = await getSessionUser();
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <Header initialUser={user} />
      <main className="flex-1">
        <SimulatorClient />
      </main>
    </div>
  );
}
