import fs from 'fs';
import path from 'path';

export interface MonthlyBriefData {
  title: string;
  edition: string;
  published_date: string;
  headline: string;
  sections: {
    macro: string;
    liquidity: string;
    momentum: string;
    strategy: string;
  };
}

/**
 * 월간 시황 마크다운 파일(monitors/monthly-brief.md)을 읽어와 파싱합니다.
 */
export function getMonthlyBrief(): MonthlyBriefData {
  // 프로젝트 내부의 src/content/monthly-brief.md 또는 monitors/monthly-brief.md 읽기
  const primaryPath = path.join(process.cwd(), 'src', 'content', 'monthly-brief.md');
  const monitorPath = path.join(process.cwd(), '..', 'monitors', 'monthly-brief.md');

  let fileContent = '';
  try {
    if (fs.existsSync(monitorPath)) {
      fileContent = fs.readFileSync(monitorPath, 'utf-8');
    } else if (fs.existsSync(primaryPath)) {
      fileContent = fs.readFileSync(primaryPath, 'utf-8');
    }
  } catch (err) {
    console.warn('Could not read external monthly-brief.md, using default fallback.', err);
  }

  // 기본 폴백 데이터 (파일 로드 실패 시에만 사용되는 범용 안내)
  const fallbackData: MonthlyBriefData = {
    title: '당신의 피비 월간 자산배분 브리프',
    edition: '최신호 준비 중',
    published_date: '-',
    headline: '최신 월간 자산배분 브리프를 불러오는 중입니다',
    sections: {
      macro: '최신 글로벌 매크로 및 경기/물가 사이클 진단 데이터를 준비 중입니다. 잠시 후 다시 확인해 주세요.',
      liquidity: '최신 금리·유동성 및 금융시장 리스크 지표 데이터를 준비 중입니다.',
      momentum: '최신 글로벌 자산군 및 ETF 상대강도 모멘텀 분석 데이터를 준비 중입니다.',
      strategy: '현재 모델 포트폴리오 비중은 상단의 차트 및 비중 리스트에서 확인하실 수 있습니다.',
    },
  };

  if (!fileContent) {
    return fallbackData;
  }

  try {
    const lines = fileContent.split('\n');
    let title = fallbackData.title;
    let edition = fallbackData.edition;
    let published_date = fallbackData.published_date;
    let headline = fallbackData.headline;

    let inFrontmatter = false;
    const contentLines: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line === '---') {
        if (!inFrontmatter && i === 0) {
          inFrontmatter = true;
          continue;
        } else if (inFrontmatter) {
          inFrontmatter = false;
          continue;
        }
      }

      if (inFrontmatter) {
        const colonIdx = line.indexOf(':');
        if (colonIdx > -1) {
          const key = line.slice(0, colonIdx).trim();
          const val = line.slice(colonIdx + 1).trim();
          if (key === 'title') title = val;
          if (key === 'edition') edition = val;
          if (key === 'published_date') published_date = val;
          if (key === 'headline') headline = val;
        }
      } else {
        contentLines.push(lines[i]);
      }
    }

    // 섹션 분리 (# 1. ..., # 2. ..., # 3. ..., # 4. ...)
    const fullBody = contentLines.join('\n');
    const extractSection = (secNum: number): string => {
      const regex = new RegExp(`(?:#+\\s*${secNum}\\.[^\\n]*\\n)([\\s\\S]*?)(?=(?:#+\\s*\\d+\\.)|$)`, 'i');
      const match = fullBody.match(regex);
      return match ? match[1].trim() : '';
    };

    const macro = extractSection(1) || fallbackData.sections.macro;
    const liquidity = extractSection(2) || fallbackData.sections.liquidity;
    const momentum = extractSection(3) || fallbackData.sections.momentum;
    const strategy = extractSection(4) || fallbackData.sections.strategy;

    return {
      title,
      edition,
      published_date,
      headline,
      sections: {
        macro,
        liquidity,
        momentum,
        strategy,
      },
    };
  } catch (e) {
    console.error('Failed to parse monthly-brief.md:', e);
    return fallbackData;
  }
}
