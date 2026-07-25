// Shared client-safe pricing + markdown generation for proposals.
// Prices are in UF (Unidad de Fomento).

/* ---------------- CATEGORIZED SPECIALTIES (Step 2) ---------------- */

export type CategoryDef = {
  key: string;
  label: string;
  options: Record<string, string>;
};

export const KNOWLEDGE_CATEGORIES: CategoryDef[] = [
  {
    key: "tax_compliance",
    label: "Cumplimiento Tributario",
    options: {
      f29: "F29 (IVA mensual)",
      f22: "F22 (Renta anual)",
      dj: "Declaraciones Juradas (DJ)",
      op_renta: "Operación Renta",
      ppm: "PPM y retenciones",
      inicio_termino: "Inicio de actividades / Término de giro",
    },
  },
  {
    key: "accounting",
    label: "Contabilidad",
    options: {
      full: "Contabilidad completa",
      simplified: "Contabilidad simplificada",
      pro_pyme_transparente: "Régimen Pro Pyme Transparente (14 D N°8)",
      pro_pyme_general: "Régimen Pro Pyme General (14 D N°3)",
      financial_statements: "Estados financieros",
    },
  },
  {
    key: "payroll",
    label: "Remuneraciones y Derecho Laboral",
    options: {
      liquidaciones: "Remuneraciones y liquidaciones",
      previred: "Previred",
      contratos: "Contratos y finiquitos",
      dt: "Trámites Dirección del Trabajo",
      subsidios: "Subsidios y licencias médicas",
    },
  },
  {
    key: "audit",
    label: "Auditoría y Consultoría Financiera",
    options: {
      external: "Auditorías externas",
      tax_balance: "Balances tributarios",
      ifrs: "IFRS / NIIF",
      cmf: "Reportería para CMF",
      due_diligence: "Due diligence",
    },
  },
  {
    key: "sectors",
    label: "Sectores Especializados",
    options: {
      crypto: "Crypto y activos digitales",
      real_estate: "Real Estate / Inmobiliarias",
      ecommerce: "E-commerce",
      foreign_investment: "Inversión extranjera",
      ngo: "ONGs y fundaciones",
      healthcare: "Profesionales de la salud",
    },
  },
];

// Flat map { "<cat>__<opt>": "Label — Category" } for compact rendering / pricing keys.
export const KNOWLEDGE_LABELS: Record<string, string> = KNOWLEDGE_CATEGORIES.reduce(
  (acc, cat) => {
    Object.entries(cat.options).forEach(([k, v]) => {
      acc[`${cat.key}__${k}`] = v;
    });
    return acc;
  },
  {} as Record<string, string>,
);

/* ---------------- BOTTLENECKS (Step 3) ---------------- */

export const BOTTLENECK_LABELS: Record<string, string> = {
  sii_ingestion: "Ingreso manual de facturas XML/PDF desde el SII",
  excel_entry: "Carga manual de datos en Excel o software contable",
  chasing_clients: "Perseguir clientes por WhatsApp/Email para solicitar documentos",
  manual_payroll: "Cálculo manual de remuneraciones y subida a Previred",
  repetitive_faqs: "Responder preguntas frecuentes repetitivas de clientes",
  bank_reconciliation: "Conciliar cartolas bancarias",
  payment_reminders: "Recordar pagos a clientes uno por uno",
  send_payslips: "Enviar liquidaciones de sueldo por email",
};

/* ---------------- FEATURES (Step 4) ---------------- */

export const FEATURE_LABELS: Record<string, string> = {
  booking: "Agendamiento de citas",
  portal: "Portal de clientes (Carga de documentos)",
  whatsapp: "Integración WhatsApp",
  contact_form: "Formulario de contacto",
  fee_calc: "Calculadora de honorarios",
  blog: "Blog / Contenido tributario",
  newsletter: "Newsletter / Lead capture",
  tax_calc: "Calculadora tributaria",
  mercadopago: "Mercado Pago",
  flow: "Flow",
  webpay: "Webpay",
  transbank: "Transbank",
  ai_tax_chatbot: "Asistente de IA Tributario (Chatbot)",
  ai_ocr: "Clasificador IA de Documentos (OCR)",
};

export const AI_FEATURE_KEYS = ["ai_tax_chatbot", "ai_ocr"];
export const PAYMENT_FEATURE_KEYS = ["mercadopago", "flow", "webpay", "transbank"];
export const PAYMENT_FEATURE_LABEL: Record<string, string> = {
  mercadopago: "Mercado Pago",
  flow: "Flow",
  webpay: "Webpay",
  transbank: "Transbank",
};

/* ---------------- SUBMISSION TYPES ---------------- */

export type Knowledge = Record<string, boolean>;
export type Bottlenecks = Record<string, boolean>;
export type Features = Record<string, boolean>;

export type SubmissionData = {
  id: string;
  created_at: string;
  // 1.1
  contact_name: string;
  firm_name: string;
  email: string;
  phone: string | null;
  // 1.2
  office_address?: string | null;
  business_phone?: string | null;
  business_hours?: string | null;
  value_proposition?: string | null;
  audience?: string[] | null;
  audience_other?: string | null;
  target_audience?: string | null; // legacy free text
  // 1.3
  has_domain?: boolean | null;
  domain_name?: string | null;
  email_accounts?: string | null;
  brand_tone?: string | null;
  color_preferences?: string | null;
  // Step 2
  knowledge: Knowledge;
  knowledge_others?: Record<string, string> | null;
  knowledge_other?: string | null; // legacy
  // Step 3
  sii_invoice_handling?: string | null;
  bank_reconciliation?: string | null;
  bottlenecks: Bottlenecks;
  bottlenecks_other?: string | null;
  // Step 4
  features: Features;
  features_other?: string | null;
  // Admin
  adjustments: Adjustments;
  admin_notes: string | null;
  payment_terms: string | null;
  status: string;
};

