import { z } from "zod";
import { parseNumeroBR } from "./format";

/** string opcional que vira null quando vazia */
const optionalText = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional();

/**
 * Percentual (comissão, desconto de tabela, etc.): aceita "12,5" ou "12.5"
 * — o ponto é tratado como separador decimal (vira vírgula). Vazio → null.
 */
const percentualOpcional = z
  .union([z.number(), z.string()])
  .transform((v) => {
    if (v === "" || v === null || v === undefined) return null;
    return parseNumeroBR(v);
  })
  .nullable()
  .optional();

/** normaliza checkbox-group do RHF (array | string | false) para string[] */
const stringArray = z.preprocess(
  (v) => (Array.isArray(v) ? v.filter(Boolean) : v ? [v] : []),
  z.array(z.string())
);

/**
 * Número opcional aceitando "" | number | string.
 * Usa parseNumeroBR (só trata "." como milhar quando também há ",") — um
 * input nativo type="number" sempre devolve o decimal com ponto (ex.:
 * "150.5"), então remover todo ponto sem essa checagem multiplicava o
 * valor por 10/100 (virava 15050).
 */
const optionalNumber = z
  .union([z.number(), z.string()])
  .transform((v) => (v === "" || v === null || v === undefined ? null : parseNumeroBR(v)))
  .nullable()
  .optional();

// ─────────────────────────────── Representada ───────────────────────────────
export const representadaSchema = z.object({
  razao_social: z.string().trim().min(2, "Informe a razão social"),
  nome_fantasia: optionalText,
  cnpj: optionalText,
  inscricao_estadual: optionalText,
  telefone: optionalText,
  whatsapp: optionalText,
  email: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional()
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "E-mail inválido"),
  site: optionalText,
  contato_comercial: optionalText,
  contato_financeiro: optionalText,
  cep: optionalText,
  logradouro: optionalText,
  numero: optionalText,
  complemento: optionalText,
  bairro: optionalText,
  cidade: optionalText,
  estado: optionalText,
  pedido_minimo: optionalNumber,
  percentual_comissao_padrao: percentualOpcional,
  desconto_maximo_padrao: percentualOpcional,
  prazo_pagamento_padrao: optionalText,
  prazo_entrega: optionalText,
  logo_url: optionalText,
  observacoes: optionalText,
  modalidades: stringArray.refine((a) => a.length > 0, "Selecione ao menos uma modalidade"),
  dropship_faturamento: optionalText,
  dropship_condicoes_pagamento: stringArray,
  dropship_observacoes: optionalText,
  ativa: z.boolean().default(true),
});
export type RepresentadaInput = z.input<typeof representadaSchema>;
export type RepresentadaValues = z.output<typeof representadaSchema>;

// ──────────────────────────────── Categoria ────────────────────────────────
export const categoriaSchema = z.object({
  representada_id: z.string().uuid("Selecione a representada"),
  nome: z.string().trim().min(2, "Informe o nome"),
  descricao: optionalText,
});

/** Categoria própria da linha própria (sem representada) — só nome + margem mínima. */
export const categoriaLinhaPropriaSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome"),
  margem_minima_percentual: percentualOpcional,
  ativa: z.boolean().default(true),
});

/** Um eixo de variação: nome + lista de valores possíveis. */
export const variacaoEixoSchema = z.object({
  nome: z.string().trim().min(1, "Informe o nome do eixo"),
  valores: z.array(z.string().trim().min(1)).default([]),
});

// ───────────────────────────────── Produto ─────────────────────────────────
export const produtoSchema = z.object({
  representada_id: z.string().uuid("Selecione a representada"),
  categoria_id: z
    .string()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional(),
  sku: z.string().trim().min(1, "Informe o SKU"),
  codigo_fabrica: optionalText,
  ean: optionalText,
  ncm: optionalText,
  nome: z.string().trim().min(2, "Informe o nome"),
  descricao: optionalText,
  marca: optionalText,
  aplicacao: optionalText,
  montadora: optionalText,
  modelo: optionalText,
  ano_inicio: optionalNumber,
  ano_fim: optionalNumber,
  unidade: optionalText,
  peso: optionalNumber,
  preco_bruto: optionalNumber,
  altura: optionalNumber,
  largura: optionalNumber,
  comprimento: optionalNumber,
  imagem_url: optionalText,
  observacoes: optionalText,
  ativo: z.boolean().default(true),
  tem_variacoes: z.boolean().default(false),
  variacao_eixos: z.array(variacaoEixoSchema).default([]),
});
export type ProdutoInput = z.input<typeof produtoSchema>;
export type ProdutoValues = z.output<typeof produtoSchema>;

