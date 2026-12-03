import { db } from "./conexao.ts";

function popular(): void {
  const { total } = db
    .query<{ total: number }, []>("SELECT COUNT(*) AS total FROM ambientes")
    .get() ?? { total: 0 };

  if (total > 0) {
    console.log("Banco já populado. Nenhuma alteração feita.");
    return;
  }

  const inserirAmbiente = db.query(
    "INSERT INTO ambientes (nome, bloco, descricao) VALUES (?, ?, ?)"
  );

  const ambientes = [
    ["Laboratório de Informática 01", "Bloco A", "30 computadores e projetor"],
    ["Laboratório de Informática 02", "Bloco B", "40 computadores e projetor"],
    ["Banheiros", "Área Comum", "5 cabines por banheiro"],
    ["Auditório Central", "Bloco B", "Capacidade para 200 pessoas"],
    ["Biblioteca Setorial", "Bloco C", "Acervo geral e salas de estudo"],
    ["Sala 33", "Bloco A", "Sala de aula teórica — 2º andar"],
    ["Cantina Universitária", "Área Comum", "Praça de alimentação e cozinha"],
  ] as const;

  for (const [nome, bloco, descricao] of ambientes) {
    inserirAmbiente.run(nome, bloco, descricao);
  }

  const inserirTecnico = db.query(
    "INSERT INTO tecnicos (nome, especialidade, email, telefone) VALUES (?, ?, ?, ?)"
  );

  const tecnicos = [
    ["Carlos Mendes", "TI e Redes", "carlos.mendes@campus.edu.br", "(69) 99911-1001"],
    ["Liluyoud Cury de Lacerda", "TI e Cobol", "lilo.cury@campus.edu.br", "(69) 99922-2002"],
    ["Mariana Souza", "Elétrica e Climatização", "mariana.souza@campus.edu.br", "(69) 99933-3003"],
    ["Rafael Oliveira", "Manutenção Predial", "rafael.oliveira@campus.edu.br", "(69) 99944-4004"],
  ] as const;

  for (const [nome, especialidade, email, telefone] of tecnicos) {
    inserirTecnico.run(nome, especialidade, email, telefone);
  }

  const inserirChamado = db.query(
    `INSERT INTO chamados (titulo, descricao, prioridade, situacao, ambiente_id, tecnico_id)
     VALUES (?, ?, ?, ?, ?, ?)`
  );

  const chamados = [
    [
      "Projetor sem sinal HDMI",
      "O projetor da mesa do professor liga, mas não reconhece o cabo HDMI.",
      "alta",
      "aberto",
      1,
      null,
    ],
    [
      "Ar-condicionado pingando",
      "Unidade evaporadora próxima à porta está vazando água durante as aulas.",
      "media",
      "em atendimento",
      6,
      3,
    ],
    [
      "Ponto de rede sem conexão",
      "Tomada de rede da bancada 4 está sem link no switch.",
      "media",
      "aberto",
      2,
      1,
    ],
    [
      "Lâmpada queimada no corredor",
      "Duas luminárias LED próximas à entrada principal pararam de acender.",
      "baixa",
      "concluido",
      5,
      3,
    ],
    [
      "Fechadura da porta emperrada",
      "A maçaneta da porta lateral está travando ao fechar por dentro.",
      "alta",
      "em atendimento",
      4,
      4,
    ],
  ] as const;

  for (const [titulo, descricao, prioridade, situacao, ambienteId, tecnicoId] of chamados) {
    inserirChamado.run(titulo, descricao, prioridade, situacao, ambienteId, tecnicoId);
  }

  console.log(
    `Banco populado com sucesso: ${ambientes.length} ambientes, ${tecnicos.length} técnicos e ${chamados.length} chamados.`
  );
}

popular();