export type Adjustments = {
  base?: number;
  perTaxModule?: number;
  perBottleneck?: number;
  perAiFeature?: number;
  perPaymentGateway?: number;
  perFeature?: number;
  discountPct?: number;
  retainerPct?: number;
  customLineItems?: { label: string; amount: number }[];
  itemOverrides?: Record<string, number>;
};

export const DEFAULT_ADJUSTMENTS: Required<Omit<Adjustments, "customLineItems" | "itemOverrides">> & {
  customLineItems: { label: string; amount: number }[];
  itemOverrides: Record<string, number>;
} = {
  base: 25,
  perTaxModule: 0, // Specialties are content within the corporate site, not billable modules.
  perBottleneck: 10,
  perAiFeature: 17,
  perPaymentGateway: 8, // Charged once for the primary gateway (see computePricing).
  perFeature: 12,
  discountPct: 0,
  retainerPct: 10,
  customLineItems: [],
  itemOverrides: {},
};

/* ---------------- TEXT HYGIENE ---------------- */

const GENERIC_OTHER_PATTERNS = [
  /^otros?$/i,
  /^ninguno$/i,
  /^n\/?a$/i,
  /^no aplica$/i,
  /^otros?\s+servicios?\s+tributarios?$/i,
  /^otros?\s+.{0,3}$/i,
];

/** Returns cleaned text if user-provided content is meaningful, otherwise null. */
export function cleanOther(input?: string | null): string | null {
  if (!input) return null;
  const t = input.trim();
  if (t.length < 4) return null;
  if (GENERIC_OTHER_PATTERNS.some((r) => r.test(t))) return null;
  return t;
}

/** Synthesizes a raw value proposition into executive language for the PRD/Proposal. */
export function synthesizeValueProp(raw?: string | null, firm = "el estudio"): string {
  const t = (raw || "").trim();
  if (!t) {
    return `${firm} se posiciona como un partner estratégico para sus clientes, combinando rigor técnico, cumplimiento normativo chileno y una operación digital ágil. La propuesta de valor definitiva se consolidará en el discovery inicial.`;
  }
  // Normalize casing and closing punctuation for the fragment we quote.
  const fragment = t.replace(/\s+/g, " ").replace(/[.;]+$/, "");
  const lower = fragment.toLowerCase();
  return `${firm} articula su propuesta de valor en torno a **${lower}**, capacidades que se traducen en un servicio contable y tributario de estándar profesional, con foco en la confianza del cliente, la trazabilidad de sus obligaciones ante el SII y la continuidad operativa de su negocio.`;
}

/* ---------------- PRICING ---------------- */

export function computePricing(s: SubmissionData) {
  const adj = { ...DEFAULT_ADJUSTMENTS, ...(s.adjustments || {}) };
  const items: { key: string; label: string; amount: number }[] = [];

  items.push({
    key: "base",
    label: "Sitio Web Corporativo Base — Diseño & Desarrollo",
    amount: override(adj, "base", adj.base),
  });

  // Specialties → text content of the corporate site, NOT billable modules.
  // We intentionally skip line items for KNOWLEDGE_CATEGORIES here; they are
  // absorbed by "Sitio Web Corporativo Base". Historical `k_*` overrides can be
  // preserved via customLineItems if the consultant wants to re-add them.

  Object.entries(BOTTLENECK_LABELS).forEach(([k, label]) => {
    if (s.bottlenecks?.[k]) {
      items.push({
        key: `b_${k}`,
        label: `Automatización: ${label}`,
        amount: override(adj, `b_${k}`, adj.perBottleneck),
      });
    }
  });

  // Payment gateways → consolidate into a SINGLE "Pasarela de Pagos Principal"
  // line to avoid billing duplicate integration effort. The first selected
  // gateway is used as the recommended primary; others are treated as fallback.
  const selectedPayments = PAYMENT_FEATURE_KEYS.filter((k) => s.features?.[k]);
  if (selectedPayments.length > 0) {
    const primaryKey = selectedPayments[0];
    const primaryLabel = PAYMENT_FEATURE_LABEL[primaryKey];
    const label =
      selectedPayments.length === 1
        ? `Pasarela de Pagos Principal: ${primaryLabel}`
        : `Pasarela de Pagos Principal: ${primaryLabel} (${selectedPayments.length - 1} adicional${selectedPayments.length > 2 ? "es" : ""} como fallback)`;
    items.push({
      key: "f_payment_gateway",
      label,
      amount: override(adj, "f_payment_gateway", adj.perPaymentGateway),
    });
  }

  // Non-payment features (web features + AI modules).
  Object.entries(FEATURE_LABELS).forEach(([k, label]) => {
    if (!s.features?.[k]) return;
    if (PAYMENT_FEATURE_KEYS.includes(k)) return; // handled above
    const isAI = AI_FEATURE_KEYS.includes(k);
    const base = isAI ? adj.perAiFeature : adj.perFeature;
    const prefix = isAI ? "Módulo IA" : "Feature";
    items.push({
      key: `f_${k}`,
      label: `${prefix}: ${label}`,
      amount: override(adj, `f_${k}`, base),
    });
  });


  adj.customLineItems.forEach((it, idx) => {
    items.push({ key: `custom_${idx}`, label: it.label, amount: it.amount });
  });

  const subtotal = items.reduce((s, i) => s + i.amount, 0);
  const discount = (subtotal * adj.discountPct) / 100;
  const total = subtotal - discount;
  const retainer = (total * adj.retainerPct) / 100;

  return { items, subtotal, discount, total, retainer, adj };
}