// ─────────────────────────────── Variações ─────────────────────────────────
export const produtoVariacaoSchema = z.object({
  sku: z.string().trim().min(1, "Informe o SKU da variação"),
  atributos: z.record(z.string(), z.string()).default({}),
  preco_bruto: optionalNumber,
  codigo_fabrica: optionalText,
  ean: optionalText,
  imagem_url: optionalText,
  peso: optionalNumber,
  ativo: z.boolean().default(true),
  ordem: z.number().int().default(0),
  observacoes: optionalText,
});
export type ProdutoVariacaoInput = z.input<typeof produtoVariacaoSchema>;

export const salvarVariacoesSchema = z.object({
  produto_id: z.string().uuid("Produto inválido"),
  eixos: z.array(variacaoEixoSchema).default([]),
  variacoes: z.array(produtoVariacaoSchema).default([]),
});

// ────────────────────────────── Tabela de Preço ─────────────────────────────
export const tabelaSchema = z.object({
  representada_id: z.string().uuid("Selecione a representada"),
  nome: z.string().trim().min(2, "Informe o nome da tabela"),
  descricao: optionalText,
  tipo: optionalText,
  desconto_percentual: z
    .union([z.number(), z.string()])
    .transform((v) => {
      const n = typeof v === "number" ? v : parseNumeroBR(v);
      return n != null && Number.isFinite(n) ? Math.min(Math.max(n, 0), 100) : 0;
    })
    .default(0),
  data_inicio: optionalText,
  data_fim: optionalText,
  ativa: z.boolean().default(true),
});
export type TabelaInput = z.input<typeof tabelaSchema>;
export type TabelaValues = z.output<typeof tabelaSchema>;

// ───────────────────────────────── Cliente ─────────────────────────────────
const optionalEmail = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional()
  .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "E-mail inválido");

export const clienteSchema = z
  .object({
    tipo_pessoa: z.enum(["juridica", "fisica"]).default("juridica"),
    cnpj: optionalText,
    cpf: optionalText,
    razao_social: optionalText,
    nome_fantasia: optionalText,
    inscricao_estadual: optionalText,
    telefone: optionalText,
    whatsapp: optionalText,
    email: optionalEmail,
    site: optionalText,
    cep: optionalText,
    logradouro: optionalText,
    numero: optionalText,
    complemento: optionalText,
    bairro: optionalText,
    cidade: optionalText,
    estado: optionalText,
    vendedor_id: z
      .string()
      .transform((v) => (v === "" ? null : v))
      .nullable()
      .optional(),
    limite_credito: optionalNumber,
    status: z
      .enum(["prospect", "ativo", "inativo", "bloqueado", "reativacao"])
      .default("prospect"),
    is_seller: z.coerce.boolean().default(false),
    desconto_cascata: z.array(z.number().min(0).max(100)).max(6).default([]),
    observacoes: optionalText,
  })
  .refine((d) => !!(d.razao_social || d.nome_fantasia), {
    message: "Informe a razão social ou o nome do cliente",
    path: ["razao_social"],
  });
/** Auto-cadastro público de seller (/drop/cadastro) — só os campos que o próprio
 *  seller pode preencher; status/is_seller/vendedor são fixados pela action. */
