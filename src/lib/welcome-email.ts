import nodemailer from 'nodemailer';
import { SITE_CONFIG } from '@/config/site';

export interface SendWelcomeEmailParams {
  to: string;
  name?: string | null;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * 당신의 피비 신규 가입자용 Welcome Letter HTML 생성
 */
export function buildWelcomeEmailHtml(memberName?: string | null): string {
  const safeName = escapeHtml((memberName || '회원').trim() || '회원');

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="x-apple-disable-message-reformatting">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>당신의 피비에 오신 것을 환영합니다 | 3단계 시작 가이드</title>
  <style type="text/css">
    html, body, table, td, p, a, span, div, h1, h2, h3 {
      -webkit-text-size-adjust: 100% !important;
      -ms-text-size-adjust: 100% !important;
      text-size-adjust: 100% !important;
    }
    div, p {
      max-height: 999999px;
    }
    .mobile-btn {
      white-space: nowrap !important;
      display: inline-block !important;
      word-break: keep-all !important;
    }
    @media only screen and (max-width: 480px) {
      .mobile-pad {
        padding: 20px 16px !important;
      }
      .mobile-btn {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
        text-align: center !important;
        padding: 13px 16px !important;
        font-size: 13.5px !important;
      }
      .mobile-title {
        font-size: 20px !important;
        line-height: 1.35 !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #F9F8F6; font-family: -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1F1F1F; word-break: keep-all;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F9F8F6; padding: 16px 0; width: 100%;">
    <tr>
      <td align="center" style="padding: 0 8px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; width: 100%; background-color: #FFFFFF; border: 1.5px solid #1F1F1F; box-shadow: 4px 4px 0px rgba(31,31,31,0.08);">

          <!-- 1. 상단 브랜드 헤더 -->
          <tr>
            <td style="background-color: #1F1F1F; padding: 24px 22px; text-align: left;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <span style="display: inline-block; background-color: #EA580C; color: #FFFFFF; font-size: 11px; font-weight: 800; padding: 4px 10px; letter-spacing: 0.5px;">당신의 피비 · WELCOME</span>
                  </td>
                  <td align="right" style="color: #D1D5DB; font-size: 11px; font-weight: 600;">
                    자기주도 글로벌 자산관리
                  </td>
                </tr>
              </table>
              <h1 class="mobile-title" style="color: #FFFFFF; font-size: 22px; font-weight: 800; margin: 14px 0 6px 0; line-height: 1.35; letter-spacing: -0.4px;">
                회원가입을 진심으로 환영합니다
              </h1>
              <p style="color: #E5E7EB; font-size: 13.5px; line-height: 1.55; margin: 0;">
                복잡한 금융 데이터 대신, 3단계 순서만 따라오시면 누구나 흔들리지 않는 나만의 ETF 포트폴리오를 설계할 수 있습니다.
              </p>
            </td>
          </tr>

          <!-- 2. 인사말 섹션 -->
          <tr>
            <td class="mobile-pad" style="padding: 26px 22px 10px 22px;">
              <p style="font-size: 14.5px; color: #1F1F1F; line-height: 1.7; margin: 0 0 14px 0;">
                안녕하세요, <strong>${safeName}</strong> 회원님.
              </p>
              <p style="font-size: 14px; color: #4B5563; line-height: 1.7; margin: 0 0 16px 0;">
                <strong style="color: #1F1F1F;">당신의 피비</strong>는 급등주 추천이 아니라, 글로벌 ETF를 기둥으로 삼아 스스로 자산을 지킬 수 있도록 돕는 디지털 자산관리 플랫폼입니다.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #FFF7ED; border-left: 4px solid #EA580C; margin-bottom: 8px;">
                <tr>
                  <td style="padding: 14px 16px;">
                    <div style="font-size: 11.5px; font-weight: 800; color: #9A3412; margin-bottom: 4px;">
                      처음 방문하셨나요?
                    </div>
                    <div style="font-size: 13.5px; font-weight: 700; color: #1F1F1F; line-height: 1.55;">
                      사이트에 접속하신 뒤 아래 <span style="color: #EA580C;">3단계 탑다운(Top-Down) 순서</span>대로만 둘러보셔도 핵심 기능을 100% 활용하실 수 있습니다.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 3. 초보자용 핵심 4단계 투자 가이드 -->
          <tr>
            <td class="mobile-pad" style="padding: 16px 22px 8px 22px;">
              <h2 style="font-size: 16px; font-weight: 800; color: #1F1F1F; margin: 0 0 14px 0; padding-bottom: 8px; border-bottom: 2px solid #1F1F1F;">
                초보자도 5분 만에 따라 하는 핵심 4단계 투자 가이드
              </h2>

              <!-- STEP 1 -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F9F8F6; border: 1px solid #E5E7EB; margin-bottom: 14px;">
                <tr>
                  <td style="padding: 18px 16px;">
                    <div style="margin-bottom: 8px;">
                      <span style="display: inline-block; background-color: #EA580C; color: #FFFFFF; font-size: 11px; font-weight: 800; padding: 3px 8px; margin-right: 6px;">STEP 1</span>
                      <span style="display: inline-block; background-color: #FFF7ED; color: #9A3412; border: 1px solid #FDBA74; font-size: 11px; font-weight: 700; padding: 2px 8px;">자산배분 · 큰 숲 보기</span>
                    </div>
                    <h3 style="font-size: 15px; font-weight: 800; color: #1F1F1F; margin: 0 0 8px 0; line-height: 1.4;">
                      먼저 시장의 큰 흐름과 내 비중의 틀을 잡으세요
                    </h3>
                    <p style="font-size: 13.5px; color: #4B5563; line-height: 1.65; margin: 0 0 10px 0;">
                      지금 금리와 유동성이 공격적으로 투자할 때인지, 현금을 쥐고 방어할 때인지 거시경제 나침반을 먼저 확인합니다.
                    </p>
                    <div style="background-color: #FFFFFF; border: 1px solid #E5E7EB; padding: 10px 12px; font-size: 12.5px; color: #1F1F1F; line-height: 1.55; margin-bottom: 14px;">
                      <strong style="color: #9A3412;">실전 팁:</strong> 처음에는 <strong>이달의 피비 모델 포트폴리오</strong> 비중(예: 주식·대체자산·현금 비율)을 기준점으로 참고하시면 훨씬 쉽습니다.
                    </div>
                    <a href="https://yourpb.vercel.app/macro" target="_blank" class="mobile-btn" style="display: inline-block; background-color: #1F1F1F; color: #FFFFFF; font-size: 12.5px; font-weight: 700; text-decoration: none; padding: 10px 16px;">
                      1단계 · 이달의 거시 국면 확인하기 →
                    </a>
                  </td>
                </tr>
              </table>

              <!-- STEP 2 -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F9F8F6; border: 1px solid #E5E7EB; margin-bottom: 14px;">
                <tr>
                  <td style="padding: 18px 16px;">
                    <div style="margin-bottom: 8px;">
                      <span style="display: inline-block; background-color: #1F1F1F; color: #FFFFFF; font-size: 11px; font-weight: 800; padding: 3px 8px; margin-right: 6px;">STEP 2</span>
                      <span style="display: inline-block; background-color: #FFFFFF; color: #1F1F1F; border: 1px solid #D1D5DB; font-size: 11px; font-weight: 700; padding: 2px 8px;">ETF 탐색 · 기둥 세우기</span>
                    </div>
                    <h3 style="font-size: 15px; font-weight: 800; color: #1F1F1F; margin: 0 0 8px 0; line-height: 1.4;">
                      비중에 맞춰 내 자산의 기둥이 될 ETF를 고르세요
                    </h3>
                    <p style="font-size: 13.5px; color: #4B5563; line-height: 1.65; margin: 0 0 10px 0;">
                      미국 및 국내 상장 글로벌 대표 ETF 308종목 중에서 시장지수, 섹터, 채권, 배당 등 내 목적에 맞는 기둥을 탐색합니다.
                    </p>
                    <div style="background-color: #FFFFFF; border: 1px solid #E5E7EB; padding: 10px 12px; font-size: 12.5px; color: #1F1F1F; line-height: 1.55; margin-bottom: 14px;">
                      <strong style="color: #9A3412;">실전 팁:</strong> ETF를 두 개 이상 담을 때는 <strong>듀오 엑스레이(중복도 진단)</strong>로 속 종목이 겹치지 않는지 꼭 점검해 보세요. (듀오 엑스레이는 인스타그램에 연재되고 있습니다.)
                    </div>
                    <a href="https://yourpb.vercel.app/etf" target="_blank" class="mobile-btn" style="display: inline-block; background-color: #1F1F1F; color: #FFFFFF; font-size: 12.5px; font-weight: 700; text-decoration: none; padding: 10px 16px;">
                      2단계 · 글로벌 ETF 목록 둘러보기 →
                    </a>
                  </td>
                </tr>
              </table>

              <!-- STEP 3 -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F9F8F6; border: 1px solid #E5E7EB; margin-bottom: 20px;">
                <tr>
                  <td style="padding: 18px 16px;">
                    <div style="margin-bottom: 8px;">
                      <span style="display: inline-block; background-color: #1F1F1F; color: #FFFFFF; font-size: 11px; font-weight: 800; padding: 3px 8px; margin-right: 6px;">STEP 3</span>
                      <span style="display: inline-block; background-color: #FFFFFF; color: #1F1F1F; border: 1px solid #D1D5DB; font-size: 11px; font-weight: 700; padding: 2px 8px;">ETF 엑스레이 · 속살 투시</span>
                    </div>
                    <h3 style="font-size: 15px; font-weight: 800; color: #1F1F1F; margin: 0 0 8px 0; line-height: 1.4;">
                      ETF 속 구성종목을 정밀하게 점검하세요
                    </h3>
                    <p style="font-size: 13.5px; color: #4B5563; line-height: 1.65; margin: 0 0 14px 0;">
                      선택한 ETF 속에 어떤 종목이 몇 % 담겨 있는지, 국가·섹터 비중과 120주 주가 흐름을 한눈에 투시합니다.
                    </p>
                    <a href="https://yourpb.vercel.app/etf/SPY" target="_blank" class="mobile-btn" style="display: inline-block; background-color: #1F1F1F; color: #FFFFFF; font-size: 12.5px; font-weight: 700; text-decoration: none; padding: 10px 16px;">
                      3단계 · 대표 ETF(SPY) 엑스레이 투시하기 →
                    </a>
                  </td>
                </tr>
              </table>

              <!-- STEP 4: 개별종목 리서치 -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F9F8F6; border: 1px solid #E5E7EB; margin-bottom: 20px;">
                <tr>
                  <td style="padding: 18px 16px;">
                    <div style="margin-bottom: 8px;">
                      <span style="display: inline-block; background-color: #EA580C; color: #FFFFFF; font-size: 11px; font-weight: 800; padding: 3px 8px; margin-right: 6px;">STEP 4</span>
                      <span style="display: inline-block; background-color: #FFF7ED; color: #9A3412; border: 1px solid #FDBA74; font-size: 11px; font-weight: 700; padding: 2px 8px;">개별종목 리서치 · 나무 보기</span>
                    </div>
                    <h3 style="font-size: 15px; font-weight: 800; color: #1F1F1F; margin: 0 0 8px 0; line-height: 1.4;">
                      ETF 속 핵심 우량주와 보유 대형주를 진단하세요
                    </h3>
                    <p style="font-size: 13.5px; color: #4B5563; line-height: 1.65; margin: 0 0 14px 0;">
                      검색창에 종목명이나 티커를 입력하시면 1,000여 개 국내외 우량주의 재무 건전성과 120주 주봉 흐름을 바로 확인하실 수 있습니다.
                    </p>
                    <a href="https://yourpb.vercel.app/stock/NVDA" target="_blank" class="mobile-btn" style="display: inline-block; background-color: #1F1F1F; color: #FFFFFF; font-size: 12.5px; font-weight: 700; text-decoration: none; padding: 10px 16px;">
                      4단계 · 대표 개별종목(NVDA) 진단하기 →
                    </a>
                  </td>
                </tr>
              </table>

              <!-- 4. 플러스 활용 가이드 (PLUS 1~4) -->
              <h2 style="font-size: 16px; font-weight: 800; color: #1F1F1F; margin: 0 0 14px 0; padding-bottom: 8px; border-bottom: 2px solid #1F1F1F;">
                자기주도 투자 역량을 키우는 PLUS 도구 4가지
              </h2>

              <!-- PLUS 1: 선행학습실 -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #FFFFFF; border: 1px solid #E5E7EB; margin-bottom: 14px;">
                <tr>
                  <td style="padding: 18px 16px;">
                    <div style="margin-bottom: 8px;">
                      <span style="display: inline-block; background-color: #EA580C; color: #FFFFFF; font-size: 11px; font-weight: 800; padding: 3px 8px; margin-right: 6px;">PLUS 1</span>
                      <span style="display: inline-block; background-color: #FFF7ED; color: #9A3412; border: 1px solid #FDBA74; font-size: 11px; font-weight: 700; padding: 2px 8px;">이론 학습 · 50강</span>
                    </div>
                    <h3 style="font-size: 15px; font-weight: 800; color: #1F1F1F; margin: 0 0 8px 0; line-height: 1.4;">
                      선행학습실 50강으로 가볍게 시작하세요
                    </h3>
                    <p style="font-size: 13.5px; color: #4B5563; line-height: 1.65; margin: 0 0 14px 0;">
                      자산관리 기초부터 절세·리밸런싱까지 50일 코스로 부담 없이 익히실 수 있습니다.
                    </p>
                    <a href="https://yourpb.vercel.app/learning" target="_blank" class="mobile-btn" style="display: inline-block; background-color: #1F1F1F; color: #FFFFFF; font-size: 12.5px; font-weight: 700; text-decoration: none; padding: 10px 16px;">
                      PLUS 1 · 선행학습실 바로가기 →
                    </a>
                  </td>
                </tr>
              </table>

              <!-- PLUS 2: 행동 편향 진단 -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #FFFFFF; border: 1px solid #E5E7EB; margin-bottom: 14px;">
                <tr>
                  <td style="padding: 18px 16px;">
                    <div style="margin-bottom: 8px;">
                      <span style="display: inline-block; background-color: #1F1F1F; color: #FFFFFF; font-size: 11px; font-weight: 800; padding: 3px 8px; margin-right: 6px;">PLUS 2</span>
                      <span style="display: inline-block; background-color: #F9F8F6; color: #1F1F1F; border: 1px solid #D1D5DB; font-size: 11px; font-weight: 700; padding: 2px 8px;">심리 점검 · 19대 편향</span>
                    </div>
                    <h3 style="font-size: 15px; font-weight: 800; color: #1F1F1F; margin: 0 0 8px 0; line-height: 1.4;">
                      내 투자 심리와 무의식 실수 원인을 1분 만에 점검하세요
                    </h3>
                    <p style="font-size: 13.5px; color: #4B5563; line-height: 1.65; margin: 0 0 14px 0;">
                      매수 전 CFA 기반 행동재무학 진단실(19대 투자 편향)로 흔들리는 심리와 뇌동매매를 미리 예방합니다.
                    </p>
                    <a href="https://yourpb.vercel.app/diagnosis" target="_blank" class="mobile-btn" style="display: inline-block; background-color: #1F1F1F; color: #FFFFFF; font-size: 12.5px; font-weight: 700; text-decoration: none; padding: 10px 16px;">
                      PLUS 2 · 1분 편향 진단하기 →
                    </a>
                  </td>
                </tr>
              </table>

              <!-- PLUS 3: ETF 투자 시뮬레이터 -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #FFFFFF; border: 1px solid #E5E7EB; border-left: 4px solid #EA580C; margin-bottom: 14px;">
                <tr>
                  <td style="padding: 18px 16px;">
                    <div style="margin-bottom: 8px;">
                      <span style="display: inline-block; background-color: #EA580C; color: #FFFFFF; font-size: 11px; font-weight: 800; padding: 3px 8px; margin-right: 6px;">PLUS 3</span>
                      <span style="display: inline-block; background-color: #FFF7ED; color: #9A3412; border: 1px solid #FDBA74; font-size: 11px; font-weight: 700; padding: 2px 8px;">실전 연습 · 시뮬레이터</span>
                    </div>
                    <h3 style="font-size: 15px; font-weight: 800; color: #1F1F1F; margin: 0 0 8px 0; line-height: 1.4;">
                      36종 ETF · 매크로 · 월별 핵심 뉴스로 실전 매매 타이밍을 훈련하세요
                    </h3>
                    <p style="font-size: 13.5px; color: #4B5563; line-height: 1.65; margin: 0 0 14px 0;">
                      실제 2022~2026년 매크로 신호·월별 핵심 뉴스·5/20주 시그널을 보며 25/50/100% 분할 매매와 블라인드 도전을 연습하실 수 있습니다.
                    </p>
                    <a href="https://yourpb.vercel.app/simulator" target="_blank" class="mobile-btn" style="display: inline-block; background-color: #EA580C; color: #FFFFFF; font-size: 12.5px; font-weight: 700; text-decoration: none; padding: 10px 16px;">
                      PLUS 3 · ETF 투자 시뮬레이터 실행하기 →
                    </a>
                  </td>
                </tr>
              </table>

              <!-- PLUS 4: 인스타그램 릴스 연재 -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #FFFFFF; border: 1px solid #E5E7EB; border-left: 4px solid #833AB4; margin-bottom: 10px;">
                <tr>
                  <td style="padding: 18px 16px;">
                    <div style="margin-bottom: 8px;">
                      <span style="display: inline-block; background-color: #833AB4; color: #FFFFFF; font-size: 11px; font-weight: 800; padding: 3px 8px; margin-right: 6px;">PLUS 4</span>
                      <span style="display: inline-block; background-color: #FAF5FF; color: #833AB4; border: 1px solid #E9D5FF; font-size: 11px; font-weight: 700; padding: 2px 8px;">릴스 연재 · 월~금·일 저녁 7시</span>
                    </div>
                    <h3 style="font-size: 15px; font-weight: 800; color: #1F1F1F; margin: 0 0 8px 0; line-height: 1.4;">
                      인스타그램 릴스로 1주·5주 1등 ETF와 시황 브리핑을 받아보세요
                    </h3>
                    <p style="font-size: 13.5px; color: #4B5563; line-height: 1.65; margin: 0 0 14px 0;">
                      퇴근길 저녁 7시(토요일 휴식), 1주·5주 최우수 ETF 팩트 브리핑과 듀오 엑스레이, 주간 거실 피비룸 릴스를 연재합니다.
                    </p>
                    <a href="https://www.instagram.com/yourpb_hong/" target="_blank" class="mobile-btn" style="display: inline-block; background-color: #833AB4; color: #FFFFFF; font-size: 12.5px; font-weight: 700; text-decoration: none; padding: 10px 16px;">
                      PLUS 4 · 인스타그램 릴스 보러가기 →
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 5. 회원 vs 프리미엄 회원 서비스 비교 -->
          <tr>
            <td class="mobile-pad" style="padding: 12px 22px 24px 22px;">
              <h2 style="font-size: 16px; font-weight: 800; color: #1F1F1F; margin: 0 0 6px 0; padding-bottom: 8px; border-bottom: 2px solid #1F1F1F;">
                회원 등급별 제공 서비스 안내
              </h2>
              <p style="font-size: 13px; color: #4B5563; line-height: 1.6; margin: 0 0 14px 0;">
                지금 바로 무료로 쓰실 수 있는 기능과, 프리미엄 멤버십 가입 시 추가로 열리는 VIP 혜택을 확인해 보세요.
              </p>

              <!-- 무료 회원 카드 -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F9F8F6; border: 1px solid #D1D5DB; margin-bottom: 14px;">
                <tr>
                  <td style="padding: 16px;">
                    <div style="margin-bottom: 10px;">
                      <span style="display: inline-block; background-color: #4B5563; color: #FFFFFF; font-size: 11px; font-weight: 800; padding: 3px 8px;">무료 회원 (현재 적용 중)</span>
                    </div>
                    <p style="font-size: 13px; color: #1F1F1F; font-weight: 700; margin: 0 0 8px 0;">
                      회원가입만 하셔도 아래 핵심 도구를 바로 이용하실 수 있습니다.
                    </p>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size: 13px; color: #4B5563; line-height: 1.65;">
                      <tr><td style="padding: 2px 0;">1. 글로벌 거시경제 기본 흐름 및 308종 ETF 엑스레이 탐색</td></tr>
                      <tr><td style="padding: 2px 0;">2. 1,000여 개 글로벌 우량주 기본 브리프 및 <strong>투자 대가 상위 3인 시그널</strong></td></tr>
                      <tr><td style="padding: 2px 0;">3. CFA 기반 19대 투자 심리 편향 진단실 &amp; 선행학습 웹 열람</td></tr>
                      <tr><td style="padding: 2px 0;">4. 관심 종목·ETF 찜하기(위시리스트) 관리</td></tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- 프리미엄 유료 회원 카드 -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #FFF7ED; border: 2px solid #EA580C; margin-bottom: 18px;">
                <tr>
                  <td style="padding: 18px 16px;">
                    <div style="margin-bottom: 10px;">
                      <span style="display: inline-block; background-color: #EA580C; color: #FFFFFF; font-size: 11px; font-weight: 800; padding: 3px 8px; margin-right: 6px;">프리미엄 회원 (VIP)</span>
                      <span style="font-size: 12px; font-weight: 800; color: #9A3412;">월 ₩5,000 · 언제든 해지 가능</span>
                    </div>
                    <p style="font-size: 13.5px; color: #1F1F1F; font-weight: 800; margin: 0 0 10px 0; line-height: 1.5;">
                      유료 멤버십에 가입하시면, 전문가 수준의 정밀 데이터와 실시간 알림이 모두 열립니다.
                    </p>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size: 13px; color: #1F1F1F; line-height: 1.65;">
                      <tr><td style="padding: 3px 0;"><strong style="color: #9A3412;">[시그널 전체]</strong> 월가 투자 대가 <strong>20인 전체 AI 매매 시그널</strong> &amp; 신뢰도 점수 무제한 열람</td></tr>
                      <tr><td style="padding: 3px 0;"><strong style="color: #9A3412;">[유료 소장]</strong> 주식·ETF 2P 정밀 리포트, 주간·월간 리포트, 선행학습 슬라이드 <strong>고화질 PDF 멤버십 전용 다운로드</strong></td></tr>
                      <tr><td style="padding: 3px 0;"><strong style="color: #9A3412;">[실시간 알림]</strong> 모델 포트폴리오 매매·리밸런싱 발생 시 <strong>VIP 이메일 속보</strong> 및 월간 브리프 수신</td></tr>
                      <tr><td style="padding: 3px 0;"><strong style="color: #9A3412;">[매크로 심층]</strong> VIP 거시경제 심층 지표 및 자산배분 모델 전체 조회</td></tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- 메인 CTA 버튼 -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center" style="padding-bottom: 10px;">
                    <a href="https://yourpb.vercel.app" target="_blank" class="mobile-btn" style="display: block; background-color: #EA580C; color: #FFFFFF; font-size: 14px; font-weight: 800; text-decoration: none; padding: 14px 20px; text-align: center;">
                      당신의 피비 홈에서 1단계부터 시작하기 →
                    </a>
                  </td>
                </tr>
                <tr>
                  <td align="center">
                    <a href="https://yourpb.vercel.app/subscribe" target="_blank" class="mobile-btn" style="display: block; background-color: #FFFFFF; color: #1F1F1F; border: 1.5px solid #1F1F1F; font-size: 13.5px; font-weight: 800; text-decoration: none; padding: 12px 20px; text-align: center;">
                      프리미엄 멤버십 혜택 자세히 보기
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 6. 푸터 영역 -->
          <tr>
            <td style="background-color: #F9F8F6; padding: 18px 22px; border-top: 1px solid #E5E7EB; text-align: left;">
              <p style="font-size: 11.5px; color: #4B5563; line-height: 1.65; margin: 0 0 8px 0;">
                <strong>당신의 피비</strong> | 글로벌 ETF 자산배분 플랫폼<br/>
                웹사이트: <a href="${SITE_CONFIG.siteUrl}" style="color: #9A3412; text-decoration: underline;">${SITE_CONFIG.siteUrl}</a><br/>
                고객센터: ${SITE_CONFIG.phone} &nbsp;|&nbsp; 이메일: ${SITE_CONFIG.email}
              </p>
              <p style="font-size: 10.5px; color: #6B7280; line-height: 1.55; margin: 0;">
                본 메일은 당신의 피비 신규 회원가입 안내를 위해 발송되었습니다. 본 메일에 포함된 정보는 투자 판단의 참고 자료이며, 최종 투자 결정과 책임은 투자자 본인에게 있습니다.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * 신규 가입자 Welcome Letter 발송
 * - RESEND_API_KEY 우선 사용, 미설정 시 SMTP(Gmail 등)로 발송
 * - 발송 실패 시에도 회원가입/로그인 흐름을 막지 않도록 false만 반환
 */
export async function sendWelcomeEmail({ to, name }: SendWelcomeEmailParams): Promise<boolean> {
  if (!to || !to.includes('@')) {
    return false;
  }

  const subject = '[당신의 피비] 회원가입을 환영합니다 — 3단계 시작 가이드';
  const html = buildWelcomeEmailHtml(name);

  // 1) Resend API 시도
  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    try {
      const fromAddress = process.env.RESEND_FROM || '당신의 피비 <brief@yourpb.com>';
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [to],
          subject,
          html,
        }),
      });

      if (res.ok) {
        return true;
      }
      console.warn('[WelcomeEmail] Resend API 응답 오류:', res.status, await res.text());
    } catch (error) {
      console.warn('[WelcomeEmail] Resend 발송 실패:', error);
    }
  }

  // 2) SMTP 시도 (Gmail 등)
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT || '587');
  const smtpUser = process.env.SMTP_USER;
  const smtpPassword = process.env.SMTP_PASSWORD;
  const smtpFrom = process.env.SMTP_FROM || smtpUser;

  if (smtpHost && smtpUser && smtpPassword && smtpFrom) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPassword,
        },
      });

      await transporter.sendMail({
        from: `"당신의 피비" <${smtpFrom}>`,
        to,
        subject,
        html,
      });

      return true;
    } catch (error) {
      console.warn('[WelcomeEmail] SMTP 발송 실패:', error);
    }
  }

  console.warn('[WelcomeEmail] 이메일 발송 설정(RESEND_API_KEY 또는 SMTP_*)이 없어 발송을 건너뛰었습니다.');
  return false;
}