function override(adj: Adjustments, key: string, fallback: number) {
  const v = adj.itemOverrides?.[key];
  return typeof v === "number" && !isNaN(v) ? v : fallback;
}

export function fmtUF(n: number) {
  return `${n.toFixed(1)} UF`;
}

/* ---------------- HELPERS ---------------- */

function selectedFromCategory(cat: CategoryDef, state: Knowledge = {}) {
  return Object.entries(cat.options)
    .filter(([k]) => state[`${cat.key}__${k}`])
    .map(([, label]) => label);
}

function selectedKeys<T extends string>(labels: Record<T, string>, state: Record<string, boolean> = {}) {
  return (Object.keys(labels) as T[]).filter((k) => state[k]);
}

function formatAudience(s: SubmissionData): string {
  const list = (s.audience || []).filter((a) => a && a !== "Otros");
  const parts: string[] = [];
  if (list.length) parts.push(list.join(", "));
  const otherClean = cleanOther(s.audience_other);
  if (otherClean) parts.push(`Otros: ${otherClean}`);
  const targetClean = cleanOther(s.target_audience);
  if (targetClean) parts.push(targetClean);
  return parts.join(" · ") || "—";
}

/* ---------------- PRD ---------------- */

export function generatePRD(s: SubmissionData): string {
  const specialtiesBlocks = KNOWLEDGE_CATEGORIES.map((cat) => {
    const items = selectedFromCategory(cat, s.knowledge);
    const other = cleanOther(s.knowledge_others?.[cat.key]);
    if (!items.length && !other) return "";
    const lines = items.map((i) => `  - ${i}`).join("\n");
    return `- **${cat.label}**\n${lines}${other ? `\n  - _Otros:_ ${other}` : ""}`;
  })
    .filter(Boolean)
    .join("\n");

  const featureKeys = selectedKeys(FEATURE_LABELS, s.features);
  const websiteFeatures = featureKeys.filter(
    (k) => !PAYMENT_FEATURE_KEYS.includes(k) && !AI_FEATURE_KEYS.includes(k),
  );
  const featuresList =
    websiteFeatures.map((k) => `- ${FEATURE_LABELS[k]}`).join("\n") ||
    "- _Sin features seleccionadas._";

  const paymentKeys = featureKeys.filter((k) => PAYMENT_FEATURE_KEYS.includes(k));
  const primaryPayment = paymentKeys[0] ? PAYMENT_FEATURE_LABEL[paymentKeys[0]] : null;
  const fallbackPayments = paymentKeys.slice(1).map((k) => PAYMENT_FEATURE_LABEL[k]);

  const aiModules = featureKeys.filter((k) => AI_FEATURE_KEYS.includes(k)).map((k) => FEATURE_LABELS[k]);
  const hasPortal = !!s.features?.portal;
  const hasAiChatbot = !!s.features?.ai_tax_chatbot;
  const hasOcr = !!s.features?.ai_ocr;
  const hasRag = hasAiChatbot || hasOcr;
  const featuresOtherClean = cleanOther(s.features_other);

  return `# Product Requirements Document (PRD)
### Sitio Web Corporativo — ${s.firm_name}

> **Documento técnico interno.** Este PRD define el alcance funcional, no funcional y regulatorio del sitio web y plataforma digital del cliente. Está dirigido al equipo de ingeniería, diseño y aseguramiento de calidad.

| Campo | Valor |
|---|---|
| **Cliente** | ${s.firm_name} |
| **Responsable de negocio** | ${s.contact_name} |
| **Referencia** | ${s.id.slice(0, 8).toUpperCase()} |
| **Fecha de emisión** | ${new Date().toLocaleDateString("es-CL")} |
| **Versión** | 1.0 |

---

## 1. Contexto de Negocio

**${s.firm_name}** es un estudio de servicios contables y tributarios con operación en Chile. El presente documento consolida los requerimientos capturados durante el proceso de diagnóstico y establece las bases para el desarrollo de su plataforma digital corporativa.

### 1.1 Propuesta de Valor (Enunciado Ejecutivo)

${synthesizeValueProp(s.value_proposition, s.firm_name)}

### 1.2 Perfil de Marca y Objetivos

| Atributo | Detalle |
|---|---|
| Firma | ${s.firm_name} |
| Dirección de oficina | ${s.office_address || "—"} |
| Teléfono empresa | ${s.business_phone || "—"} |
| Horario de atención | ${s.business_hours || "—"} |
| Público objetivo | ${formatAudience(s)} |
| Tono de marca | ${s.brand_tone || "—"} |
| Paleta / colores | ${s.color_preferences || "—"} |

---

## 2. Personas y Audiencia

Público objetivo declarado por el cliente: **${formatAudience(s)}**.

Cada segmento requiere una narrativa diferenciada en la home, testimoniales alineados y CTAs específicos. El sitio debe permitir segmentación por tipo de cliente sin fragmentar la experiencia principal.

---

## 3. Alcance Funcional

### 3.1 Páginas Core
- **Home** con propuesta de valor y prueba social
- **Servicios** — detalle por área de especialización tributaria y contable
- **Sobre el estudio** — equipo, trayectoria, valores
- **Blog / Recursos** — contenido tributario para SEO y captación
- **Contacto** — formulario validado y datos corporativos

### 3.2 Módulos Funcionales del Sitio
${featuresList}
${featuresOtherClean ? `\n**Requerimientos adicionales declarados por el cliente:**\n> ${featuresOtherClean.replace(/\n/g, "\n> ")}\n` : ""}

### 3.3 Áreas de Especialización a Comunicar en el Sitio

> Las siguientes especialidades corresponden a **contenido y estructura de páginas** dentro del sitio corporativo (secciones de "Servicios" y landings especializadas). No se implementan como módulos de software independientes.

${specialtiesBlocks || "- _No se declararon áreas de especialización._"}
${hasPortal ? `
### 3.4 Portal de Clientes — Especificación Técnica

- **Almacenamiento:** Amazon S3 (bucket privado, versionado activado) con URLs firmadas de expiración corta.
- **Cifrado:** AES-256 en reposo (SSE-S3 / SSE-KMS) y TLS 1.2+ en tránsito.
- **Tamaño máximo por archivo:** 20 MB. Cargas mayores requieren subida multipart y aprobación del consultor.
- **Tipos de archivo permitidos:** \`.pdf\`, \`.xml\`, \`.xlsx\`, \`.xls\`, \`.csv\`. Cualquier otro tipo es rechazado en cliente y validado nuevamente en servidor por content-type y magic bytes.
- **Control de acceso:** cada archivo queda asociado al \`user_id\` del cliente; el consultor accede vía rol \`admin\` con RLS a nivel de base de datos.
- **Auditoría:** log inmutable de subidas, descargas y eliminaciones con timestamp y actor.
` : ""}${hasRag ? `
### 3.5 Módulos de IA — Arquitectura RAG

Los módulos${hasAiChatbot ? " **Asistente IA Tributario**" : ""}${hasAiChatbot && hasOcr ? " y" : ""}${hasOcr ? " **Clasificador OCR de Documentos**" : ""} se construyen sobre una arquitectura **Retrieval-Augmented Generation (RAG)**:

- **Base de conocimiento vectorizada** con circulares del SII, oficios y resoluciones de la Dirección del Trabajo, actualizada periódicamente.
- **Embeddings** generados con modelo multilingüe optimizado para español (dimensión ≥ 1024) y almacenados en índice vectorial gestionado.
- **Ventana de contexto** limitada a fragmentos relevantes (top-k = 5) con citación obligatoria de la fuente normativa en la respuesta.
- **Guardrails de PII:** los prompts y respuestas se sanean para eliminar RUT, direcciones, cuentas bancarias y correos antes de persistirse en logs.
- **Retención de conversaciones:** máximo 30 días, con opción de opt-out por parte del cliente conforme a Ley 19.628.
- **Fallback humano:** cuando el modelo no supera el umbral de confianza, la consulta se enruta al equipo del estudio.
` : ""}
---