export const sellerCadastroSchema = z
  .object({
    cnpj: optionalText,
    razao_social: optionalText,
    nome_fantasia: optionalText,
    inscricao_estadual: optionalText,
    telefone: optionalText,
    whatsapp: optionalText,
    email: z.string().trim().email("E-mail inválido"),
    senha: z.string().min(6, "A senha precisa ter pelo menos 6 caracteres"),
    confirmar_senha: z.string(),
    cep: optionalText,
    logradouro: optionalText,
    numero: optionalText,
    complemento: optionalText,
    bairro: optionalText,
    cidade: optionalText,
    estado: optionalText,
  })
  .refine((d) => !!(d.razao_social || d.nome_fantasia), {
    message: "Informe a razão social ou o nome",
    path: ["razao_social"],
  })
  .refine((d) => !!d.cnpj, {
    message: "Informe o CNPJ",
    path: ["cnpj"],
  })
  .refine((d) => !!d.inscricao_estadual, {
    // o Mercado Livre exige IE atualizada pra ativar o Faturador (emissão de
    // NF-e via API) — "ISENTO" (ver checkbox no form) também conta como preenchido.
    message: "Informe a Inscrição Estadual (ou marque \"Isento\")",
    path: ["inscricao_estadual"],
  })
  .refine((d) => !!d.whatsapp, {
    // obrigatório pra sempre existir um número verificado por OTP — ver
    // whatsapp-verificacao.ts e o gate de confirmação no formulário.
    message: "Informe o WhatsApp e confirme o código de verificação",
    path: ["whatsapp"],
  })
  .refine((d) => d.senha === d.confirmar_senha, {
    message: "As senhas não conferem",
    path: ["confirmar_senha"],
  });
export type SellerCadastroInput = z.input<typeof sellerCadastroSchema>;

export const SELLER_INTERESSE_OPTIONS = [
  "Calotas", "Tapetes", "Engates", "Acessórios internos", "Frisos", "Outros",
] as const;

export const SELLER_TEMPO_VENDENDO_OPTIONS = [
  { value: "menos_6m", label: "Menos de 6 meses" },
  { value: "seis_12m", label: "6 meses a 1 ano" },
  { value: "um_2anos", label: "1 a 2 anos" },
  { value: "mais_2anos", label: "Mais de 2 anos" },
] as const;

/** Métodos de envio que a PH de fato opera — só esses 3 (decisão
 *  operacional: não lidamos com Shopee, Full, Coleta/agência nem envio fora
 *  da rede do Mercado Envios). "Correios" aqui é o drop_off padrão do
 *  Mercado Envios (mode "me2", sem logistic_type) — antes existia um
 *  "mercado_envios" separado pro mesmo tipo e um "correios" que na verdade
 *  publicava fora da rede ME (mode "custom"); unificados nesse valor único
 *  em 2026-11-23. "Ponto de Coleta" é o nome real do ML pro antigo rótulo
 *  "Coleta programada" (logistic_type "xd_drop_off"). */
export const SELLER_METODO_ENVIO_OPTIONS = [
  { value: "flex", label: "Flex" },
  { value: "correios", label: "Correios" },
  { value: "ponto_coleta", label: "Ponto de Coleta" },
] as const;

/** Mesmo vocabulário acima — existia uma versão sem "Shopee Express" pra uso
 *  específico do Mercado Livre, mas como Shopee não é mais uma opção aqui, os
 *  dois exports já são idênticos. Mantido separado só pra não quebrar quem já
 *  importa esse nome (ver dropshipping-ml-catalogo.ts). */
export const ML_METODO_ENVIO_OPTIONS = SELLER_METODO_ENVIO_OPTIONS;

/** Os dois tipos de anúncio de verdade pra revenda no Mercado Livre — ids
 *  confirmados contra GET /sites/MLB/listing_types. Os outros tiers que a
 *  API lista (Diamante/Ouro/Prata/Bronze/Grátis) são legados/promocionais,
 *  não uma escolha real na hora de publicar. "gold_pro" (Premium) é o
 *  padrão quando o seller não escolhe (ver resolverListingType em
 *  lib/sistema/dropshipping-ml-catalogo.ts). */
export const ML_TIPO_ANUNCIO_OPTIONS = [
  { value: "gold_special", label: "Clássico (comissão menor)" },
  { value: "gold_pro", label: "Premium (mais exposição)" },
] as const;

export const SELLER_VENDAS_MES_OPTIONS = [
  { value: "ate_10", label: "Até 10 vendas" },
  { value: "11_50", label: "11 a 50 vendas" },
  { value: "51_200", label: "51 a 200 vendas" },
  { value: "mais_200", label: "Mais de 200 vendas" },
] as const;

export const REGRA_NF_TEXTO =
  'O Mercado Livre tem um emissor fiscal nativo, o "Faturador". Com ele ativo no painel do ML (CNPJ + Inscrição Estadual atualizada + certificado digital A1), a nota fiscal da sua venda pode ser emitida automaticamente. Se você não ativar, não tem problema — nada trava: você recebe a venda normalmente e, assim que declarar a nota fiscal manualmente no Mercado Livre e a etiqueta ficar disponível, o pedido aparece em "Pedidos" para você baixar e enviar ao fornecedor.';

