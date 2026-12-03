import type { Tecnico } from "@chamados/tipos";
import { Pencil, Plus } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { BotaoExcluir } from "@/components/BotaoExcluir";
import { CabecalhoPagina } from "@/components/CabecalhoPagina";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/servicos/api";

export function PaginaTecnicos() {
  const [tecnicos, setTecnicos] = useState<Tecnico[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Tecnico | null>(null);

  const [nome, setNome] = useState("");
  const [especialidade, setEspecialidade] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    setCarregando(true);
    try {
      setTecnicos(await api.tecnicos.listar());
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  function abrirNovo() {
    setEditando(null);
    setNome("");
    setEspecialidade("");
    setEmail("");
    setTelefone("");
    setModalAberto(true);
  }

  function abrirEdicao(tecnico: Tecnico) {
    setEditando(tecnico);
    setNome(tecnico.nome);
    setEspecialidade(tecnico.especialidade);
    setEmail(tecnico.email);
    setTelefone(tecnico.telefone ?? "");
    setModalAberto(true);
  }

  async function aoSalvar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    try {
      await api.tecnicos.salvar({ nome, especialidade, email, telefone }, editando?.id);
      toast.success(editando ? "Técnico atualizado!" : "Técnico cadastrado!");
      setModalAberto(false);
      await carregar();
    } finally {
      setSalvando(false);
    }
  }

  async function aoExcluir(id: number) {
    await api.tecnicos.excluir(id);
    toast.success("Técnico removido.");
    await carregar();
  }

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        titulo="Equipe Técnica"
        descricao="Técnicos responsáveis pelo atendimento dos chamados"
        acao={
          <Button onClick={abrirNovo}>
            <Plus className="h-4 w-4" /> Novo técnico
          </Button>
        }
      />

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Especialidade</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {carregando ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-stone-500 py-8">
                  Carregando técnicos...
                </TableCell>
              </TableRow>
            ) : tecnicos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-stone-500 py-8">
                  Nenhum técnico cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              tecnicos.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium text-stone-900 dark:text-stone-100">
                    {t.nome}
                  </TableCell>
                  <TableCell>{t.especialidade}</TableCell>
                  <TableCell className="text-stone-600 dark:text-stone-400">{t.email}</TableCell>
                  <TableCell className="text-stone-500 dark:text-stone-400">
                    {t.telefone || "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => abrirEdicao(t)}
                        aria-label={`Editar ${t.nome}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <BotaoExcluir tituloItem={t.nome} aoConfirmar={() => aoExcluir(t.id)} />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog
        aberto={modalAberto}
        aoFechar={() => setModalAberto(false)}
        titulo={editando ? "Editar técnico" : "Novo técnico"}
      >
        <form onSubmit={aoSalvar} className="space-y-4">
          <div>
            <Label htmlFor="nome-tec">Nome completo</Label>
            <Input
              id="nome-tec"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Carlos Mendes"
            />
          </div>
          <div>
            <Label htmlFor="esp-tec">Especialidade</Label>
            <Input
              id="esp-tec"
              required
              value={especialidade}
              onChange={(e) => setEspecialidade(e.target.value)}
              placeholder="Ex.: TI e Redes"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email-tec">E-mail</Label>
              <Input
                id="email-tec"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@campus.edu.br"
              />
            </div>
            <div>
              <Label htmlFor="tel-tec">Telefone (opcional)</Label>
              <Input
                id="tel-tec"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="(69) 99999-0000"
              />
            </div>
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
