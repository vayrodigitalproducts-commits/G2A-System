import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

function getMonday(base: Date): Date {
  const d = new Date(base);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function main() {
  const count = await prisma.usuario.count();
  if (count > 0) {
    console.log('Seed já executado. Ignorando.');
    return;
  }

  const senhaHash = await bcrypt.hash('g2a2026', 10);

  // 1. Usuários e Técnicos (conforme PDF: Murilo, Maio, Leonardo, Enrico, Flavio, Alisson)
  const alisson = await prisma.usuario.create({
    data: {
      nome: 'Alisson Castro',
      cargo: 'Administrador',
      email: 'alisson@g2acompressores.com',
      senhaHash,
      perfil: 'admin',
      ativo: true,
    },
  });

  const murilo = await prisma.usuario.create({
    data: {
      nome: 'Murilo',
      cargo: 'Técnico Sênior',
      email: 'murilo@g2acompressores.com',
      senhaHash,
      perfil: 'tecnico',
      ativo: true,
    },
  });

  const maio = await prisma.usuario.create({
    data: {
      nome: 'Maio',
      cargo: 'Técnico de Campo',
      email: 'maio@g2acompressores.com',
      senhaHash,
      perfil: 'tecnico',
      ativo: true,
    },
  });

  const leonardo = await prisma.usuario.create({
    data: {
      nome: 'Leonardo',
      cargo: 'Técnico de Campo',
      email: 'leonardo@g2acompressores.com',
      senhaHash,
      perfil: 'tecnico',
      ativo: true,
    },
  });

  const enrico = await prisma.usuario.create({
    data: {
      nome: 'Enrico',
      cargo: 'Técnico de Campo',
      email: 'enrico@g2acompressores.com',
      senhaHash,
      perfil: 'tecnico',
      ativo: true,
    },
  });

  const flavio = await prisma.usuario.create({
    data: {
      nome: 'Flávio',
      cargo: 'Técnico Especialista',
      email: 'flavio@g2acompressores.com',
      senhaHash,
      perfil: 'tecnico',
      ativo: true,
    },
  });

  // 2. Clientes (conforme telas do PDF)
  const metalurgicaSouza = await prisma.cliente.create({
    data: {
      razaoSocial: 'Metalúrgica Souza Ltda',
      cnpjCpf: '12.345.678/0001-90',
      ie: '704.111.222.333',
      endereco: 'Av. das Indústrias, 450',
      bairro: 'Distrito Industrial',
      cidade: 'Valinhos',
      uf: 'SP',
      cep: '13277-000',
      telefone: '(19) 3871-4500',
      contratoAtivo: true,
    },
  });

  const construtoraVale = await prisma.cliente.create({
    data: {
      razaoSocial: 'Construtora Vale S/A',
      cnpjCpf: '23.456.789/0001-12',
      ie: '704.222.333.444',
      endereco: 'Rua Dom Pedro II, 1200',
      bairro: 'Centro',
      cidade: 'Campinas',
      uf: 'SP',
      cep: '13015-001',
      telefone: '(19) 3234-9000',
      contratoAtivo: true,
    },
  });

  const autoPecas019 = await prisma.cliente.create({
    data: {
      razaoSocial: 'Auto Peças 019 Ltda',
      cnpjCpf: '34.567.890/0001-34',
      ie: '704.333.444.555',
      endereco: 'Av. Anhanguera, 890',
      bairro: 'Jardim Bela Vista',
      cidade: 'Valinhos',
      uf: 'SP',
      cep: '13271-100',
      telefone: '(19) 3869-1019',
      contratoAtivo: true,
    },
  });

  const distribuidoraSP = await prisma.cliente.create({
    data: {
      razaoSocial: 'Distribuidora SP Logística',
      cnpjCpf: '45.678.901/0001-56',
      ie: '704.444.555.666',
      endereco: 'Rod. Anhanguera, Km 84',
      bairro: 'Parque Industrial',
      cidade: 'Vinhedo',
      uf: 'SP',
      cep: '13280-000',
      telefone: '(19) 3876-2200',
      contratoAtivo: true,
    },
  });

  const industriaAlfa = await prisma.cliente.create({
    data: {
      razaoSocial: 'Indústria Alfa Componentes',
      cnpjCpf: '56.789.012/0001-78',
      ie: '704.555.666.777',
      endereco: 'Rua dos Metalúrgicos, 310',
      bairro: 'Distrito Industrial',
      cidade: 'Indaiatuba',
      uf: 'SP',
      cep: '13347-000',
      telefone: '(19) 3875-7700',
      contratoAtivo: true,
    },
  });

  const bigolaAlimentos = await prisma.cliente.create({
    data: {
      razaoSocial: 'Bigola Alimentos Ltda',
      cnpjCpf: '67.890.123/0001-90',
      ie: '704.666.777.888',
      endereco: 'Av. Brasil, 1500',
      bairro: 'Vila Nova',
      cidade: 'Louveira',
      uf: 'SP',
      cep: '13290-000',
      telefone: '(19) 3878-3311',
      contratoAtivo: false,
    },
  });

  const rcrBorracha = await prisma.cliente.create({
    data: {
      razaoSocial: 'RCR Borracha Industrial',
      cnpjCpf: '78.901.234/0001-11',
      ie: '704.777.888.999',
      endereco: 'Rua das Palmeiras, 200',
      bairro: 'Santa Cruz',
      cidade: 'Valinhos',
      uf: 'SP',
      cep: '13272-000',
      telefone: '(19) 3849-5500',
      contratoAtivo: false,
    },
  });

  const injemolding = await prisma.cliente.create({
    data: {
      razaoSocial: 'INJEMOLDING INDÚSTRIA METALÚRGICA LTDA EPP',
      cnpjCpf: '08.912.345/0001-22',
      ie: '714.305.075.114',
      endereco: 'RUA ALFREDO ACHCAR, Nº 1801',
      bairro: 'NOVA VINHEDO',
      cidade: 'VINHEDO',
      uf: 'SP',
      cep: '13284-072',
      telefone: '(19) 3886-4906',
      contratoAtivo: true,
    },
  });

  const pancrylon = await prisma.cliente.create({
    data: {
      razaoSocial: 'PANCRYLON SPECHT INDÚSTRIA QUÍMICA LTDA',
      cnpjCpf: '21.917.492/0001-54',
      ie: '591.005.650.117',
      endereco: 'RUA HUM, Nº 150',
      bairro: 'DISTRITO INDUSTRIAL',
      cidade: 'ROSEIRA',
      uf: 'SP',
      cep: '12580-000',
      telefone: '(12) 3646-1122',
      contratoAtivo: true,
    },
  });

  const martinEngineering = await prisma.cliente.create({
    data: {
      razaoSocial: 'Martin Engineering Brasil',
      cnpjCpf: '90.123.456/0001-33',
      ie: '704.888.999.000',
      endereco: 'Rua Rio Claro, 145',
      bairro: 'Jardim Paulista',
      cidade: 'Campinas',
      uf: 'SP',
      cep: '13050-000',
      telefone: '(19) 3709-8800',
      contratoAtivo: true,
    },
  });

  // 3. Equipamentos
  const comp20hp = await prisma.equipamento.create({
    data: {
      descricao: 'Compressor Parafuso 20HP',
      marca: 'Atlas Copco',
      numeroSerie: 'AC-2024-8841',
      tensao: '220V Trifásico',
      horimetro: '4.120 h',
      status: 'locado',
    },
  });

  const comp30hp = await prisma.equipamento.create({
    data: {
      descricao: 'Compressor Parafuso 30HP',
      marca: 'Schulz',
      numeroSerie: 'SC-2023-3390',
      tensao: '380V Trifásico',
      horimetro: '6.850 h',
      status: 'locado',
    },
  });

  const comp15hp = await prisma.equipamento.create({
    data: {
      descricao: 'Compressor Parafuso 15HP',
      marca: 'Chiaperini',
      numeroSerie: 'CH-2024-1102',
      tensao: '220V Trifásico',
      horimetro: '2.310 h',
      status: 'locado',
    },
  });

  const secadorAr = await prisma.equipamento.create({
    data: {
      descricao: 'Secador de Ar Comprimido 120 PCM',
      marca: 'Metalplan',
      numeroSerie: 'MP-2024-5520',
      tensao: '220V Monofásico',
      horimetro: '3.100 h',
      status: 'locado',
    },
  });

  const comp40hp = await prisma.equipamento.create({
    data: {
      descricao: 'Compressor Parafuso 40HP',
      marca: 'Ingersoll Rand',
      numeroSerie: 'IR-2022-7741',
      tensao: '380V Trifásico',
      horimetro: '9.420 h',
      status: 'locado',
    },
  });

  const compAtlasGA15 = await prisma.equipamento.create({
    data: {
      descricao: '1 COMPRESSOR ATLAS COPCO GA15+FF',
      marca: 'Atlas Copco',
      numeroSerie: 'API-491820',
      tensao: '220V Trifásico',
      horimetro: '5.640 h',
      status: 'locado',
    },
  });

  const compTecho = await prisma.equipamento.create({
    data: {
      descricao: 'COMPRESSOR PARAFUSO TECHTO SUPREME 20HP 220V',
      marca: 'Techto',
      numeroSerie: 'TT-2024-9901',
      tensao: '220V Trifásico',
      horimetro: '1.980 h',
      status: 'locado',
    },
  });

  await prisma.equipamento.create({
    data: {
      descricao: 'Compressor Parafuso 25HP Reserva',
      marca: 'Atlas Copco',
      numeroSerie: 'AC-2025-1020',
      tensao: '380V Trifásico',
      horimetro: '480 h',
      status: 'disponivel',
    },
  });

  // 4. Locações
  const hoje = new Date();
  await prisma.locacao.createMany({
    data: [
      {
        numeroLocacao: '0001182',
        clienteId: injemolding.id,
        equipamentoId: compTecho.id,
        dataInicio: formatDate(addDays(hoje, -65)),
        dataVencimento: formatDate(addDays(hoje, 120)),
        proximaFatura: formatDate(addDays(hoje, 12)),
        valorMensal: 2530.0,
        status: 'ativo',
      },
      {
        numeroLocacao: '00187',
        clienteId: pancrylon.id,
        equipamentoId: compAtlasGA15.id,
        dataInicio: formatDate(addDays(hoje, -90)),
        dataVencimento: formatDate(addDays(hoje, 90)),
        proximaFatura: formatDate(addDays(hoje, 6)),
        valorMensal: 2300.0,
        status: 'ativo',
      },
      {
        numeroLocacao: '0001178',
        clienteId: construtoraVale.id,
        equipamentoId: comp30hp.id,
        dataInicio: formatDate(addDays(hoje, -120)),
        dataVencimento: formatDate(addDays(hoje, 150)),
        proximaFatura: formatDate(addDays(hoje, 15)),
        valorMensal: 3200.0,
        status: 'ativo',
      },
      {
        numeroLocacao: '0001175',
        clienteId: metalurgicaSouza.id,
        equipamentoId: comp20hp.id,
        dataInicio: formatDate(addDays(hoje, -180)),
        dataVencimento: formatDate(addDays(hoje, 15)),
        proximaFatura: formatDate(addDays(hoje, 15)),
        valorMensal: 2650.0,
        status: 'a_vencer',
      },
      {
        numeroLocacao: '0001171',
        clienteId: autoPecas019.id,
        equipamentoId: comp15hp.id,
        dataInicio: formatDate(addDays(hoje, -85)),
        dataVencimento: formatDate(addDays(hoje, 10)),
        proximaFatura: formatDate(addDays(hoje, 10)),
        valorMensal: 1850.0,
        status: 'a_vencer',
      },
      {
        numeroLocacao: '0001169',
        clienteId: distribuidoraSP.id,
        equipamentoId: secadorAr.id,
        dataInicio: formatDate(addDays(hoje, -140)),
        dataVencimento: formatDate(addDays(hoje, 60)),
        proximaFatura: formatDate(addDays(hoje, 20)),
        valorMensal: 1450.0,
        status: 'ativo',
      },
      {
        numeroLocacao: '0001164',
        clienteId: industriaAlfa.id,
        equipamentoId: comp40hp.id,
        dataInicio: formatDate(addDays(hoje, -210)),
        dataVencimento: formatDate(addDays(hoje, 45)),
        proximaFatura: formatDate(addDays(hoje, 8)),
        valorMensal: 4500.0,
        status: 'ativo',
      },
      {
        numeroLocacao: '0001158',
        clienteId: bigolaAlimentos.id,
        equipamentoId: comp15hp.id,
        dataInicio: formatDate(addDays(hoje, -240)),
        dataVencimento: formatDate(addDays(hoje, 10)),
        proximaFatura: formatDate(addDays(hoje, 10)),
        valorMensal: 1980.0,
        status: 'a_vencer',
      },
      {
        numeroLocacao: '0001150',
        clienteId: rcrBorracha.id,
        equipamentoId: comp30hp.id,
        dataInicio: formatDate(addDays(hoje, -300)),
        dataVencimento: formatDate(addDays(hoje, -6)),
        proximaFatura: formatDate(addDays(hoje, -6)),
        valorMensal: 3150.0,
        status: 'vencido',
      },
    ],
  });

  // 5. Agenda Técnica (semana atual + fila A Programar)
  const seg = getMonday(hoje);
  const dom = addDays(seg, -1);
  const ter = addDays(seg, 1);
  const qua = addDays(seg, 2);
  const qui = addDays(seg, 3);
  const sex = addDays(seg, 4);

  await prisma.agendaAtendimento.createMany({
    data: [
      // Hoje (para KPI "Compromissos Hoje")
      {
        tecnicoId: murilo.id,
        clienteId: metalurgicaSouza.id,
        data: formatDate(hoje),
        hora: '08:00',
        tipoServico: 'Manutenção Preventiva',
        status: 'agendado',
        prioritario: false,
      },
      {
        tecnicoId: maio.id,
        clienteId: construtoraVale.id,
        data: formatDate(hoje),
        hora: '09:30',
        tipoServico: 'Revisão de Compressor',
        status: 'agendado',
        prioritario: false,
      },
      {
        tecnicoId: leonardo.id,
        clienteId: autoPecas019.id,
        data: formatDate(hoje),
        hora: '14:00',
        tipoServico: 'Manutenção Corretiva',
        status: 'agendado',
        prioritario: true,
      },
      {
        tecnicoId: enrico.id,
        clienteId: distribuidoraSP.id,
        data: formatDate(hoje),
        hora: '15:30',
        tipoServico: 'Instalação Secador de Ar',
        status: 'agendado',
        prioritario: false,
      },
      {
        tecnicoId: flavio.id,
        clienteId: industriaAlfa.id,
        data: formatDate(hoje),
        hora: '16:30',
        tipoServico: 'Avaliação Técnica',
        status: 'agendado',
        prioritario: false,
      },
      // Outros dias da semana na matriz
      {
        tecnicoId: murilo.id,
        clienteId: null,
        data: formatDate(seg),
        hora: '08:00',
        tipoServico: 'Feriado',
        status: 'feriado',
        prioritario: false,
      },
      {
        tecnicoId: leonardo.id,
        clienteId: null,
        data: formatDate(seg),
        hora: '08:00',
        tipoServico: 'Feriado',
        status: 'feriado',
        prioritario: false,
      },
      {
        tecnicoId: enrico.id,
        clienteId: null,
        data: formatDate(ter),
        hora: '08:00',
        tipoServico: 'Férias',
        status: 'ferias',
        prioritario: false,
      },
      {
        tecnicoId: murilo.id,
        clienteId: injemolding.id,
        data: formatDate(ter),
        hora: '09:00',
        tipoServico: 'Troca de Óleo e Filtros',
        status: 'agendado',
        prioritario: false,
      },
      {
        tecnicoId: maio.id,
        clienteId: martinEngineering.id,
        data: formatDate(qua),
        hora: '10:00',
        tipoServico: 'Manutenção Preventiva',
        status: 'agendado',
        prioritario: false,
      },
      {
        tecnicoId: flavio.id,
        clienteId: pancrylon.id,
        data: formatDate(qui),
        hora: '13:30',
        tipoServico: 'Inspeção GA15+FF',
        status: 'agendado',
        prioritario: false,
      },
      {
        tecnicoId: alisson.id,
        clienteId: construtoraVale.id,
        data: formatDate(sex),
        hora: '11:00',
        tipoServico: 'Visita Técnica Contrato',
        status: 'agendado',
        prioritario: false,
      },
      {
        tecnicoId: leonardo.id,
        clienteId: metalurgicaSouza.id,
        data: formatDate(dom),
        hora: '09:00',
        tipoServico: 'Plantão Emergencial',
        status: 'concluido',
        prioritario: false,
      },
      // Fila "A Programar"
      {
        tecnicoId: null,
        clienteId: martinEngineering.id,
        data: null,
        hora: null,
        tipoServico: 'Chamado Prioritário - Pressostato',
        status: 'a_programar',
        prioritario: true,
      },
      {
        tecnicoId: null,
        clienteId: rcrBorracha.id,
        data: null,
        hora: null,
        tipoServico: 'Vazamento na linha de ar',
        status: 'a_programar',
        prioritario: false,
      },
      {
        tecnicoId: null,
        clienteId: bigolaAlimentos.id,
        data: null,
        hora: null,
        tipoServico: 'Preventiva Trimestral',
        status: 'a_programar',
        prioritario: false,
      },
    ],
  });

  // 6. Faturas e Recibos
  const locInjemolding = await prisma.locacao.findUnique({ where: { numeroLocacao: '0001182' } });
  const locPancrylon = await prisma.locacao.findUnique({ where: { numeroLocacao: '00187' } });
  const locVale = await prisma.locacao.findUnique({ where: { numeroLocacao: '0001178' } });

  await prisma.reciboFatura.createMany({
    data: [
      {
        numeroRecibo: '0001182',
        locacaoId: locInjemolding?.id,
        clienteId: injemolding.id,
        equipamentoNome: compTecho.descricao,
        tipo: 'fatura',
        periodoInicio: formatDate(addDays(hoje, -3)),
        periodoFim: formatDate(addDays(hoje, 27)),
        dataEmissao: formatDate(hoje),
        dataVencimento: formatDate(addDays(hoje, 7)),
        formaPagamento: 'BOLETO',
        valor: 2530.0,
        observacoes: 'LOCAÇÃO DE EQUIPAMENTO 1 COMPRESSOR PARAFUSO TECHTO SUPREME 20HP 220V',
        status: 'salvo',
      },
      {
        numeroRecibo: '0001178',
        locacaoId: locVale?.id,
        clienteId: construtoraVale.id,
        equipamentoNome: comp30hp.descricao,
        tipo: 'fatura',
        periodoInicio: formatDate(addDays(hoje, -30)),
        periodoFim: formatDate(hoje),
        dataEmissao: formatDate(addDays(hoje, -15)),
        dataVencimento: formatDate(addDays(hoje, 5)),
        formaPagamento: 'BOLETO',
        valor: 1980.0,
        observacoes: 'Fatura referente ao período mensal de locação.',
        status: 'emitido',
      },
      {
        numeroRecibo: '00187',
        locacaoId: locPancrylon?.id,
        clienteId: pancrylon.id,
        equipamentoNome: compAtlasGA15.descricao,
        tipo: 'recibo',
        periodoInicio: formatDate(addDays(hoje, -5)),
        periodoFim: formatDate(addDays(hoje, 25)),
        dataEmissao: formatDate(hoje),
        dataVencimento: formatDate(addDays(hoje, 10)),
        formaPagamento: 'BOLETO BANCÁRIO',
        valor: 2300.0,
        observacoes: 'Pagamento referente à locação do período.',
        status: 'emitido',
      },
      {
        numeroRecibo: '00186',
        locacaoId: locVale?.id,
        clienteId: construtoraVale.id,
        equipamentoNome: comp30hp.descricao,
        tipo: 'recibo',
        periodoInicio: formatDate(addDays(hoje, -35)),
        periodoFim: formatDate(addDays(hoje, -5)),
        dataEmissao: formatDate(addDays(hoje, -35)),
        dataVencimento: formatDate(addDays(hoje, -25)),
        formaPagamento: 'PIX',
        valor: 1980.0,
        observacoes: 'Recibo quitado via PIX.',
        status: 'pago',
      },
      {
        numeroRecibo: '00185',
        locacaoId: null,
        clienteId: metalurgicaSouza.id,
        equipamentoNome: comp20hp.descricao,
        tipo: 'recibo',
        periodoInicio: formatDate(addDays(hoje, -65)),
        periodoFim: formatDate(addDays(hoje, -35)),
        dataEmissao: formatDate(addDays(hoje, -65)),
        dataVencimento: formatDate(addDays(hoje, -55)),
        formaPagamento: 'TRANSFERÊNCIA',
        valor: 1750.0,
        observacoes: 'Recibo quitado.',
        status: 'pago',
      },
    ],
  });

  // 7. Orçamentos de Oficina
  await prisma.orcamentoOficina.create({
    data: {
      clienteId: autoPecas019.id,
      dataOrcamento: formatDate(hoje),
      equipamento: 'Compressor 15HP',
      marca: 'Chiaperini',
      numeroSerie: 'CH-2024-1102',
      tensao: '220V Trifásico',
      horimetro: '2.310 h',
      observacoes: 'Necessária substituição preventiva do kit separador e filtro de óleo.',
      status: 'em_analise',
      itens: {
        create: [
          { descricaoPeca: 'Elemento Separador Ar/Óleo', quantidade: 1, estadoItem: 'Substituir' },
          { descricaoPeca: 'Filtro de Óleo Spin-on', quantidade: 1, estadoItem: 'Desgastado' },
          { descricaoPeca: 'Correia Poly-V 6PK', quantidade: 2, estadoItem: 'Danificado' },
        ],
      },
    },
  });

  await prisma.orcamentoOficina.create({
    data: {
      clienteId: construtoraVale.id,
      dataOrcamento: formatDate(addDays(hoje, -2)),
      equipamento: 'Secador de Ar',
      marca: 'Metalplan',
      numeroSerie: 'MP-2023-4410',
      tensao: '220V Monofásico',
      horimetro: '4.900 h',
      observacoes: 'Limpeza de condensador e troca de purgador eletrônico.',
      status: 'aberto',
      itens: {
        create: [
          { descricaoPeca: 'Purgador Eletrônico Temporizado', quantidade: 1, estadoItem: 'Danificado' },
          { descricaoPeca: 'Limpeza Química Serpentina', quantidade: 1, estadoItem: 'Limpeza' },
        ],
      },
    },
  });

  // 8. Requisição de Oficina
  await prisma.requisicaoOficina.create({
    data: {
      solicitanteId: alisson.id,
      dataSolicitacao: formatDate(hoje),
      observacoes: 'Reposição semanal de insumos para bancada da oficina.',
      itens: {
        create: [
          { item: 'Óleo Sintético Compressor ISO VG 46 (Balde 20L)', quantidade: 2, dataItem: formatDate(hoje), comprou: true },
          { item: 'Jogo de Anéis O-Ring Viton', quantidade: 5, dataItem: formatDate(hoje), comprou: false },
          { item: 'Desengraxante Industrial 5L', quantidade: 3, dataItem: formatDate(hoje), comprou: true },
        ],
      },
    },
  });

  // 9. Budgeting (Planejamento + Compras Realizadas)
  const anoAtual = hoje.getFullYear();
  const mesAtual = hoje.getMonth() + 1;

  await prisma.budgetPlanejamento.create({
    data: {
      ano: anoAtual,
      mes: mesAtual,
      valorAnualPlanejado: 24000.0,
      limiteMensal: 2700.0,
    },
  });

  const mesStr = String(mesAtual).padStart(2, '0');
  await prisma.budgetCompra.createMany({
    data: [
      {
        dataCompra: `${anoAtual}-${mesStr}-10`,
        descricao: 'Lubrificante para compressores',
        categoria: 'Insumos',
        valor: 320.0,
        observacoes: 'Compra mensal',
      },
      {
        dataCompra: `${anoAtual}-${mesStr}-08`,
        descricao: 'Filtro de ar',
        categoria: 'Pecas',
        valor: 180.0,
        observacoes: 'Reposição estoque',
      },
      {
        dataCompra: `${anoAtual}-${mesStr}-05`,
        descricao: 'Mangueira de alta pressão',
        categoria: 'Pecas',
        valor: 450.0,
        observacoes: 'Manutenção preventiva',
      },
      {
        dataCompra: `${anoAtual}-${mesStr}-02`,
        descricao: 'Limpeza técnica',
        categoria: 'Servicos',
        valor: 280.0,
        observacoes: 'Higienização oficina',
      },
      {
        dataCompra: `${anoAtual}-${mesStr}-01`,
        descricao: 'EPIs (luvas e óculos)',
        categoria: 'EPIs',
        valor: 120.0,
        observacoes: 'Segurança da equipe',
      },
    ],
  });

  console.log('Seed G2A Compressores concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
