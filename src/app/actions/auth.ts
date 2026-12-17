'use server'

import { createClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { sendWelcomeEmail } from '@/lib/welcome-email';

export interface SignUpParams {
  name: string;
  email: string;
  password: string;
}

export interface SignInParams {
  email: string;
  password: string;
  redirectTo?: string;
}

/**
 * 회원가입(sign up) Action
 * - Supabase Auth에 사용자 정보를 전달해 계정을 생성합니다.
 * - 이메일 인증이 활성화된 상태여야 이메일 인증 완료 후 실제 로그인이 가능합니다.
 * - raw_user_meta_data에 이름을 전달하여 DB handle_new_user 트리거가 동작하게 합니다.
 */
export async function signUp(params: SignUpParams) {
  const supabase = await createClient();
  const { name, email, password } = params;

  if (!name || !email || !password) {
    return { error: '이름, 이메일, 비밀번호를 모두 입력해 주세요.' };
  }

  const { headers } = await import('next/headers');
  const headersList = await headers();
  const host = headersList.get('host') || '';
  const forwardedProto = headersList.get('x-forwarded-proto');
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1');
  const protocol = isLocal ? 'http' : (forwardedProto || 'https');
  const origin = process.env.NEXT_PUBLIC_SITE_URL || `${protocol}://${host}`;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  // 이메일 인증 없이 즉시 세션이 발급된 경우 바로 Welcome Letter 발송
  if (data.session && data.user?.email && data.user.user_metadata?.welcome_email_sent !== true) {
    try {
      const sent = await sendWelcomeEmail({ to: data.user.email, name });
      if (sent) {
        await supabase.auth.updateUser({ data: { welcome_email_sent: true } });
      }
    } catch (mailError) {
      console.warn('[SignUp] Welcome 이메일 발송 오류:', mailError);
    }
  }

  return {
    success: true,
    message: '회원가입 인증 메일이 발송되었습니다. 가입을 완료하려면 메일함에서 링크를 클릭해 주세요.'
  };
}

/**
 * 로그인(sign in) Action
 * - 이메일과 비밀번호로 로그인 처리합니다.
 * - 성공 시 지정된 redirectTo 또는 홈('/')으로 리다이렉트합니다.
 */
export async function signIn(params: SignInParams) {
  const supabase = await createClient();
  const { email, password, redirectTo } = params;

  if (!email || !password) {
    return { error: '이메일과 비밀번호를 입력해 주세요.' };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  // 로그인 성공 시 기존 데모 쿠키 초기화
  const cookieStore = await cookies();
  cookieStore.set('demo_user', '', { expires: new Date(0), path: '/' });
  cookieStore.set('demo_membership_status', '', { expires: new Date(0), path: '/' });

  const targetUrl = redirectTo && redirectTo.startsWith('/') ? redirectTo : '/';
  redirect(targetUrl);
}

/**
 * 로그아웃(sign out) Action
 * - 세션을 종료하고 홈('/')으로 리다이렉트합니다.
 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();

  // 로그아웃 시 기존 데모 쿠키 초기화
  const cookieStore = await cookies();
  cookieStore.set('demo_user', '', { expires: new Date(0), path: '/' });
  cookieStore.set('demo_membership_status', '', { expires: new Date(0), path: '/' });

  redirect('/');
}

/**
 * 현재 로그인 세션 사용자 조회(get session user) Action
 * - 현재 세션의 인증 사용자 및 DB 연동 프로필(멤버십 정보 포함)을 조회합니다.
 * - 비로그인 시 null을 반환합니다.
 */
export const getSessionUser = cache(async () => {
  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll();
  const hasAuthCookie = allCookies.some(
    (c) => c.name.startsWith('sb-') || c.name.includes('auth-token')
  );
  const isDemo = cookieStore.get('demo_user')?.value === 'true';

  // 1. 인증 쿠키도 없고 데모 쿠키도 없으면 원격 Auth 호출 없이 즉시 null 반환 (익명 방문자 초고속 응답)
  if (!hasAuthCookie && !isDemo) {
    return null;
  }

  // 2. 데모 쿠키만 있고 인증 쿠키가 없는 경우 즉시 데모 세션 반환
  if (!hasAuthCookie && isDemo) {
    const demoStatus = cookieStore.get('demo_membership_status')?.value;
    return {
      id: '00000000-0000-0000-0000-000000000000',
      email: 'demo@yourpb.com',
      name: '홍길동 피비',
      membership_status: demoStatus || 'premium',
      subscription_end_date: null,
    };
  }

  // 3. 인증 쿠키가 있는 경우 Supabase 서버 클라이언트를 통해 실제 세션 검증
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  // 실제 로그인 세션이 존재하는 경우 데모 쿠키와 관계없이 실제 세션을 최우선 보장
  if (user && !authError) {
    const { data: profile, error: dbError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (dbError || !profile) {
      // 트리거 미동작 등 일시적인 문제 발생 시 Auth 메타데이터를 기반으로 기본 객체 반환
      return {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || user.user_metadata?.full_name || user.user_metadata?.nickname || user.user_metadata?.user_name || '사용자',
        membership_status: 'free',
        subscription_end_date: null,
      };
    }

    return {
      id: profile.id,
      email: profile.email,
      name: profile.name || user.user_metadata?.name || user.user_metadata?.full_name || user.user_metadata?.nickname || user.user_metadata?.user_name || '사용자',
      membership_status: profile.membership_status,
      subscription_end_date: profile.subscription_end_date,
    };
  }

  // 4. 인증 토큰 검증 실패 또는 만료 시 데모 쿠키 확인
  if (isDemo) {
    const demoStatus = cookieStore.get('demo_membership_status')?.value;
    return {
      id: '00000000-0000-0000-0000-000000000000',
      email: 'demo@yourpb.com',
      name: '홍길동 피비',
      membership_status: demoStatus || 'premium',
      subscription_end_date: null,
    };
  }

  return null;
});

/**
 * 구글 소셜 로그인(sign in with Google) Action
 */
export async function signInWithGoogle(redirectTo?: string) {
  const supabase = await createClient();

  const { headers } = await import('next/headers');
  const headersList = await headers();
  const host = headersList.get('host') || '';
  const forwardedProto = headersList.get('x-forwarded-proto');
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1');
  const protocol = isLocal ? 'http' : (forwardedProto || 'https');
  const origin = process.env.NEXT_PUBLIC_SITE_URL || `${protocol}://${host}`;

  const nextPath = redirectTo && redirectTo.startsWith('/') ? redirectTo : '/';
  const callbackUrl = `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: callbackUrl,
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.url) {
    redirect(data.url);
  }
}

/**
 * 카카오 소셜 로그인(sign in with kakao) Action
 */
export async function signInWithKakao(redirectTo?: string) {
  const supabase = await createClient();

  const { headers } = await import('next/headers');
  const headersList = await headers();
  const host = headersList.get('host') || '';
  const forwardedProto = headersList.get('x-forwarded-proto');
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1');
  const protocol = isLocal ? 'http' : (forwardedProto || 'https');
  const origin = process.env.NEXT_PUBLIC_SITE_URL || `${protocol}://${host}`;

  const nextPath = redirectTo && redirectTo.startsWith('/') ? redirectTo : '/';
  const callbackUrl = `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'kakao',
    options: {
      redirectTo: callbackUrl,
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.url) {
    redirect(data.url);
  }
}

/**
 * 회원 탈퇴 Action
 * - 현재 로그인된 사용자의 Auth 계정 및 DB 프로필 데이터를 영구 삭제합니다.
 */
export async function deleteAccount() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: '로그인이 필요합니다.' };
    }

    // 1. Admin 클라이언트를 통해 Supabase Auth 계정 영구 삭제
    const { createAdminClient } = await import('@/lib/supabase-admin');
    const adminSupabase = createAdminClient();

    // 2. users 테이블 데이터 삭제
    await adminSupabase.from('users').delete().eq('id', user.id);

    // 3. auth.users 삭제
    const { error: deleteError } = await adminSupabase.auth.admin.deleteUser(user.id);
    if (deleteError) {
      console.error('Failed to delete auth user:', deleteError);
    }

    // 4. 세션 및 쿠키 전체 초기화
    await supabase.auth.signOut();
    const cookieStore = await cookies();
    cookieStore.set('demo_user', '', { expires: new Date(0), path: '/' });
    cookieStore.set('demo_membership_status', '', { expires: new Date(0), path: '/' });

    return { success: true };
  } catch (err: unknown) {
    console.error('deleteAccount execution failure:', err);
    const message = err instanceof Error ? err.message : '회원 탈퇴 처리 중 오류가 발생했습니다.';
    return { success: false, error: message };
  }
}


