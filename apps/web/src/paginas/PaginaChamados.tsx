import {
  prioridades,
  type Ambiente,
  type ChamadoDetalhado,
  type Prioridade,
  type Situacao,
  type Tecnico,
} from "@chamados/tipos";
import { ArrowRight, CheckCircle2, Clock, Flame, MapPin, Pencil, Plus, Search, UserCog } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { BotaoExcluir } from "@/components/BotaoExcluir";
import { CabecalhoPagina } from "@/components/CabecalhoPagina";
import { SeloPrioridade } from "@/components/SeloStatus";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { api } from "@/servicos/api";

const colunas: Array<{
  situacao: Situacao;
  titulo: string;
  icone: typeof Flame;
  corCabecalho: string;
  textoAcao?: string;
}> = [
  {
    situacao: "aberto",
    titulo: "Em aberto",
    icone: Flame,
    corCabecalho: "border-amber-400 bg-amber-50/80 text-amber-900 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-600",
    textoAcao: "Iniciar atendimento",
  },
  {
    situacao: "em atendimento",
    titulo: "Em atendimento",
    icone: Clock,
    corCabecalho: "border-sky-400 bg-sky-50/80 text-sky-900 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-600",
    textoAcao: "Concluir",
  },
  {
    situacao: "concluido",
    titulo: "Concluído",
    icone: CheckCircle2,
    corCabecalho: "border-emerald-500 bg-emerald-50/80 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-600",
  },
];

