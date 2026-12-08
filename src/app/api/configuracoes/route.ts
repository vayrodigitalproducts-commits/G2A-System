import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const [clientes, equipamentos, usuarios] = await Promise.all([
    prisma.cliente.findMany({ orderBy: { razaoSocial: 'asc' } }),
    prisma.equipamento.findMany({ orderBy: { descricao: 'asc' } }),
    prisma.usuario.findMany({
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        nome: true,
        cargo: true,
        email: true,
        perfil: true,
        ativo: true,
        createdAt: true,
      },
    }),
  ]);

  return NextResponse.json({ clientes, equipamentos, usuarios });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { entity, data } = body;

  if (entity === 'cliente') {
    if (!data?.razaoSocial?.trim() || !data?.cnpjCpf?.trim()) {
      return NextResponse.json(
        { error: 'Informe Razão Social e CNPJ/CPF.' },
        { status: 400 }
      );
    }
    const cliente = data.id
      ? await prisma.cliente.update({
          where: { id: data.id },
          data: {
            razaoSocial: data.razaoSocial.trim(),
            cnpjCpf: data.cnpjCpf.trim(),
            ie: data.ie || null,
            endereco: data.endereco || '',
            bairro: data.bairro || null,
            cidade: data.cidade || '',
            uf: data.uf || 'SP',
            cep: data.cep || null,
            telefone: data.telefone || null,
            contratoAtivo: Boolean(data.contratoAtivo),
          },
        })
      : await prisma.cliente.create({
          data: {
            razaoSocial: data.razaoSocial.trim(),
            cnpjCpf: data.cnpjCpf.trim(),
            ie: data.ie || null,
            endereco: data.endereco || '',
            bairro: data.bairro || null,
            cidade: data.cidade || '',
            uf: data.uf || 'SP',
            cep: data.cep || null,
            telefone: data.telefone || null,
            contratoAtivo: Boolean(data.contratoAtivo),
          },
        });
    return NextResponse.json({ cliente });
  }

  if (entity === 'equipamento') {
    if (!data?.descricao?.trim() || !data?.marca?.trim()) {
      return NextResponse.json(
        { error: 'Informe descrição e marca do equipamento.' },
        { status: 400 }
      );
    }
    const equipamento = data.id
      ? await prisma.equipamento.update({
          where: { id: data.id },
          data: {
            descricao: data.descricao.trim(),
            marca: data.marca.trim(),
            numeroSerie: data.numeroSerie || '',
            tensao: data.tensao || null,
            horimetro: data.horimetro || null,
            status: data.status || 'disponivel',
          },
        })
      : await prisma.equipamento.create({
          data: {
            descricao: data.descricao.trim(),
            marca: data.marca.trim(),
            numeroSerie: data.numeroSerie || '',
            tensao: data.tensao || null,
            horimetro: data.horimetro || null,
            status: data.status || 'disponivel',
          },
        });
    return NextResponse.json({ equipamento });
  }

  if (entity === 'usuario') {
    if (!data?.nome?.trim() || !data?.email?.trim()) {
      return NextResponse.json({ error: 'Informe nome e e-mail.' }, { status: 400 });
    }
    if (data.id) {
      const updateData: Record<string, unknown> = {
        nome: data.nome.trim(),
        cargo: data.cargo || 'Técnico de Campo',
        email: data.email.trim(),
        perfil: data.perfil || 'tecnico',
        ativo: data.ativo !== undefined ? Boolean(data.ativo) : true,
      };
      if (data.senha?.trim()) {
        updateData.senhaHash = await bcrypt.hash(String(data.senha), 10);
      }
      const usuario = await prisma.usuario.update({
        where: { id: data.id },
        data: updateData,
        select: { id: true, nome: true, cargo: true, email: true, perfil: true, ativo: true },
      });
      return NextResponse.json({ usuario });
    }

    const senhaHash = await bcrypt.hash(String(data.senha || 'g2a2026'), 10);
    const usuario = await prisma.usuario.create({
      data: {
        nome: data.nome.trim(),
        cargo: data.cargo || 'Técnico de Campo',
        email: data.email.trim(),
        senhaHash,
        perfil: data.perfil || 'tecnico',
        ativo: true,
      },
      select: { id: true, nome: true, cargo: true, email: true, perfil: true, ativo: true },
    });
    return NextResponse.json({ usuario });
  }

  return NextResponse.json({ error: 'Entidade inválida.' }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const entity = searchParams.get('entity');
  const id = searchParams.get('id');
  if (!entity || !id) {
    return NextResponse.json({ error: 'Parâmetros inválidos.' }, { status: 400 });
  }

  if (entity === 'cliente') await prisma.cliente.delete({ where: { id } });
  else if (entity === 'equipamento') await prisma.equipamento.delete({ where: { id } });
  else if (entity === 'usuario') await prisma.usuario.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