## 4. Integraciones

${
  primaryPayment
    ? `### 4.1 Pasarela de Pagos Principal\n\n- **Principal:** ${primaryPayment} — integración productiva completa (checkout, webhooks, conciliación de estados).\n${fallbackPayments.length ? `- **Fallback / secundarias:** ${fallbackPayments.join(", ")} — se documentan como opciones habilitables a futuro sin desarrollo adicional en esta fase.\n` : ""}\n> Se implementa **una sola integración productiva** para evitar duplicidad de esfuerzo. El onboarding comercial con el proveedor es responsabilidad del cliente.`
    : "### 4.1 Pasarela de Pagos\n_No se solicitó integración de pagos._"
}
${
  aiModules.length
    ? `\n### 4.2 Módulos de Inteligencia Artificial\n${aiModules.map((m) => `- ${m}`).join("\n")}\n\nVer §3.5 para especificación de arquitectura RAG.`
    : ""
}

---

## 5. Infraestructura Técnica

| Ítem | Especificación |
|---|---|
| Dominio registrado | ${s.has_domain === true ? "Sí" : s.has_domain === false ? "No — a gestionar por consultor" : "—"} |
| Nombre de dominio | ${s.domain_name || "—"} |
| Correos corporativos | ${s.email_accounts || "—"} |
| Stack frontend | React 19 + Vite 7 + Tailwind CSS v4 |
| Stack backend | TanStack Start (SSR) sobre edge runtime |
| Base de datos | PostgreSQL gestionada |
| Hosting | Edge con CDN global y HTTPS obligatorio |
${hasPortal ? "| Almacenamiento documental | Amazon S3 privado, AES-256, URLs firmadas |\n" : ""}${hasRag ? "| Índice vectorial IA | Vector DB gestionada + embeddings multilingües |\n" : ""}| Analítica | GA4 + eventos de conversión personalizados |
| Idioma | Español (Chile) |

---

## 6. Requerimientos No Funcionales

- **Performance:** Lighthouse ≥ 90 en Performance, SEO y Best Practices.
- **Carga inicial:** LCP < 2.0 s en red 4G.
- **Disponibilidad:** SLA objetivo 99.5% mensual.
- **Accesibilidad:** WCAG 2.1 AA en páginas core.
- **SEO técnico:** metadatos únicos por ruta, Open Graph, sitemap.xml y schema.org JSON-LD (LocalBusiness / ProfessionalService).
- **Seguridad:** validación en cliente y servidor, headers CSP/HSTS, rate limiting en formularios.

---

## 7. Cumplimiento Regulatorio (Chile)

- **Ley 19.628** — Protección de datos de carácter personal: aviso de privacidad, consentimiento explícito y retención justificada.
- **Ley 21.719** — Nueva normativa sobre datos personales: alineamiento de procesos de tratamiento y derechos ARCO.
- **Ley 19.799** — Documentos y firma electrónica cuando aplique a flujos de pago o contratos.
- **Norma SII** — respeto a lineamientos de facturación electrónica en integraciones descendentes.

---

## 8. Criterios de Aceptación

