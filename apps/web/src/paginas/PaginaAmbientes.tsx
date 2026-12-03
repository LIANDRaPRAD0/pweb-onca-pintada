import type { Ambiente } from "@chamados/tipos";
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

export function PaginaAmbientes() {
  const [ambientes, setAmbientes] = useState<Ambiente[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Ambiente | null>(null);

  const [nome, setNome] = useState("");
  const [bloco, setBloco] = useState("");
  const [descricao, setDescricao] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    setCarregando(true);
    try {
      setAmbientes(await api.ambientes.listar());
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
    setBloco("");
    setDescricao("");
    setModalAberto(true);
  }

  function abrirEdicao(ambiente: Ambiente) {
    setEditando(ambiente);
    setNome(ambiente.nome);
    setBloco(ambiente.bloco);
    setDescricao(ambiente.descricao ?? "");
    setModalAberto(true);
  }

  async function aoSalvar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    try {
      await api.ambientes.salvar({ nome, bloco, descricao }, editando?.id);
      toast.success(editando ? "Ambiente atualizado!" : "Ambiente cadastrado!");
      setModalAberto(false);
      await carregar();
    } finally {
      setSalvando(false);
    }
  }

  async function aoExcluir(id: number) {
    await api.ambientes.excluir(id);
    toast.success("Ambiente removido.");
    await carregar();
  }

  return (
    <div className="space-y-6">
      <CabecalhoPagina
        titulo="Ambientes do Campus"
        descricao="Salas, laboratórios e áreas atendidas pela manutenção"
        acao={
          <Button onClick={abrirNovo}>
            <Plus className="h-4 w-4" /> Novo ambiente
          </Button>
        }
      />

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Bloco</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {carregando ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-stone-500 py-8">
                  Carregando ambientes...
                </TableCell>
              </TableRow>
            ) : ambientes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-stone-500 py-8">
                  Nenhum ambiente cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              ambientes.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium text-stone-900 dark:text-stone-100">
                    {a.nome}
                  </TableCell>
                  <TableCell>{a.bloco}</TableCell>
                  <TableCell className="text-stone-500 dark:text-stone-400">
                    {a.descricao || "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => abrirEdicao(a)}
                        aria-label={`Editar ${a.nome}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <BotaoExcluir tituloItem={a.nome} aoConfirmar={() => aoExcluir(a.id)} />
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
        titulo={editando ? "Editar ambiente" : "Novo ambiente"}
      >
        <form onSubmit={aoSalvar} className="space-y-4">
          <div>
            <Label htmlFor="nome-amb">Nome do ambiente</Label>
            <Input
              id="nome-amb"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Laboratório de Informática 01"
            />
          </div>
          <div>
            <Label htmlFor="bloco-amb">Bloco / Setor</Label>
            <Input
              id="bloco-amb"
              required
              value={bloco}
              onChange={(e) => setBloco(e.target.value)}
              placeholder="Ex.: Bloco A"
            />
          </div>
          <div>
            <Label htmlFor="desc-amb">Descrição (opcional)</Label>
            <Input
              id="desc-amb"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex.: 30 estações de trabalho"
            />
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