export const sellerOnboardingSchema = z
  .object({
    jaVendeMarketplace: z.boolean(),
    tempoVendendo: z.enum(["menos_6m", "seis_12m", "um_2anos", "mais_2anos"]).optional(),
    metodosEnvio: z.array(z.string()).optional(),
    vendasMes: z.enum(["ate_10", "11_50", "51_200", "mais_200"]).optional(),
    // regra de emissão de NF (Faturador do ML vs. fluxo manual) — ver OnboardingFlow.tsx
    regraNfAceita: z.literal(true, { message: "Confirme que leu como funciona a nota fiscal da venda" }),
  })
  .superRefine((d, ctx) => {
    if (!d.jaVendeMarketplace) return;
    if (!d.tempoVendendo) {
      ctx.addIssue({ code: "custom", path: ["tempoVendendo"], message: "Selecione uma opção" });
    }
    if (!d.metodosEnvio || d.metodosEnvio.length === 0) {
      ctx.addIssue({ code: "custom", path: ["metodosEnvio"], message: "Selecione pelo menos um método" });
    }
    if (!d.vendasMes) {
      ctx.addIssue({ code: "custom", path: ["vendasMes"], message: "Selecione uma opção" });
    }
  });

export type ClienteInput = z.input<typeof clienteSchema>;
export type ClienteValues = z.output<typeof clienteSchema>;

export const clienteContatoSchema = z.object({
  cliente_id: z.string().uuid(),
  nome: z.string().trim().min(2, "Informe o nome"),
  cargo: optionalText,
  telefone: optionalText,
  whatsapp: optionalText,
  email: optionalEmail,
  principal: z.boolean().default(false),
});

export const clienteRepresentadaSchema = z.object({
  cliente_id: z.string().uuid(),
  representada_id: z.string().uuid("Selecione a representada"),
  tabela_preco_id: z
    .string()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional(),
  condicao_pagamento: optionalText,
  desconto_padrao: percentualOpcional,
  limite_credito: optionalNumber,
  observacoes: optionalText,
});

// ───────────────────────────────── Pedido ──────────────────────────────────
export const pedidoItemInput = z.object({
  produto_id: z.string().uuid(),
  variacao_id: z
    .string()
    .uuid()
    .nullable()
    .optional()
    .transform((v) => v ?? null),
  sku_snapshot: z.string(),
  descricao_snapshot: z.string(),
  quantidade: z.number().positive("Quantidade inválida"),
  preco_tabela: z.number().nonnegative(),
  desconto_item_percentual: z.number().min(0).max(100).default(0),
  desconto_cascata: z.array(z.number().min(0).max(100)).max(3).default([]),
  acrescimo_cascata: z.array(z.number().min(0).max(1000)).max(2).default([]),
  preco_liquido_manual: z
    .number()
    .nonnegative()
    .nullable()
    .optional()
    .transform((v) => v ?? null),
  tabela_preco_id: z
    .string()
    .uuid()
    .nullable()
    .optional()
    .transform((v) => v ?? null),
  observacao: optionalText,
});

export const pedidoSchema = z.object({
  cliente_id: z.string().uuid("Selecione o cliente"),
  representada_id: z.string().uuid("Selecione a representada"),
  tabela_preco_id: z
    .string()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional(),
  vendedor_id: z
    .string()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional(),
  condicao_pagamento: optionalText,
  forma_pagamento: optionalText,
  previsao_entrega: optionalText,
  data_pedido: optionalText,
  observacao_cliente: optionalText,
  observacao_representada: optionalText,
  observacao_interna: optionalText,
  desconto_modo: z.enum(["percentual", "valor"]).default("percentual"),
  desconto_input: z.number().min(0).default(0),
  desconto_cascata: z.array(z.number().min(0).max(100)).max(6).default([]),
  itens: z.array(pedidoItemInput).min(1, "Adicione ao menos um produto"),
});
export type PedidoFormValues = z.infer<typeof pedidoSchema>;

// ─────────────────────────── Configurações ─────────────────────────────────
export const meuPerfilSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome"),
  telefone: optionalText,
});

