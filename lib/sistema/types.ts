// Tipos das entidades do schema `comercial` (espelham as migrations 008..013).

export interface Representada {
  id: string;
  razao_social: string;
  nome_fantasia: string | null;
  cnpj: string | null;
  inscricao_estadual: string | null;
  telefone: string | null;
  whatsapp: string | null;
  email: string | null;
  site: string | null;
  contato_comercial: string | null;
  contato_financeiro: string | null;
  cep: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  estado: string | null;
  pedido_minimo: number | null;
  percentual_comissao_padrao: number | null;
  desconto_maximo_padrao: number | null;
  prazo_pagamento_padrao: string | null;
  prazo_entrega: string | null;
  logo_url: string | null;
  observacoes: string | null;
  modalidades: string[];
  dropship_faturamento: string | null;
  dropship_condicoes_pagamento: string[];
  dropship_observacoes: string | null;
  ativa: boolean;
  created_at: string;
  updated_at: string;
}

export const MODALIDADE_OPTIONS = [
  { value: "atacado", label: "Atacado" },
  { value: "dropshipping", label: "Dropshipping" },
] as const;

export const DROPSHIP_FATURAMENTO_OPTIONS = [
  "Diário",
  "Semanal",
  "Quinzenal",
  "Mensal",
] as const;

export const DROPSHIP_PAGAMENTO_OPTIONS = ["Pix", "Boleto", "Semanal", "À vista"] as const;

export interface CategoriaProduto {
  id: string;
  representada_id: string | null;
  nome: string;
  descricao: string | null;
  ativa: boolean;
  margem_minima_percentual: number | null;
  created_at: string;
}

export interface Produto {
  id: string;
  representada_id: string;
  categoria_id: string | null;
  sku: string;
  codigo_fabrica: string | null;
  ean: string | null;
  ncm: string | null;
  nome: string;
  descricao: string | null;
  marca: string | null;
  aplicacao: string | null;
  montadora: string | null;
  modelo: string | null;
  ano_inicio: number | null;
  ano_fim: number | null;
  unidade: string | null;
  peso: number | null;
  preco_bruto: number | null;
  altura: number | null;
  largura: number | null;
  comprimento: number | null;
  imagem_url: string | null;
  ativo: boolean;
  observacoes: string | null;
  tem_variacoes: boolean;
  variacao_eixos: VariacaoEixo[];
  created_at: string;
  updated_at: string;
}

/** Um eixo de variação de um produto (ex.: "Estofado" → ["Couro","Tecido"]). */
export interface VariacaoEixo {
  nome: string;
  valores: string[];
}

export interface ProdutoVariacao {
  id: string;
  produto_id: string;
  sku: string;
  /** { "Estofado": "Couro", "Costura": "Dupla vermelha" } */
  atributos: Record<string, string>;
  /** nulo = herda o preço bruto do produto pai */
  preco_bruto: number | null;
  codigo_fabrica: string | null;
  ean: string | null;
  imagem_url: string | null;
  peso: number | null;
  ativo: boolean;
  ordem: number;
  observacoes: string | null;
  created_at: string;
  updated_at: string;
}

