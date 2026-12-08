import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { LOGOUT_COOKIE, SESSION_COOKIE, signSessionToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json().catch(() => ({}));
  if (!email || !password) {
    return NextResponse.json({ error: 'Informe e-mail e senha.' }, { status: 400 });
  }

  const user = await prisma.usuario.findUnique({ where: { email: String(email).trim() } });
  if (!user || !user.ativo) {
    return NextResponse.json({ error: 'Usuário não encontrado ou inativo.' }, { status: 401 });
  }

  const valid = await bcrypt.compare(String(password), user.senhaHash);
  if (!valid) {
    return NextResponse.json({ error: 'Senha incorreta.' }, { status: 401 });
  }

  const token = await signSessionToken({
    id: user.id,
    nome: user.nome,
    cargo: user.cargo,
    email: user.email,
    perfil: user.perfil,
  });

  const res = NextResponse.json({
    user: {
      id: user.id,
      nome: user.nome,
      cargo: user.cargo,
      email: user.email,
      perfil: user.perfil,
    },
  });

  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  res.cookies.delete(LOGOUT_COOKIE);

  return res;
}