- Todas las páginas core publicadas y navegables desde dominio productivo.
- Formularios de contacto entregan notificaciones a los correos corporativos definidos en §5.
- Analítica registra eventos de conversión (envío de formulario, click WhatsApp, descarga de recursos).
- Pruebas Lighthouse superan los umbrales de §6.
- Aprobación formal del cliente sobre home, servicios y contacto.
`;
}


/* ---------------- AUTOMATION BLUEPRINT ---------------- */

export function generateAutomationBlueprint(s: SubmissionData): string {
  const bots = selectedKeys(BOTTLENECK_LABELS, s.bottlenecks);
  const specialties = KNOWLEDGE_CATEGORIES.map((c) => selectedFromCategory(c, s.knowledge)).flat();
  const botsOtherClean = cleanOther(s.bottlenecks_other);
  const siiClean = cleanOther(s.sii_invoice_handling);
  const bankClean = cleanOther(s.bank_reconciliation);

  const hasPortal = !!s.features?.portal;
  const hasBooking = !!s.features?.booking;
  const hasAiChatbot = !!s.features?.ai_tax_chatbot;

  const renderBot = (b: string, i: number) => {
    const sol = solutionFor(b);
    return `### ${i + 1}. ${BOTTLENECK_LABELS[b]}
- **Solución propuesta:** ${sol.title}
- **Herramientas / stack:** ${sol.tools}
- **Ahorro estimado:** ${sol.savings}
- **Prerrequisitos:** ${sol.prereq}`;
  };

  const coreBots = bots.filter((b) => solutionFor(b).scope === "core");
  const backendBots = bots.filter((b) => solutionFor(b).scope === "backend");

  const coreWebItems: string[] = [];
  if (hasPortal) coreWebItems.push("**Portal de Clientes** — carga y consulta de documentos (S3, AES-256, límites de tipo y tamaño; ver PRD §3.4).");
  if (hasBooking) coreWebItems.push("**Agendamiento de citas** — calendario en línea integrado al sitio con confirmaciones por email.");
  if (hasAiChatbot) coreWebItems.push("**Chatbot FAQ Tributario (RAG)** — asistente conversacional acotado a preguntas frecuentes y normativa pública (ver PRD §3.5).");
  const coreWebBlock =
    (coreWebItems.length ? coreWebItems.map((x) => `- ${x}`).join("\n") + "\n\n" : "") +
    (coreBots.length ? coreBots.map(renderBot).join("\n\n") : (coreWebItems.length ? "" : "_Sin automatizaciones de alcance web en esta iteración._"));

  const backendBlock = backendBots.length
    ? backendBots.map(renderBot).join("\n\n")
    : "_Sin automatizaciones backend / RPA solicitadas en esta iteración._";

  return `# Automation Blueprint
### Diagnóstico Operacional — ${s.firm_name}

> **Objetivo del documento.** Consolidar cuellos de botella operativos identificados y proponer una arquitectura de automatización priorizada por impacto y esfuerzo, **separando claramente** los entregables que forman parte del sitio web/portal (alcance inicial) de los proyectos de RPA e integraciones backend (roadmap posterior).

---

## 1. Diagnóstico

El estudio **${s.firm_name}** presenta **${bots.length}** cuellos de botella operacionales identificados durante el proceso de scoping. El equipo del cliente domina **${specialties.length}** áreas técnicas específicas dentro del marco regulatorio chileno.

### 1.1 Flujos operativos declarados

**Recepción de facturas / boletas del SII:**
${siiClean ? `> ${siiClean.replace(/\n/g, "\n> ")}` : "> _No declarado._"}

**Conciliación bancaria:**
${bankClean ? `> ${bankClean.replace(/\n/g, "\n> ")}` : "> _No declarado._"}

---

## 2. Alcance 1 — Sitio Web & Portal Cliente (Core Web)

> Entregables que **forman parte de la puesta en marcha del sitio corporativo** y del portal público del cliente. Se implementan en la primera fase del proyecto y no dependen de integraciones con terceros críticos.

${coreWebBlock}

---

## 3. Alcance 2 — Transformación Digital / RPA & Integraciones Backend

> Entregables que **se ejecutan como proyectos independientes y posteriores al go-live del sitio corporativo**. Cada uno tiene prerrequisitos técnicos y comerciales que deben resolverse antes del kickoff respectivo.

${backendBlock}
${botsOtherClean ? `\n### Cuellos de botella adicionales declarados\n> ${botsOtherClean.replace(/\n/g, "\n> ")}\n` : ""}

### 3.1 Prerrequisitos Técnicos Consolidados