export const empresaConfigSchema = z.object({
  empresa_nome: z.string().trim().min(2, "Informe o nome da empresa"),
  whatsapp: optionalText,
  telefone: optionalText,
  email: optionalEmail,
  cnpj: optionalText,
  endereco: optionalText,
  cidade: optionalText,
  site: optionalText,
  observacoes_padrao_pedido: optionalText,
});

const valorMeta = z.union([z.number(), z.string()]).transform((v) => {
  const n = typeof v === "number" ? v : parseNumeroBR(v);
  return n != null && n >= 0 ? n : 0;
});

export const metaGeralSchema = z.object({
  ano: z.coerce.number().int().min(2020).max(2100),
  mes: z.coerce.number().int().min(1).max(12),
  valor_meta: valorMeta,
});

export const metaVendedorSchema = z.object({
  ano: z.coerce.number().int().min(2020).max(2100),
  mes: z.coerce.number().int().min(1).max(12),
  vendedor_id: z.string().uuid("Selecione o vendedor"),
  representada_id: optionalText,
  valor_meta: valorMeta,
});

// ──────────────────────────────── Tarefas ──────────────────────────────────
export const tarefaSchema = z.object({
  titulo: z.string().trim().min(2, "Informe um título"),
  descricao: optionalText,
  tipo: z.enum(["ligacao", "whatsapp", "email", "visita", "reuniao", "followup", "outro"]),
  cliente_id: optionalText,
  representada_id: optionalText,
  pedido_id: optionalText,
  responsavel_id: optionalText,
  data_prevista: optionalText,
  prioridade: z.enum(["baixa", "media", "alta"]),
  status: z.enum(["pendente", "em_andamento", "concluida", "cancelada"]),
});

// ───────────────────────────── CRM / Oportunidades ─────────────────────────
export const oportunidadeSchema = z.object({
  cliente_id: z.string().uuid("Selecione o cliente"),
  responsavel_id: optionalText,
  etapa: z.enum([
    "prospect",
    "primeiro_contato",
    "apresentacao",
    "tabela_enviada",
    "negociacao",
    "primeiro_pedido",
    "cliente_ativo",
    "perdido",
  ]),
  representada_id: optionalText,
  valor_estimado: optionalNumber,
  proxima_acao: optionalText,
  data_proxima_acao: optionalText,
  observacoes: optionalText,
});

// ───────────────────────── Importação de produtos ──────────────────────────
export const importRowSchema = z.object({
  sku: z.string().trim().min(1),
  nome: z.string().trim().optional().default(""),
  descricao: z.string().trim().optional().default(""),
  preco: z.number().nullable().optional(),
});

// ═══════════════════════════ Linha Própria ════════════════════════════════

export const fornecedorSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome"),
  razao_social: optionalText,
  cnpj: optionalText,
  telefone: optionalText,
  whatsapp: optionalText,
  email: optionalEmail,
  site: optionalText,
  cep: optionalText,
  logradouro: optionalText,
  numero: optionalText,
  complemento: optionalText,
  bairro: optionalText,
  cidade: optionalText,
  estado: optionalText,
  observacoes: optionalText,
  ativo: z.boolean().default(true),
});

export const produtoProprioSchema = z.object({
  sku: z.string().trim().min(1, "Informe o SKU"),
  nome: z.string().trim().min(2, "Informe o nome"),
  descricao: optionalText,
  marca: optionalText,
  fornecedor_id: optionalText,
  categoria_id: optionalText,
  ncm: optionalText,
  ean: optionalText,
  unidade: optionalText,
  imagem_url: optionalText,
  custo: optionalNumber,
  preco_bruto: optionalNumber, // preço de venda ao seller
  margem_minima_percentual: percentualOpcional, // override; sem valor usa o da categoria
  ml_category_id: optionalText,
  ml_category_nome: optionalText,
  ml_item_id: optionalText,
  estoque_minimo: optionalNumber,
  peso: optionalNumber,
  altura: optionalNumber,
  largura: optionalNumber,
  comprimento: optionalNumber,
  ativo: z.boolean().default(true),
  observacoes: optionalText,
});

export const compraItemSchema = z.object({
  produto_id: z.string().uuid("Selecione o produto"),
  quantidade: z.coerce.number().int().positive("Qtd inválida"),
  custo_unitario: z.coerce.number().nonnegative(),
});