export interface TabelaPreco {
  id: string;
  representada_id: string;
  nome: string;
  descricao: string | null;
  tipo: string | null;
  desconto_percentual: number;
  data_inicio: string | null;
  data_fim: string | null;
  ativa: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProdutoPreco {
  id: string;
  produto_id: string;
  tabela_preco_id: string;
  preco: number;
  preco_minimo: number | null;
  desconto_maximo: number | null;
  created_at: string;
  updated_at: string;
}

export interface Cliente {
  id: string;
  tipo_pessoa: "juridica" | "fisica";
  cnpj: string | null;
  cpf: string | null;
  razao_social: string | null;
  nome_fantasia: string | null;
  inscricao_estadual: string | null;
  telefone: string | null;
  whatsapp: string | null;
  email: string | null;
  /** E-mail novo de um seller aguardando confirmação (ver seller-troca-email.ts) — `email` acima só muda depois do clique no link. */
  email_pendente: string | null;
  site: string | null;
  cep: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  estado: string | null;
  vendedor_id: string | null;
  limite_credito: number | null;
  status: "prospect" | "ativo" | "inativo" | "bloqueado" | "reativacao";
  data_ultima_compra: string | null;
  is_seller: boolean;
  desconto_cascata: number[];
  observacoes: string | null;
  onboarding_completo: boolean;
  onboarding_ja_vende: boolean | null;
  onboarding_tempo_vendendo: string | null;
  onboarding_metodos_envio: string[] | null;
  onboarding_vendas_mes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClienteContato {
  id: string;
  cliente_id: string;
  nome: string;
  cargo: string | null;
  telefone: string | null;
  whatsapp: string | null;
  email: string | null;
  principal: boolean;
  created_at: string;
}

export interface ClienteRepresentada {
  id: string;
  cliente_id: string;
  representada_id: string;
  tabela_preco_id: string | null;
  condicao_pagamento: string | null;
  desconto_padrao: number | null;
  limite_credito: number | null;
  observacoes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Pedido {
  id: string;
  numero: number;
  share_token: string;
  cliente_id: string;
  representada_id: string;
  tabela_preco_id: string | null;
  vendedor_id: string | null;
  data_pedido: string;
  status: string;
  subtotal: number;
  desconto_percentual: number;
  desconto_valor: number;
  desconto_cascata: number[];
  acrescimo_cascata: number[];
  valor_total: number;
  condicao_pagamento: string | null;
  forma_pagamento: string | null;
  previsao_entrega: string | null;
  observacao_cliente: string | null;
  observacao_representada: string | null;
  observacao_interna: string | null;
  numero_pedido_fabrica: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface PedidoItem {
  id: string;
  pedido_id: string;
  produto_id: string | null;
  variacao_id: string | null;
  sku_snapshot: string | null;
  descricao_snapshot: string | null;
  quantidade: number;
  preco_tabela: number;
  desconto_item_percentual: number;
  desconto_cascata: number[];
  acrescimo_cascata: number[];
  preco_liquido_manual: number | null;
  tabela_preco_id: string | null;
  observacao: string | null;
  desconto_item_valor: number;
  preco_unitario_final: number;
  valor_total: number;
  created_at: string;
}

export const CLIENTE_STATUS_OPTIONS = [
  { value: "prospect", label: "Prospect" },
  { value: "ativo", label: "Ativo" },
  { value: "inativo", label: "Inativo" },
  { value: "bloqueado", label: "Bloqueado" },
  { value: "reativacao", label: "Reativação" },
] as const;

export const PEDIDO_STATUS_OPTIONS = [
  { value: "orcamento", label: "Orçamento" },
  { value: "aguardando_aprovacao", label: "Aguardando aprovação" },
  { value: "enviado", label: "Enviado" },
  { value: "confirmado", label: "Confirmado" },
  { value: "faturado", label: "Faturado" },
  { value: "em_transporte", label: "Em transporte" },
  { value: "entregue", label: "Entregue" },
  { value: "pendencia", label: "Pendência" },
  { value: "cancelado", label: "Cancelado" },
  { value: "rejeitado", label: "Rejeitado" },
] as const;

/** status que contam como venda realizada (para métricas de "vendido") */
export const STATUS_VENDA = [
  "confirmado",
  "faturado",
  "em_transporte",
  "entregue",
  "pendencia",
] as const;

export const CONDICAO_PAGAMENTO_OPTIONS = [
  "À vista",
  "PIX",
  "Boleto 7 dias",
  "Boleto 14 dias",
  "Boleto 21/28 dias",
  "28/35/42 dias",
  "30/60/90 dias",
] as const;

export const UF_LIST = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB",
  "PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO",
] as const;

export type ActionResult<T = { id?: string }> =
  | ({ ok: true } & T)
  | { ok: false; error: string };

export const TIPO_TABELA_OPTIONS = [
  "Loja",
  "Distribuidor",
  "Seller",
  "Especial",
  "Promocional",
] as const;

export const UNIDADE_OPTIONS = ["UN", "PC", "CX", "KG", "MT", "PAR", "JG", "L"] as const;

// ──────────────────────────────── Tarefas ──────────────────────────────────
export const TAREFA_TIPO_OPTIONS = [
  { value: "ligacao", label: "Ligação" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "email", label: "E-mail" },
  { value: "visita", label: "Visita" },
  { value: "reuniao", label: "Reunião" },
  { value: "followup", label: "Follow-up" },
  { value: "outro", label: "Outro" },
] as const;

export const TAREFA_PRIORIDADE_OPTIONS = [
  { value: "baixa", label: "Baixa" },
  { value: "media", label: "Média" },
  { value: "alta", label: "Alta" },
] as const;

export const TAREFA_STATUS_OPTIONS = [
  { value: "pendente", label: "Pendente" },
  { value: "em_andamento", label: "Em andamento" },
  { value: "concluida", label: "Concluída" },
  { value: "cancelada", label: "Cancelada" },
] as const;

// ───────────────────────────── CRM / Oportunidades ─────────────────────────
export const CRM_ETAPA_OPTIONS = [
  { value: "prospect", label: "Prospect" },
  { value: "primeiro_contato", label: "Primeiro contato" },
  { value: "apresentacao", label: "Apresentação" },
  { value: "tabela_enviada", label: "Tabela enviada" },
  { value: "negociacao", label: "Negociação" },
  { value: "primeiro_pedido", label: "Primeiro pedido" },
  { value: "cliente_ativo", label: "Cliente ativo" },
  { value: "perdido", label: "Perdido" },
] as const;

// ═══════════════════════════ Linha Própria (estoque + drop) ════════════════

export interface Fornecedor {
  id: string;
  nome: string;
  razao_social: string | null;
  cnpj: string | null;
  telefone: string | null;
  whatsapp: string | null;
  email: string | null;
  site: string | null;
  cep: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  estado: string | null;
  observacoes: string | null;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

// ──────────────────── Dropshipping (schema `dropshipping`) ────────────────────
// Sistema novo, separado da representação. Fornecedores/produtos/preços
// próprios — não confundir com comercial.Fornecedor/Representada acima.

export interface DropFornecedor {
  id: string;
  nome: string;
  razao_social: string | null;
  cnpj: string | null;
  telefone: string | null;
  whatsapp: string | null;
  email: string | null;
  observacoes: string | null;
  /** Prioriza `comercial.representadas.logo_url` por CNPJ (ver
   *  `listDropFornecedores`), já que o fornecedor de dropshipping normalmente
   *  já é uma representada da PH (mesmo CNPJ) com logo cadastrado lá — sem
   *  casar com nenhuma representada, cai na própria coluna `logo_url` desse
   *  fornecedor (caso de quem só existe no dropshipping, ex.: VIPAPLAST). */
  logo_url: string | null;
  ativo: boolean;
  /** Minutos entre lotes automáticos do pacote combinado pro fornecedor —
   *  null = desativado, continua 100% manual (ver
   *  dropshipping-pedido-envio-automatico.ts). */
  envio_automatico_intervalo_min: number | null;
  envio_automatico_ultimo_em: string | null;
  /** Explicação + regras mostradas ao seller antes de solicitar acesso a
   *  esse fornecedor (ver seller_fornecedor_acesso). */
  regras_acesso: string | null;
  prazo_entrega: string | null;
  horario_corte_flex: string | null;
  horario_corte_correios: string | null;
  horario_corte_ponto_coleta: string | null;
  horario_postagem: string | null;
  forma_pagamento: string | null;
  politica_garantia: string | null;
  /** Observações pro seller ver — diferente de `observacoes` (nota interna do admin). */
  observacoes_seller: string | null;
  created_at: string;
  updated_at: string;
}

export const DROP_TABELA_CODIGOS = ["cpf", "cnpj"] as const;
export type DropTabelaCodigo = (typeof DROP_TABELA_CODIGOS)[number];

export interface DropTabelaPreco {
  id: string;
  codigo: DropTabelaCodigo;
  nome: string;
  descricao: string | null;
}

export interface DropAtributoMl {
  id: string;
  nome: string;
  value_id?: string;
  value_name: string;
}

export interface DropCompatibilidadeVeiculo {
  marca_id?: string;
  marca_nome?: string;
  modelo_id: string;
  modelo_nome: string;
  ano_inicio: number;
  ano_fim: number;
}

export interface DropProduto {
  id: string;
  fornecedor_id: string | null;
  sku: string;
  nome: string;
  descricao: string | null;
  imagem_url: string | null;
  imagens: string[];
  ml_category_id: string | null;
  ml_category_nome: string | null;
  ml_atributos: DropAtributoMl[];
  ml_compatibilidade: DropCompatibilidadeVeiculo[];
  gtin: string | null;
  altura: number | null;
  largura: number | null;
  comprimento: number | null;
  peso: number | null;
  marca: string | null;
  categoria_interna: string | null;
  variacao: string | null;
  transporte_aceito: string[];
  estoque_atual: number;
  estoque_minimo: number;
  unidades_por_kit: number;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

/** Linha de produto já com o preço (tabela CNPJ) resolvido, pra tela de admin. */
export interface DropProdutoRow extends DropProduto {
  fornecedor: string | null;
  custoCnpj: number | null;
  precoSugeridoCnpj: number | null;
}

export interface Compra {
  id: string;
  fornecedor_id: string | null;
  numero_nota: string | null;
  data_compra: string;
  frete: number;
  outras_despesas: number;
  valor_total: number;
  status: "rascunho" | "recebida" | "cancelada";
  observacoes: string | null;
  created_at: string;
}

export interface CompraItem {
  id: string;
  compra_id: string;
  produto_id: string | null;
  descricao: string | null;
  quantidade: number;
  custo_unitario: number;
  subtotal: number;
}

export interface EstoqueMovimento {
  id: string;
  produto_id: string;
  tipo: "entrada" | "saida" | "ajuste";
  quantidade: number;
  saldo_apos: number;
  origem_tipo: string | null;
  origem_id: string | null;
  observacao: string | null;
  created_at: string;
}

export interface ContaReceber {
  id: string;
  pedido_id: string | null;
  cliente_id: string | null;
  descricao: string;
  valor: number;
  vencimento: string | null;
  forma: string | null;
  status: "aberto" | "pago" | "vencido" | "cancelado";
  valor_pago: number | null;
  pago_em: string | null;
  observacoes: string | null;
  created_at: string;
}

export const PEDIDO_TIPO_OPTIONS = [
  { value: "representacao", label: "Representação" },
  { value: "drop_proprio", label: "Drop (linha própria)" },
] as const;

export const CANAL_VENDA_OPTIONS = [
  "Mercado Livre",
  "Shopee",
  "Amazon",
  "Site próprio",
  "WhatsApp",
  "Outro",
] as const;

export const FORMA_RECEBIMENTO_OPTIONS = [
  { value: "pix", label: "Pix" },
  { value: "boleto", label: "Boleto" },
  { value: "dinheiro", label: "Dinheiro" },
  { value: "cartao", label: "Cartão" },
  { value: "transferencia", label: "Transferência" },
  { value: "outro", label: "Outro" },
] as const;

export const CONTA_RECEBER_STATUS = [
  { value: "aberto", label: "Em aberto" },
  { value: "pago", label: "Pago" },
  { value: "vencido", label: "Vencido" },
  { value: "cancelado", label: "Cancelado" },
] as const;
