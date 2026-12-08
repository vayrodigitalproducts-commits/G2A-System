import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim().toLowerCase();
  const status = searchParams.get('status') || 'all';

  const maquinasRaw = await prisma.equipamentoOficina.findMany({
    orderBy: { createdAt: 'desc' },
  });

  const maquinas = maquinasRaw.filter((m) => {
    if (status !== 'all' && m.status !== status) return false;
    if (q) {
      const hay = `${m.modelo} ${m.numeroSerie} ${m.clienteNome}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json({ maquinas });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const {
    modelo,
    numeroSerie,
    clienteNome,
    status,
    faltandoPeca,
    pecasFaltando,
    pecasAprovadas,
    observacoes,
  } = body;

  if (!modelo?.trim() || !numeroSerie?.trim() || !clienteNome?.trim()) {
    return NextResponse.json(
      { error: 'Informe Modelo, Número de Série e Cliente.' },
      { status: 400 }
    );
  }

  const created = await prisma.equipamentoOficina.create({
    data: {
      modelo: String(modelo).trim(),
      numeroSerie: String(numeroSerie).trim(),
      clienteNome: String(clienteNome).trim(),
      status: status || 'aguardando_aprovacao',
      faltandoPeca: Boolean(faltandoPeca),
      pecasFaltando: pecasFaltando?.trim() || null,
      pecasAprovadas: pecasAprovadas?.trim() || null,
      observacoes: observacoes?.trim() || null,
    },
  });

  return NextResponse.json({ maquina: created });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const {
    id,
    modelo,
    numeroSerie,
    clienteNome,
    status,
    faltandoPeca,
    pecasFaltando,
    pecasAprovadas,
    observacoes,
  } = body;

  if (!id) {
    return NextResponse.json({ error: 'ID obrigatório.' }, { status: 400 });
  }

  const updated = await prisma.equipamentoOficina.update({
    where: { id },
    data: {
      ...(modelo !== undefined ? { modelo: String(modelo).trim() } : {}),
      ...(numeroSerie !== undefined ? { numeroSerie: String(numeroSerie).trim() } : {}),
      ...(clienteNome !== undefined ? { clienteNome: String(clienteNome).trim() } : {}),
      ...(status !== undefined ? { status } : {}),
      ...(faltandoPeca !== undefined ? { faltandoPeca: Boolean(faltandoPeca) } : {}),
      ...(pecasFaltando !== undefined
        ? { pecasFaltando: pecasFaltando?.trim() || null }
        : {}),
      ...(pecasAprovadas !== undefined
        ? { pecasAprovadas: pecasAprovadas?.trim() || null }
        : {}),
      ...(observacoes !== undefined
        ? { observacoes: observacoes?.trim() || null }
        : {}),
    },
  });

  return NextResponse.json({ maquina: updated });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID obrigatório.' }, { status: 400 });

  await prisma.equipamentoOficina.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
