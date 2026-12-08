import { NextResponse } from 'next/server';
import { LOGOUT_COOKIE, SESSION_COOKIE } from '@/lib/auth';

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  res.cookies.set(LOGOUT_COOKIE, '1', {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
