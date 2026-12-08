import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { prisma } from './prisma';

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'g2a-compressores-internal-secret-2026'
);

export const SESSION_COOKIE = 'g2a_session';
export const LOGOUT_COOKIE = 'g2a_logged_out';

export interface SessionUsuario {
  id: string;
  nome: string;
  cargo: string;
  email: string;
  perfil: string;
}

export async function signSessionToken(user: SessionUsuario): Promise<string> {
  return new SignJWT({
    sub: user.id,
    nome: user.nome,
    cargo: user.cargo,
    email: user.email,
    perfil: user.perfil,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(SECRET);
}

export async function getCurrentUser(): Promise<SessionUsuario | null> {
  const cookieStore = cookies();
  const loggedOut = cookieStore.get(LOGOUT_COOKIE)?.value;
  if (loggedOut === '1') {
    return null;
  }

  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, SECRET);
      if (payload.sub) {
        const user = await prisma.usuario.findUnique({
          where: { id: String(payload.sub) },
          select: { id: true, nome: true, cargo: true, email: true, perfil: true, ativo: true },
        });
        if (user && user.ativo) {
          return {
            id: user.id,
            nome: user.nome,
            cargo: user.cargo,
            email: user.email,
            perfil: user.perfil,
          };
        }
      }
    } catch {
      // Fallback below
    }
  }

  // Default active session for initial internal preview (Alisson Castro — Administrador)
  const defaultAdmin = await prisma.usuario.findFirst({
    where: { ativo: true },
    orderBy: { createdAt: 'asc' },
    select: { id: true, nome: true, cargo: true, email: true, perfil: true },
  });

  return defaultAdmin ?? null;
}
