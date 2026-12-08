import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { todayISO } from '@/lib/format';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const weekStart = searchParams.get('weekStart');

  const today = todayISO();

  const [
    compromissosHoje,
    locacoesAtivasCount,
    faturasPendentesCount,
    orcamentosAbertosCount,
    agendaItens,
    locacoesResumo,
    faturasResumo,
    recibosResumo,
    orcamentosResumo,
  ] = await Promise.all([
    prisma.agendaAtendimento.count({
      where: { data: today, status: { notIn: ['feriado', 'ferias', 'a_programar'] } },
    }),
    prisma.locacao.count({
      where: { status: { in: ['ativo', 'a_vencer'] } },
    }),
    prisma.reciboFatura.count({
      where: { tipo: 'fatura', status: { in: ['salvo', 'emitido'] } },
    }),
    prisma.orcamentoOficina.count({
      where: { excluido: false, status: { in: ['aberto', 'em_analise'] } },
    }),
    prisma.agendaAtendimento.findMany({
      where: weekStart
        ? {
            data: { gte: weekStart },
            status: { not: 'a_programar' },
          }
        : { status: { not: 'a_programar' } },
      include: {
        tecnico: { select: { id: true, nome: true } },
        cliente: { select: { id: true, razaoSocial: true } },
      },
      orderBy: [{ data: 'asc' }, { hora: 'asc' }],
      take: 6,
    }),
    prisma.locacao.findMany({
      include: {
        cliente: { select: { razaoSocial: true } },
        equipamento: { select: { descricao: true } },
      },
      orderBy: { proximaFatura: 'asc' },
      take: 5,
    }),
    prisma.reciboFatura.findMany({
      where: { tipo: 'fatura' },
      include: { cliente: { select: { razaoSocial: true } } },
      orderBy: { createdAt: 'desc' },
      take: 3,
    }),
    prisma.reciboFatura.findMany({
      where: { tipo: 'recibo' },
      include: { cliente: { select: { razaoSocial: true } } },
      orderBy: { createdAt: 'desc' },
      take: 3,
    }),
    prisma.orcamentoOficina.findMany({
      where: { excluido: false },
      include: { cliente: { select: { razaoSocial: true } } },
      orderBy: { createdAt: 'desc' },
      take: 3,
    }),
  ]);

  return NextResponse.json({
    kpis: {
      compromissosHoje,
      locacoesAtivas: locacoesAtivasCount,
      faturasPendentes: faturasPendentesCount,
      orcamentosAbertos: orcamentosAbertosCount,
    },
    agendaItens,
    locacoesResumo,
    faturasResumo,
    recibosResumo,
    orcamentosResumo,
  });
}