// ═══════════════════════════ Dropshipping (schema novo) ═══════════════════

export const dropFornecedorSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome"),
  razao_social: optionalText,
  cnpj: optionalText,
  telefone: optionalText,
  whatsapp: optionalText,
  email: optionalEmail,
  observacoes: optionalText,
  ativo: z.boolean().default(true),
  /** Minutos entre lotes automáticos pro fornecedor — null/vazio = desativado
   *  (continua 100% manual). Ver dropshipping-pedido-envio-automatico.ts. */
  envio_automatico_intervalo_min: z
    .union([z.coerce.number().int().positive(), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v === "" || v == null ? null : v)),
  regras_acesso: optionalText,
  prazo_entrega: optionalText,
  horario_corte_flex: optionalText,
  horario_corte_correios: optionalText,
  horario_corte_ponto_coleta: optionalText,
  horario_postagem: optionalText,
  forma_pagamento: optionalText,
  politica_garantia: optionalText,
  observacoes_seller: optionalText,
});

export const dropProdutoSchema = z.object({
  sku: z.string().trim().min(1, "Informe o SKU"),
  nome: z.string().trim().min(2, "Informe o nome"),
  descricao: optionalText,
  imagem_url: optionalText,
  imagens: z.array(z.string()).default([]),
  ml_category_id: optionalText,
  ml_category_nome: optionalText,
  ml_atributos: z
    .array(z.object({ id: z.string(), nome: z.string(), value_id: z.string().optional(), value_name: z.string() }))
    .default([]),
  gtin: optionalText,
  altura: optionalNumber,
  largura: optionalNumber,
  comprimento: optionalNumber,
  peso: optionalNumber,
  marca: optionalText,
  categoria_interna: optionalText,
  variacao: optionalText,
  transporte_aceito: z.array(z.string()).default([]),
  fornecedor_id: optionalText,
  estoque_atual: optionalNumber,
  estoque_minimo: optionalNumber,
  // unidades físicas por anúncio — ex.: "Kit 3 Caixas" = 3. Padrão 1 (a
  // maioria dos produtos não é vendida em kit).
  unidades_por_kit: optionalNumber,
  ativo: z.boolean().default(true),
  // custo real de fábrica — seller CNPJ paga o fornecedor direto
  custoCnpj: optionalNumber,
  precoSugeridoCnpj: optionalNumber,
});

export const compraSchema = z.object({
  fornecedor_id: optionalText,
  numero_nota: optionalText,
  data_compra: optionalText,
  frete: optionalNumber,
  outras_despesas: optionalNumber,
  observacoes: optionalText,
  itens: z.array(compraItemSchema).min(1, "Adicione ao menos um item"),
});

export const ajusteEstoqueSchema = z.object({
  produto_id: z.string().uuid(),
  novo_saldo: z.coerce.number().int().min(0, "Saldo inválido"),
  motivo: z.string().trim().min(2, "Informe o motivo"),
});

export const pedidoDropItemSchema = z.object({
  produto_id: z.string().uuid(),
  quantidade: z.coerce.number().int().positive(),
  preco_venda: z.coerce.number().nonnegative(),
});

export const pedidoDropSchema = z.object({
  cliente_id: z.string().uuid("Selecione o seller"),
  canal: optionalText,
  pedido_externo: optionalText,
  entrega_nome: optionalText,
  entrega_documento: optionalText,
  entrega_telefone: optionalText,
  entrega_cep: optionalText,
  entrega_logradouro: optionalText,
  entrega_numero: optionalText,
  entrega_complemento: optionalText,
  entrega_bairro: optionalText,
  entrega_cidade: optionalText,
  entrega_uf: optionalText,
  observacao_interna: optionalText,
  frete: optionalNumber,
  itens: z.array(pedidoDropItemSchema).min(1, "Adicione ao menos um produto"),
});

export const contaReceberSchema = z.object({
  cliente_id: optionalText,
  pedido_id: optionalText,
  descricao: z.string().trim().min(2, "Informe a descrição"),
  valor: z.coerce.number().positive("Valor inválido"),
  vencimento: optionalText,
  forma: optionalText,
  observacoes: optionalText,
});

export const marcarPagoSchema = z.object({
  id: z.string().uuid(),
  valor_pago: optionalNumber,
  pago_em: optionalText,
  forma: optionalText,
});