export function PaginaChamados() {
  const [chamados, setChamados] = useState<ChamadoDetalhado[]>([]);
  const [ambientes, setAmbientes] = useState<Ambiente[]>([]);
  const [tecnicos, setTecnicos] = useState<Tecnico[]>([]);
  const [carregando, setCarregando] = useState(true);

  const [filtroPrioridade, setFiltroPrioridade] = useState("todas");
  const [busca, setBusca] = useState("");

  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<ChamadoDetalhado | null>(null);

  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [prioridade, setPrioridade] = useState<Prioridade>("media");
  const [ambienteId, setAmbienteId] = useState("");
  const [tecnicoId, setTecnicoId] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function carregarDados() {
    setCarregando(true);
    try {
      const [listaChamados, listaAmbientes, listaTecnicos] = await Promise.all([
        api.chamados.listar({
          prioridade: filtroPrioridade,
          busca,
        }),
        api.ambientes.listar(),
        api.tecnicos.listar(),
      ]);
      setChamados(listaChamados);
      setAmbientes(listaAmbientes);
      setTecnicos(listaTecnicos);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, [filtroPrioridade, busca]);

  function abrirNovo() {
    setEditando(null);
    setTitulo("");
    setDescricao("");
    setPrioridade("media");
    setAmbienteId(ambientes[0] ? String(ambientes[0].id) : "");
    setTecnicoId("");
    setModalAberto(true);
  }

  function abrirEdicao(chamado: ChamadoDetalhado) {
    setEditando(chamado);
    setTitulo(chamado.titulo);
    setDescricao(chamado.descricao);
    setPrioridade(chamado.prioridade);
    setAmbienteId(String(chamado.ambiente_id));
    setTecnicoId(chamado.tecnico_id ? String(chamado.tecnico_id) : "");
    setModalAberto(true);
  }

  async function aoSalvar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    try {
      await api.chamados.salvar(
        {
          titulo,
          descricao,
          prioridade,
          ambiente_id: Number(ambienteId),
          tecnico_id: tecnicoId ? Number(tecnicoId) : null,
        },
        editando?.id
      );
      toast.success(editando ? "Chamado atualizado!" : "Chamado aberto com sucesso!");
      setModalAberto(false);
      await carregarDados();
    } finally {
      setSalvando(false);
    }
  }

  async function aoAvancar(chamado: ChamadoDetalhado) {
    const atualizado = await api.chamados.avancar(chamado.id);
    if (atualizado.situacao === "em atendimento") {
      toast.success("Chamado movido para Em atendimento!");
    } else {
      toast.success("Chamado concluído!");
    }
    await carregarDados();
  }

  async function aoExcluir(id: number) {
    await api.chamados.excluir(id);
    toast.success("Chamado excluído.");
    await carregarDados();
  }

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        titulo="Chamados de Manutenção"
        descricao="Acompanhe e avance os chamados entre Em aberto, Em atendimento e Concluído"
        acao={
          <Button onClick={abrirNovo} disabled={ambientes.length === 0}>
            <Plus className="h-4 w-4" /> Novo chamado
          </Button>
        }
      />

      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-stone-400 absolute left-3 top-2.5" />
            <Input
              placeholder="Buscar por título, descrição ou ambiente..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select
            value={filtroPrioridade}
            onChange={(e) => setFiltroPrioridade(e.target.value)}
            className="md:w-48"
          >
            <option value="todas">Todas prioridades</option>
            {prioridades.map((p) => (
              <option key={p} value={p}>
                Prioridade: {p}
              </option>
            ))}
          </Select>
        </CardContent>
      </Card>

      {carregando ? (
        <p className="text-sm text-stone-500 dark:text-slate-400">Carregando chamados...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {colunas.map((coluna) => {
            const Icone = coluna.icone;
            const itensColuna = chamados.filter((c) => c.situacao === coluna.situacao);

            return (
              <section
                key={coluna.situacao}
                className="rounded-2xl border border-stone-200/90 bg-stone-50/80 dark:border-slate-700/80 dark:bg-slate-800/50 p-3.5 space-y-3"
              >
                <div
                  className={`flex items-center justify-between rounded-xl border-l-4 px-3.5 py-2.5 ${coluna.corCabecalho}`}
                >
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <Icone className="h-4 w-4" />
                    <span>{coluna.titulo}</span>
                  </div>
                  <span className="rounded-full bg-white/80 dark:bg-slate-900/80 px-2.5 py-0.5 text-xs font-bold tabular-nums">
                    {itensColuna.length}
                  </span>
                </div>

                {itensColuna.length === 0 ? (
                  <p className="text-xs text-center text-stone-400 dark:text-slate-500 py-8">
                    Nenhum chamado nesta coluna.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {itensColuna.map((c) => (
                      <Card key={c.id} className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-sm text-stone-900 dark:text-slate-100 leading-snug">
                            {c.titulo}
                          </h3>
                          <SeloPrioridade prioridade={c.prioridade} />
                        </div>

                        <p className="text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
                          {c.descricao}
                        </p>

                        <div className="space-y-1 text-xs text-stone-500 dark:text-slate-400 pt-1 border-t border-stone-100 dark:border-slate-700">
                          <p className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                            <span>
                              {c.ambiente_nome} ({c.ambiente_bloco})
                            </span>
                          </p>
                          <p className="flex items-center gap-1.5">
                            <UserCog className="h-3.5 w-3.5 text-stone-400 dark:text-slate-500 shrink-0" />
                            <span>{c.tecnico_nome ?? "Sem técnico atribuído"}</span>
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2">
                          <div>
                            {coluna.textoAcao && (
                              <Button
                                size="sm"
                                variant={c.situacao === "aberto" ? "default" : "secondary"}
                                onClick={() => aoAvancar(c)}
                              >
                                {coluna.textoAcao}
                                <ArrowRight className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => abrirEdicao(c)}
                              aria-label={`Editar ${c.titulo}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <BotaoExcluir
                              tituloItem={c.titulo}
                              aoConfirmar={() => aoExcluir(c.id)}
                            />
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      <Dialog
        aberto={modalAberto}
        aoFechar={() => setModalAberto(false)}
        titulo={editando ? "Editar chamado" : "Novo chamado"}
        descricao="Preencha os detalhes da ocorrência de manutenção."
      >
        <form onSubmit={aoSalvar} className="space-y-4">
          <div>
            <Label htmlFor="titulo">Título</Label>
            <Input
              id="titulo"
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex.: Projetor sem sinal HDMI"
            />
          </div>

          <div>
            <Label htmlFor="descricao">Descrição</Label>
            <Textarea
              id="descricao"
              required
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreva o problema observado..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="ambiente">Ambiente</Label>
              <Select
                id="ambiente"
                required
                value={ambienteId}
                onChange={(e) => setAmbienteId(e.target.value)}
              >
                <option value="">Selecione...</option>
                {ambientes.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nome} ({a.bloco})
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="prioridade">Prioridade</Label>
              <Select
                id="prioridade"
                value={prioridade}
                onChange={(e) => setPrioridade(e.target.value as Prioridade)}
              >
                <option value="baixa">Baixa</option>
                <option value="media">Média</option>
                <option value="alta">Alta</option>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="tecnico">Técnico responsável (opcional)</Label>
            <Select
              id="tecnico"
              value={tecnicoId}
              onChange={(e) => setTecnicoId(e.target.value)}
            >
              <option value="">Sem técnico atribuído</option>
              {tecnicos.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nome} — {t.especialidade}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalAberto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={salvando}>
              {salvando ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