| Integración | Requisito | Responsable |
|---|---|---|
| **SII (DTE / F29 / Boletas)** | Certificado Digital vigente (\`.pfx\`) del representante legal, con clave, cargado en bóveda segura del proyecto. | Cliente |
| **ERP contable** (Softland, Nubox, Defontana, etc.) | Licencia activa con módulo API habilitado y credenciales de servicio dedicadas. | Cliente |
| **Conciliación bancaria** (Fintoc / Belvo) | Suscripción activa con el proveedor y consentimiento firmado del titular de las cuentas. | Cliente |
| **Previred / Dirección del Trabajo** | Credenciales institucionales vigentes y RUT autorizado para automatización. | Cliente |
| **WhatsApp Business** | Cuenta WhatsApp Business API aprobada por Meta y proveedor BSP (Twilio, Gupshup, 360dialog). | Cliente / Consultor |

> Sin estos prerrequisitos, el sprint correspondiente no puede iniciarse. El consultor apoya en la gestión, pero los contratos y credenciales son titularidad del cliente.

---

## 4. Arquitectura Objetivo

\`\`\`
      ┌────────────┐        ┌─────────────────┐        ┌───────────────┐
      │    SII     │──────▶│  Ingesta API/RPA │──────▶│   Data Lake   │
      └────────────┘        └─────────────────┘        └───────┬───────┘
                                                                │
                                                        ┌───────▼───────┐
                                                        │ Motor de reglas│
                                                        └───────┬───────┘
             ┌───────────────────────────────┬──────────────────┼───────────────────────────┐
             ▼                               ▼                  ▼                           ▼
      ┌───────────────┐              ┌──────────────┐   ┌────────────────┐        ┌────────────────┐
      │Portal cliente │◀───────────▶│  ERP contable │   │ Notificaciones │        │  Módulos IA    │
      └───────────────┘              └──────────────┘   │ WhatsApp/Email │        │ (OCR, Chatbot) │
                                                        └────────────────┘        └────────────────┘
\`\`\`

---

## 5. Roadmap por Fases

> Cada fase de RPA es un **proyecto modular independiente** que se contrata y ejecuta después del go-live del sitio corporativo. El cliente puede priorizar, aplazar o descartar cualquier fase sin afectar el sitio en producción.

| Fase | Momento | Alcance | Requiere |
|---|---|---|---|
| **Fase 0 — Sitio Corporativo & Portal** | Kickoff → go-live | Sitio web, portal cliente, chatbot FAQ, agendamiento. | Contenido y dominio del cliente. |
| **Fase 1 — Integración SII** | +4 a 6 semanas post go-live | RPA descarga DTE, ingesta automatizada y tablero de facturas. | Certificado \`.pfx\` vigente. |
| **Fase 2 — Conciliación Bancaria** | +4 a 6 semanas | Conectores Fintoc/Belvo + motor de matching. | Suscripción Fintoc/Belvo y consentimiento del titular. |
| **Fase 3 — ERP & Remuneraciones** | +6 a 8 semanas | Conector ERP contable y automatización Previred/DT. | API ERP habilitada, credenciales Previred. |
| **Fase 4 — IA Documental** | +4 a 6 semanas | OCR + clasificador de documentos con guardrails de PII. | Volumen histórico mínimo para calibración. |
| **Fase 5 — Adopción & Optimización** | Continuo | QA, hardening, capacitación y mejoras evolutivas. | Retainer mensual activo. |
`;
}

function solutionFor(k: string) {
  const map: Record<
    string,
    { title: string; tools: string; savings: string; scope: "core" | "backend"; prereq: string }
  > = {
    sii_ingestion: {
      title: "RPA + API SII para descarga automatizada de DTE (facturas, boletas, notas).",
      tools: "n8n / Python + API pública SII + almacenamiento estructurado.",
      savings: "8 – 12 hrs / semana",
      scope: "backend",
      prereq: "Certificado Digital (.pfx) vigente del representante legal.",
    },
    excel_entry: {
      title: "OCR + validación automática con carga directa al ERP contable.",
      tools: "AI OCR + reglas de mapeo + conector ERP (Softland / Nubox / Defontana).",
      savings: "10 – 15 hrs / semana",
      scope: "backend",
      prereq: "Licencia ERP con API habilitada y credenciales de servicio.",
    },
    chasing_clients: {
      title: "Portal de clientes con recordatorios multicanal (Email + WhatsApp).",
      tools: "Portal web + Twilio / WhatsApp Cloud API + workflow programado.",
      savings: "6 – 8 hrs / semana",
      scope: "core",
      prereq: "Cuenta WhatsApp Business API aprobada por Meta (para el canal WA).",
    },
    manual_payroll: {
      title: "Motor de cálculo de remuneraciones e integración Previred / DT.",
      tools: "API Previred + workflow automatizado + validación paramétrica.",
      savings: "5 – 10 hrs / mes",
      scope: "backend",
      prereq: "Credenciales institucionales Previred/DT vigentes.",
    },
    repetitive_faqs: {
      title: "Chatbot IA tributario (FAQ) entrenado con normativa chilena pública (SII, DT, CMF).",
      tools: "LLM + RAG sobre base normativa + control de tono corporativo.",
      savings: "5 – 7 hrs / semana",
      scope: "core",
      prereq: "Corpus inicial de preguntas frecuentes del estudio (~50 Q&A).",
    },
    bank_reconciliation: {
      title: "Conciliación bancaria automatizada con matching por regla e IA.",
      tools: "Conectores bancarios (Fintoc / Belvo) + motor de matching.",
      savings: "6 – 10 hrs / semana",
      scope: "backend",
      prereq: "Suscripción Fintoc/Belvo activa + consentimiento del titular de las cuentas.",
    },
    payment_reminders: {
      title: "Cobranza automática con seguimiento por cliente y estado de pago.",
      tools: "CRM ligero + envíos programados + integración pasarela de pagos.",
      savings: "3 – 5 hrs / semana",
      scope: "backend",
      prereq: "Cartera de clientes normalizada y pasarela de pagos productiva.",
    },
    send_payslips: {
      title: "Envío automatizado de liquidaciones firmadas al correo del trabajador.",
      tools: "Generación PDF + firma electrónica + envío transaccional.",
      savings: "2 – 4 hrs / mes",
      scope: "backend",
      prereq: "Fuente de datos de nómina (ERP o planilla estandarizada) + proveedor de firma electrónica.",
    },
  };
  return (
    map[k] || {
      title: "Automatización a definir en discovery técnico.",
      tools: "Por definir.",
      savings: "Por estimar.",
      scope: "backend" as const,
      prereq: "Por definir en discovery.",
    }
  );
}


/* ---------------- COMMERCIAL PROPOSAL ---------------- */

