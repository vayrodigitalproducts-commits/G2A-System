import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const start = searchParams.get('start');
  const end = searchParams.get('end');

  const [tecnicos, clientes, aProgramar, contratosAtivos, agendamentos] =
    await Promise.all([
      prisma.usuario.findMany({
        where: { ativo: true },
        orderBy: { createdAt: 'asc' },
        select: { id: true, nome: true, cargo: true, perfil: true },
      }),
      prisma.cliente.findMany({
        orderBy: { razaoSocial: 'asc' },
        select: { id: true, razaoSocial: true, contratoAtivo: true },
      }),
      prisma.agendaAtendimento.findMany({
        where: { status: 'a_programar' },
        include: { cliente: { select: { id: true, razaoSocial: true } } },
        orderBy: [{ prioritario: 'desc' }, { createdAt: 'asc' }],
      }),
      prisma.cliente.findMany({
        where: { contratoAtivo: true },
        orderBy: { razaoSocial: 'asc' },
        select: { id: true, razaoSocial: true, cidade: true },
      }),
      prisma.agendaAtendimento.findMany({
        where:
          start && end
            ? {
                status: { not: 'a_programar' },
                data: { gte: start, lte: end },
              }
            : { status: { not: 'a_programar' } },
        include: {
          tecnico: { select: { id: true, nome: true } },
          cliente: { select: { id: true, razaoSocial: true } },
        },
        orderBy: [{ data: 'asc' }, { hora: 'asc' }],
      }),
    ]);

  const emAbertoCount = await prisma.agendaAtendimento.count({
    where: { status: { in: ['a_programar', 'agendado'] } },
  });

  return NextResponse.json({
    tecnicos,
    clientes,
    aProgramar,
    contratosAtivos,
    agendamentos,
    emAbertoCount,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const {
    tecnicoId,
    clienteId,
    clienteNome,
    data,
    hora,
    tipoServico,
    status,
    prioritario,
    observacoes,
  } = body;

  if (!tipoServico?.trim()) {
    return NextResponse.json({ error: 'Informe o tipo de serviço ou status.' }, { status: 400 });
  }

  const item = await prisma.agendaAtendimento.create({
    data: {
      tecnicoId: tecnicoId || null,
      clienteId: clienteId || null,
      clienteNome: clienteNome?.trim() || null,
      data: status === 'a_programar' ? null : data || null,
      hora: hora || null,
      tipoServico: tipoServico.trim(),
      status: status || 'agendado',
      prioritario: Boolean(prioritario),
      observacoes: observacoes || null,
    },
    include: {
      tecnico: { select: { id: true, nome: true } },
      cliente: { select: { id: true, razaoSocial: true } },
    },
  });

  return NextResponse.json({ item });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { id, tecnicoId, clienteId, clienteNome, data, hora, tipoServico, status, prioritario, observacoes } =
    body;

  if (!id) {
    return NextResponse.json({ error: 'ID obrigatório.' }, { status: 400 });
  }

  const updated = await prisma.agendaAtendimento.update({
    where: { id },
    data: {
      ...(tecnicoId !== undefined ? { tecnicoId: tecnicoId || null } : {}),
      ...(clienteId !== undefined ? { clienteId: clienteId || null } : {}),
      ...(clienteNome !== undefined ? { clienteNome: clienteNome?.trim() || null } : {}),
      ...(data !== undefined ? { data: data || null } : {}),
      ...(hora !== undefined ? { hora: hora || null } : {}),
      ...(tipoServico !== undefined ? { tipoServico } : {}),
      ...(status !== undefined ? { status } : {}),
      ...(prioritario !== undefined ? { prioritario: Boolean(prioritario) } : {}),
      ...(observacoes !== undefined ? { observacoes } : {}),
    },
    include: {
      tecnico: { select: { id: true, nome: true } },
      cliente: { select: { id: true, razaoSocial: true } },
    },
  });

  return NextResponse.json({ item: updated });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID obrigatório.' }, { status: 400 });

  await prisma.agendaAtendimento.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
