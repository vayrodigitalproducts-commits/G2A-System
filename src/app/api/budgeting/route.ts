import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const now = new Date();
  const ano = Number(searchParams.get('ano')) || now.getFullYear();
  const mes = Number(searchParams.get('mes')) || now.getMonth() + 1;

  const prefixAno = `${ano}-`;
  const prefixMes = `${ano}-${String(mes).padStart(2, '0')}-`;

  const [planejamento, comprasAno] = await Promise.all([
    prisma.budgetPlanejamento.findUnique({
      where: { ano_mes: { ano, mes } },
    }),
    prisma.budgetCompra.findMany({
      where: { dataCompra: { startsWith: prefixAno } },
      orderBy: { dataCompra: 'desc' },
    }),
  ]);

  const comprasMes = comprasAno.filter((c) => c.dataCompra.startsWith(prefixMes));
  const gastoAcumuladoAno = comprasAno.reduce((acc, c) => acc + c.valor, 0);
  const gastoMes = comprasMes.reduce((acc, c) => acc + c.valor, 0);

  const valorAnualPlanejado = planejamento?.valorAnualPlanejado ?? 24000;
  const limiteMensal = planejamento?.limiteMensal ?? 2700;

  return NextResponse.json({
    ano,
    mes,
    planejamento: {
      valorAnualPlanejado,
      limiteMensal,
      gastoAcumuladoAno,
      saldoRestanteAno: valorAnualPlanejado - gastoAcumuladoAno,
      gastoMes,
      saldoMes: limiteMensal - gastoMes,
    },
    compras: comprasMes,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));

  // Update budget targets if type === 'planejamento'
  if (body.type === 'planejamento') {
    const ano = Number(body.ano);
    const mes = Number(body.mes);
    const valorAnualPlanejado = Number(body.valorAnualPlanejado) || 24000;
    const limiteMensal = Number(body.limiteMensal) || 2700;

    const saved = await prisma.budgetPlanejamento.upsert({
      where: { ano_mes: { ano, mes } },
      create: { ano, mes, valorAnualPlanejado, limiteMensal },
      update: { valorAnualPlanejado, limiteMensal },
    });
    return NextResponse.json({ planejamento: saved });
  }

  // Otherwise create/update compra
  const { id, dataCompra, descricao, categoria, valor, observacoes } = body;
  if (!dataCompra || !descricao?.trim()) {
    return NextResponse.json({ error: 'Informe data e descrição da compra.' }, { status: 400 });
  }

  if (id) {
    const updated = await prisma.budgetCompra.update({
      where: { id },
      data: {
        dataCompra,
        descricao: descricao.trim(),
        categoria: categoria || 'Pecas',
        valor: Number(valor) || 0,
        observacoes: observacoes || null,
      },
    });
    return NextResponse.json({ compra: updated });
  }

  const created = await prisma.budgetCompra.create({
    data: {
      dataCompra,
      descricao: descricao.trim(),
      categoria: categoria || 'Pecas',
      valor: Number(valor) || 0,
      observacoes: observacoes || null,
    },
  });

  return NextResponse.json({ compra: created });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID obrigatório.' }, { status: 400 });

  await prisma.budgetCompra.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