export function generateCommercialProposal(s: SubmissionData): string {
  const p = computePricing(s);
  const rows = p.items.map((i) => `| ${i.label} | ${fmtUF(i.amount)} |`).join("\n");
  const today = new Date().toLocaleDateString("es-CL", { year: "numeric", month: "long", day: "numeric" });

  const specialtiesBlocks = KNOWLEDGE_CATEGORIES.map((cat) => {
    const items = selectedFromCategory(cat, s.knowledge);
    const other = cleanOther(s.knowledge_others?.[cat.key]);
    if (!items.length && !other) return "";
    const lines = items.map((i) => `  - ${i}`).join("\n");
    return `- **${cat.label}**\n${lines}${other ? `\n  - _Otros:_ ${other}` : ""}`;
  })
    .filter(Boolean)
    .join("\n");

  const bots = selectedKeys(BOTTLENECK_LABELS, s.bottlenecks)
    .map((k) => `  - ${BOTTLENECK_LABELS[k]}`)
    .join("\n");
  const botsOtherClean = cleanOther(s.bottlenecks_other);
  const siiClean = cleanOther(s.sii_invoice_handling);
  const bankClean = cleanOther(s.bank_reconciliation);
  const featuresOtherClean = cleanOther(s.features_other);

  const feats = selectedKeys(FEATURE_LABELS, s.features);
  const paymentKeys = feats.filter((k) => PAYMENT_FEATURE_KEYS.includes(k));
  const primaryPayment = paymentKeys[0] ? PAYMENT_FEATURE_LABEL[paymentKeys[0]] : null;
  const fallbackPayments = paymentKeys.slice(1).map((k) => PAYMENT_FEATURE_LABEL[k]);
  const ai = feats.filter((k) => AI_FEATURE_KEYS.includes(k)).map((k) => FEATURE_LABELS[k]);
  const website = feats
    .filter((k) => !PAYMENT_FEATURE_KEYS.includes(k) && !AI_FEATURE_KEYS.includes(k))
    .map((k) => FEATURE_LABELS[k]);

  return `# Propuesta Comercial
### Modernización Tecnológica — ${s.firm_name}

| | |
|---|---|
| **Preparado para** | ${s.contact_name} — ${s.firm_name} |
| **Email de contacto** | ${s.email} |
| **Teléfono** | ${s.phone || "—"} |
| **Fecha de emisión** | ${today} |
| **Referencia** | ${s.id.slice(0, 8).toUpperCase()} |
| **Vigencia** | 30 días desde la fecha de emisión |
| **Preparado por** | Consultoría Senior de Tecnología para Servicios Profesionales |

---

## 1. Resumen Ejecutivo

${synthesizeValueProp(s.value_proposition, s.firm_name)}

> Sobre esa base, presentamos una propuesta integral de transformación digital para **${s.firm_name}**, articulada en dos alcances claramente diferenciados: (i) el **Sitio Web Corporativo y Portal Cliente** —entregable inicial que sale a producción en el plazo comprometido— y (ii) un **roadmap modular de RPA, integraciones backend e IA aplicada**, ejecutable en fases posteriores según prioridad del cliente. El objetivo es elevar el estándar comercial del estudio, reducir carga operativa recurrente y consolidar una base tecnológica escalable a mediano plazo.

## 2. Objetivos de Negocio

1. **Posicionamiento digital** — capturar demanda calificada del público objetivo declarado (${formatAudience(s)}).
2. **Eficiencia operativa** — liberar horas del equipo mediante automatización de tareas repetitivas.
3. **Experiencia de cliente** — profesionalizar el ciclo de servicio con portal, notificaciones y autoatención.
4. **Cumplimiento y seguridad** — alineamiento con Ley 19.628 y normativa vigente sobre datos personales.

## 3. Alcance del Trabajo

### 3.1 Áreas de Especialización Comunicadas en el Sitio

> Contenido y estructura de páginas dentro del sitio corporativo. No se cobran como módulos de software independientes.

${specialtiesBlocks || "- _No se declararon especialidades._"}

### 3.2 Cuellos de Botella Operacionales a Automatizar
${bots || "  - _Sin cuellos de botella declarados._"}
${botsOtherClean ? `  - _Otros:_ ${botsOtherClean}\n` : ""}
${
  siiClean || bankClean
    ? `\n**Flujos operativos actuales relevados con el cliente:**\n${
        siiClean ? `> **Facturas SII:** ${siiClean}\n>\n` : ""
      }${bankClean ? `> **Conciliación bancaria:** ${bankClean}\n` : ""}`
    : ""
}

### 3.3 Funcionalidades del Sitio Web
${website.length ? website.map((f) => `- ${f}`).join("\n") : "- _Sin funcionalidades adicionales._"}

### 3.4 Pasarela de Pagos
${
  primaryPayment
    ? `- **Principal (integración productiva):** ${primaryPayment}\n${fallbackPayments.length ? `- **Fallback / opciones documentadas:** ${fallbackPayments.join(", ")}\n` : ""}\n> Se integra **una sola pasarela productiva** para evitar duplicidad de esfuerzo y costos de mantenimiento. Las opciones fallback quedan documentadas para habilitación futura sin desarrollo adicional en esta fase.`
    : "- _No se incluyen pasarelas de pago._"
}

### 3.5 Módulos de Inteligencia Artificial
${ai.length ? ai.map((m) => `- ${m}`).join("\n") : "- _No se incluyen módulos IA._"}
${featuresOtherClean ? `\n### 3.6 Requerimientos Adicionales\n> ${featuresOtherClean.replace(/\n/g, "\n> ")}\n` : ""}


## 4. Entregables Técnicos

- Sitio web corporativo responsive con CMS ligero y SEO técnico.
- Repositorio Git privado con historial de trabajo, CI/CD y documentación de despliegue.
- Manual de estilo de marca aplicado (tono: ${s.brand_tone || "—"}; paleta: ${s.color_preferences || "—"}).
- Playbooks operativos de cada automatización entregada.
- Handoff técnico con capacitación al equipo del cliente (2 sesiones).

## 5. Roadmap del Proyecto (Sprints)

| Sprint | Semanas | Foco | Entregable clave |
|---|---|---|---|
| S1 | 1 – 2 | Discovery, wireframes, identidad visual | Prototipo navegable aprobado |
| S2 | 3 – 4 | Desarrollo sitio + integraciones base | Sitio en ambiente de staging |
| S3 | 5 – 6 | Automatización SII / conciliación | Pipeline productivo Fase 1 |
| S4 | 7 – 8 | Portal cliente + notificaciones | Portal en staging |
| S5 | 9 – 10 | Módulos IA + pasarelas de pago | Integraciones productivas |
| S6 | 11 – 12 | QA, hardening, capacitación | Go-live y handoff formal |

## 6. Detalle de Inversión

| Concepto | Valor (UF) |
|---|---:|
${rows}
| **Subtotal** | **${fmtUF(p.subtotal)}** |
${p.discount > 0 ? `| Descuento (${p.adj.discountPct}%) | -${fmtUF(p.discount)} |\n` : ""}| **TOTAL PROYECTO** | **${fmtUF(p.total)}** |
| Retainer mensual post go-live (${p.adj.retainerPct}%) | ${fmtUF(p.retainer)} / mes |

> Valores expresados en Unidades de Fomento (UF). La conversión a CLP se realizará al valor UF vigente al día de facturación. No incluye IVA cuando corresponda.

## 7. Condiciones de Pago

${s.payment_terms || "**50%** al inicio del proyecto (kickoff) · **50%** contra entrega final y aprobación del cliente."}

## 8. SLA y Mantenimiento

- **Disponibilidad garantizada** del sitio: 99.5% mensual medido sobre el hosting productivo.
- **Tiempo de respuesta a incidentes críticos** (P1): < 4 horas hábiles.
- **Ventana de mantenimiento programado:** domingos entre 02:00 y 05:00 hrs (Chile).
- **Retainer mensual** cubre monitoreo, parches de seguridad, hasta 4 horas de evolutivos menores y reportes de uso.

## 9. Supuestos y Exclusiones

- El cliente entrega textos definitivos, logos vectoriales y fotografías corporativas durante S1.
- La contratación de dominio y cuentas de correo, si no existen, se factura aparte al costo del proveedor.
- Onboarding comercial con pasarelas de pago (Mercado Pago, Flow, Webpay, Transbank) es responsabilidad del cliente.
- Cambios de alcance mayores se gestionan mediante Change Request formal.

## 10. Notas del Consultor

${s.admin_notes || "_(Sin notas adicionales.)_"}

---

## 11. Aceptación y Firma

La firma del presente documento constituye aceptación formal del alcance, plazos, inversión y condiciones descritas.

|  |  |
|---|---|
| **Por el Cliente** | **Por el Consultor** |
| Nombre: ${s.contact_name} | Nombre: __________________________ |
| Cargo: __________________________ | Cargo: Consultor Senior de Tecnología |
| Firma: __________________________ | Firma: __________________________ |
| Fecha: __________________________ | Fecha: __________________________ |

---

_Documento confidencial. Su contenido no debe reproducirse sin autorización expresa._
`;
}

/* ---------------- HTML EMAIL (kept for compatibility) ---------------- */

export function proposalHtml(s: SubmissionData): string {
  const md = generateCommercialProposal(s);
  const html = md
    .replace(/^# (.*)$/gm, "<h1 style='color:#1e3a5f;font-family:Inter,sans-serif'>$1</h1>")
    .replace(/^## (.*)$/gm, "<h2 style='color:#1e3a5f;font-family:Inter,sans-serif;margin-top:24px'>$1</h2>")
    .replace(/^### (.*)$/gm, "<h3 style='font-family:Inter,sans-serif'>$1</h3>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/^\| (.+) \|$/gm, (m) => {
      const cells = m.slice(2, -2).split(" | ");
      const tds = cells
        .map((c) => `<td style='border:1px solid #ddd;padding:6px 10px'>${c.replace(/^\*\*(.+)\*\*$/, "<strong>$1</strong>")}</td>`)
        .join("");
      return `<tr>${tds}</tr>`;
    })
    .replace(/(<tr>.+<\/tr>\n?)+/g, (m) => `<table style='border-collapse:collapse;margin:12px 0;width:100%;font-family:Inter,sans-serif'>${m}</table>`)
    .replace(/^---$/gm, "<hr style='border:none;border-top:1px solid #ddd;margin:20px 0'>")
    .replace(/\n\n/g, "</p><p style='font-family:Inter,sans-serif;line-height:1.6'>")
    .replace(/^(?!<)(.+)$/gm, "<p style='font-family:Inter,sans-serif;line-height:1.6;margin:6px 0'>$1</p>");

  return `<!doctype html><html><body style="margin:0;background:#f5f7fa;padding:24px">
    <div style="max-width:680px;margin:0 auto;background:#fff;padding:32px;border-radius:12px;box-shadow:0 2px 12px rgba(0,0,0,.06)">
      <p style="font-family:Inter,sans-serif;font-size:15px">Estimado/a ${s.contact_name},</p>
      <p style="font-family:Inter,sans-serif;font-size:15px;line-height:1.6">Adjuntamos la propuesta comercial personalizada tras analizar el diagnóstico enviado por <strong>${s.firm_name}</strong>. Quedamos atentos para coordinar una llamada de cierre.</p>
      <hr style="border:none;border-top:1px solid #eee;margin:24px 0">
      ${html}
      <hr style="border:none;border-top:1px solid #eee;margin:24px 0">
      <p style="font-family:Inter,sans-serif;font-size:14px;color:#555">Saludos cordiales,<br/>Consultoría de Tecnología</p>
    </div>
  </body></html>`;
}
