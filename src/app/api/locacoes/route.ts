import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { addExactDays, daysUntil, todayISO } from '@/lib/format';

function computeLocacaoStatus(
  currentStatus: string,
  proximaFatura: string,
  dataVencimento: string
): string {
  if (currentStatus === 'encerrado') return 'encerrado';
  const daysFatura = daysUntil(proximaFatura);
  const daysContrato = daysUntil(dataVencimento);

  if (daysFatura < 0 || daysContrato < 0) return 'vencido';
  if (daysFatura <= 5 || daysContrato <= 30) return 'a_vencer';
  return 'ativo';
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim().toLowerCase();
  const clienteId = searchParams.get('clienteId') || 'all';
  const equipamentoId = searchParams.get('equipamentoId') || 'all';
  const status = searchParams.get('status') || 'all';

  const [locacoesDb, clientes, equipamentos] = await Promise.all([
    prisma.locacao.findMany({
      include: {
        cliente: true,
        equipamento: true,
      },
      orderBy: { proximaFatura: 'asc' },
    }),
    prisma.cliente.findMany({ orderBy: { razaoSocial: 'asc' } }),
    prisma.equipamento.findMany({ orderBy: { descricao: 'asc' } }),
  ]);

  // Synchronize exact 30-day cycle status dynamically
  const locacoesRaw = locacoesDb.map((l) => ({
    ...l,
    status: computeLocacaoStatus(l.status, l.proximaFatura, l.dataVencimento),
  }));

  const locacoes = locacoesRaw.filter((l) => {
    if (clienteId !== 'all' && l.clienteId !== clienteId) return false;
    if (equipamentoId !== 'all' && l.equipamentoId !== equipamentoId) return false;
    if (status !== 'all' && l.status !== status) return false;
    if (q) {
      const hay = `${l.numeroLocacao} ${l.cliente.razaoSocial} ${l.equipamento.descricao}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const ativos = locacoesRaw.filter((l) => l.status === 'ativo' || l.status === 'a_vencer');
  const aVencer = locacoesRaw.filter((l) => l.status === 'a_vencer');
  const vencidos = locacoesRaw.filter((l) => l.status === 'vencido');
  const receitaMensalPrevista = ativos.reduce((acc, l) => acc + l.valorMensal, 0);

  return NextResponse.json({
    locacoes,
    clientes,
    equipamentos,
    kpis: {
      contratosAtivos: ativos.length,
      vencem30Dias: aVencer.length,
      vencido: vencidos.length,
      receitaMensalPrevista,
    },
    proximosVencimentos: aVencer.slice(0, 5),
    contratosVencidos: vencidos.slice(0, 5),
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const {
    numeroLocacao,
    clienteId,
    equipamentoId,
    dataInicio,
    dataVencimento,
    proximaFatura,
    valorMensal,
    status,
  } = body;

  if (!numeroLocacao || !clienteId || !equipamentoId || !dataInicio || !dataVencimento) {
    return NextResponse.json({ error: 'Preencha todos os campos obrigatórios.' }, { status: 400 });
  }

  // 30 dias corridos contando a data inicial (inclusivo)
  const nextFatura = proximaFatura || addExactDays(dataInicio, 29);
  const computedStatus = computeLocacaoStatus(
    status || 'ativo',
    nextFatura,
    dataVencimento
  );

  const created = await prisma.locacao.create({
    data: {
      numeroLocacao: String(numeroLocacao).trim(),
      clienteId,
      equipamentoId,
      dataInicio,
      dataVencimento,
      proximaFatura: nextFatura,
      valorMensal: Number(valorMensal) || 0,
      status: computedStatus,
    },
    include: { cliente: true, equipamento: true },
  });

  await prisma.equipamento.update({
    where: { id: equipamentoId },
    data: { status: 'locado' },
  });

  return NextResponse.json({ locacao: created });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { id, action, ...rest } = body;
  if (!id) return NextResponse.json({ error: 'ID obrigatório.' }, { status: 400 });

  if (action === 'executar_fatura') {
    const existing = await prisma.locacao.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Contrato não encontrado.' }, { status: 404 });
    }

    // Sempre calcula o próximo vencimento com base na data de vencimento da fatura (proximaFatura),
    // preservando o ciclo exato mesmo se executada após fim de semana ou feriado.
    const novaProximaFatura = addExactDays(existing.proximaFatura, 29);
    const novoStatus = computeLocacaoStatus(
      'ativo',
      novaProximaFatura,
      existing.dataVencimento
    );

    const updated = await prisma.locacao.update({
      where: { id },
      data: {
        proximaFatura: novaProximaFatura,
        status: novoStatus,
      },
      include: { cliente: true, equipamento: true },
    });

    return NextResponse.json({ locacao: updated });
  }

  const existing = await prisma.locacao.findUnique({ where: { id } });
  const nextProx = rest.proximaFatura ?? existing?.proximaFatura ?? todayISO();
  const nextVenc = rest.dataVencimento ?? existing?.dataVencimento ?? todayISO();
  const nextStat = computeLocacaoStatus(
    rest.status ?? existing?.status ?? 'ativo',
    nextProx,
    nextVenc
  );

  const updated = await prisma.locacao.update({
    where: { id },
    data: {
      ...(rest.numeroLocacao !== undefined ? { numeroLocacao: rest.numeroLocacao } : {}),
      ...(rest.clienteId !== undefined ? { clienteId: rest.clienteId } : {}),
      ...(rest.equipamentoId !== undefined ? { equipamentoId: rest.equipamentoId } : {}),
      ...(rest.dataInicio !== undefined ? { dataInicio: rest.dataInicio } : {}),
      ...(rest.dataVencimento !== undefined ? { dataVencimento: rest.dataVencimento } : {}),
      ...(rest.proximaFatura !== undefined ? { proximaFatura: rest.proximaFatura } : {}),
      ...(rest.valorMensal !== undefined ? { valorMensal: Number(rest.valorMensal) } : {}),
      status: nextStat,
    },
    include: { cliente: true, equipamento: true },
  });

  return NextResponse.json({ locacao: updated });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID obrigatório.' }, { status: 400 });

  await prisma.locacao.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
