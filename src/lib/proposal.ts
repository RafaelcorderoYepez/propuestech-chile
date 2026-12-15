// Shared client-safe pricing + markdown generation for proposals.
// Prices are in UF (Unidad de Fomento).

/* ---------------- CATEGORIZED SPECIALTIES (Website Step) ---------------- */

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

export const KNOWLEDGE_LABELS: Record<string, string> = KNOWLEDGE_CATEGORIES.reduce(
  (acc, cat) => {
    Object.entries(cat.options).forEach(([k, v]) => {
      acc[`${cat.key}__${k}`] = v;
    });
    return acc;
  },
  {} as Record<string, string>,
);

/* ---------------- BOTTLENECKS (Automation Step) ---------------- */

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

/* ---------------- FEATURES (Website Add-ons) ---------------- */

export const FEATURE_LABELS: Record<string, string> = {
  booking: "Agendamiento de citas",
  portal: "Portal de clientes (Carga de documentos)",
  fee_calc: "Calculadora de honorarios",
  tax_calc: "Calculadora tributaria",
  newsletter: "Newsletter / Lead capture avanzado",
  flow: "Flow",
  webpay: "Webpay",
  mercadopago: "Mercado Pago",
  transbank: "Transbank",
  ai_tax_chatbot: "Asistente de IA Tributario (Chatbot)",
  ai_ocr: "Clasificador IA de Documentos (OCR)",
};

export const AI_FEATURE_KEYS = ["ai_tax_chatbot", "ai_ocr"];
export const PAYMENT_FEATURE_KEYS = ["flow", "webpay", "mercadopago", "transbank"];
export const PAYMENT_FEATURE_LABEL: Record<string, string> = {
  flow: "Flow",
  webpay: "Webpay",
  mercadopago: "Mercado Pago",
  transbank: "Transbank",
};

/**
 * Componentes incluidos DE BASE en el Sitio Web Corporativo (25 UF).
 * No se cobran nunca como línea aparte.
 */
export const CORE_INCLUDED_COMPONENTS: string[] = [
  "Página de Inicio (Home) — hero, propuesta de valor, prueba social y resumen de servicios",
  "Sobre la Firma — historia, valores, equipo profesional y certificaciones",
  "Estructura de Servicios — páginas dedicadas a especialidades contables y tributarias declaradas",
  "Blog / Recursos — módulo de artículos y noticias tributarias con estrategia SEO",
  "Contacto Corporativo — formulario validado, botón WhatsApp directo, horarios de atención",
  "Integración Google Maps apuntando a la dirección física de la oficina",
  "Widget de Accesibilidad Universal (WCAG 2.1 AA) — fuente ±, escala de grises, alto contraste, contraste negativo, subrayado de enlaces y tipografía de alta legibilidad (OpenDyslexic)",
];

/* ---------------- SUBMISSION TYPES ---------------- */

export type Knowledge = Record<string, boolean>;
export type Bottlenecks = Record<string, boolean>;
export type Features = Record<string, boolean>;

export type SubmissionData = {
  id: string;
  created_at: string;
  // Scope flags
  wants_website?: boolean | null;
  wants_automation?: boolean | null;
  // Contact
  contact_name: string;
  firm_name: string;
  email: string;
  phone: string | null;
  // Business
  office_address?: string | null;
  business_phone?: string | null;
  business_hours?: string | null;
  value_proposition?: string | null;
  audience?: string[] | null;
  audience_other?: string | null;
  target_audience?: string | null;
  // Website & branding
  has_domain?: boolean | null;
  domain_name?: string | null;
  email_accounts?: string | null;
  brand_tone?: string | null;
  color_preferences?: string | null;
  // Specialties
  knowledge: Knowledge;
  knowledge_others?: Record<string, string> | null;
  knowledge_other?: string | null;
  // Automation
  sii_invoice_handling?: string | null;
  bank_reconciliation?: string | null;
  bottlenecks: Bottlenecks;
  bottlenecks_other?: string | null;
  // Features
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
  /** UF por cada ítem "Otros" marcado por el cliente. */
  perOther?: number;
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
  perTaxModule: 0,
  perBottleneck: 10,
  perAiFeature: 17,
  perPaymentGateway: 8,
  perFeature: 12,
  perOther: 10,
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

export function cleanOther(input?: string | null): string | null {
  if (!input) return null;
  const t = input.trim();
  if (t.length < 4) return null;
  if (GENERIC_OTHER_PATTERNS.some((r) => r.test(t))) return null;
  return t;
}

export function synthesizeValueProp(raw?: string | null, firm = "el estudio"): string {
  const t = (raw || "").trim();
  if (!t) {
    return `${firm} se posiciona como un partner estratégico para sus clientes, combinando rigor técnico, cumplimiento normativo chileno y una operación digital ágil. La propuesta de valor definitiva se consolidará en el discovery inicial.`;
  }
  const fragment = t.replace(/\s+/g, " ").replace(/[.;]+$/, "");
  const lower = fragment.toLowerCase();
  return `${firm} articula su propuesta de valor en torno a **${lower}**, capacidades que se traducen en un servicio contable y tributario de estándar profesional, con foco en la confianza del cliente, la trazabilidad de sus obligaciones ante el SII y la continuidad operativa de su negocio.`;
}

/* ---------------- SCOPE HELPERS ---------------- */

export function wantsWebsite(s: SubmissionData): boolean {
  // Default true when flag is missing (legacy submissions).
  return s.wants_website !== false;
}
export function wantsAutomation(s: SubmissionData): boolean {
  return s.wants_automation === true;
}

/* ---------------- PRICING ---------------- */

export function computePricing(s: SubmissionData) {
  const adj = { ...DEFAULT_ADJUSTMENTS, ...(s.adjustments || {}) };
  const items: { key: string; label: string; amount: number }[] = [];

  const web = wantsWebsite(s);
  const auto = wantsAutomation(s);

  if (web) {
    items.push({
      key: "base",
      label: "Sitio Web Corporativo Base — 5 páginas core + Google Maps + Formulario + WhatsApp + Widget de Accesibilidad",
      amount: override(adj, "base", adj.base),
    });

    // Payment gateway consolidated into a single line.
    const selectedPayments = PAYMENT_FEATURE_KEYS.filter((k) => s.features?.[k]);
    if (selectedPayments.length > 0) {
      const primaryKey = selectedPayments[0];
      const primaryLabel = PAYMENT_FEATURE_LABEL[primaryKey];
      const label =
        selectedPayments.length === 1
          ? `Pasarela de Pagos Principal: ${primaryLabel}`
          : `Pasarela de Pagos Principal: ${primaryLabel} (${selectedPayments.length - 1} adicional${selectedPayments.length > 2 ? "es" : ""} como fallback documentado)`;
      items.push({
        key: "f_payment_gateway",
        label,
        amount: override(adj, "f_payment_gateway", adj.perPaymentGateway),
      });
    }

    // Website add-on features (excl. payments, AI, and items already included in base).
    Object.entries(FEATURE_LABELS).forEach(([k, label]) => {
      if (!s.features?.[k]) return;
      if (PAYMENT_FEATURE_KEYS.includes(k)) return;
      const isAI = AI_FEATURE_KEYS.includes(k);
      const base = isAI ? adj.perAiFeature : adj.perFeature;
      const prefix = isAI ? "Módulo IA" : "Feature";
      items.push({
        key: `f_${k}`,
        label: `${prefix}: ${label}`,
        amount: override(adj, `f_${k}`, base),
      });
    });
  }

  if (auto) {
    Object.entries(BOTTLENECK_LABELS).forEach(([k, label]) => {
      if (s.bottlenecks?.[k]) {
        items.push({
          key: `b_${k}`,
          label: `Automatización: ${label}`,
          amount: override(adj, `b_${k}`, adj.perBottleneck),
        });
      }
    });
  }

  /** Cada "Otros" marcado es una línea aparte (en UF), editable por el consultor. */
  const otherLine = (key: string, cat: string, text?: string | null) =>
    items.push({
      key,
      label: `Otros (${cat}): ${text?.trim() || "sin especificar"}`,
      amount: override(adj, key, adj.perOther ?? 10),
    });
  if (web) {
    KNOWLEDGE_CATEGORIES.forEach((c) => {
      const t = s.knowledge_others?.[c.key];
      if (typeof t === "string") otherLine(`o_k_${c.key}`, "especialidad", t);
    });
    if (typeof s.features_other === "string") otherLine("o_features", "funcionalidad", s.features_other);
  }
  if (auto && typeof s.bottlenecks_other === "string") otherLine("b_other", "automatización", s.bottlenecks_other);

  adj.customLineItems.forEach((it, idx) => {
    items.push({ key: `custom_${idx}`, label: it.label, amount: it.amount });
  });

  const subtotal = items.reduce((s, i) => s + i.amount, 0);
  const discount = (subtotal * adj.discountPct) / 100;
  const total = subtotal - discount;
  const retainer = (total * adj.retainerPct) / 100;

  // Phase split when both scopes selected.
  const phase1Keys = new Set<string>();
  const phase2Keys = new Set<string>();
  items.forEach((i) => {
    if (i.key.startsWith("b_")) phase2Keys.add(i.key);
    else phase1Keys.add(i.key);
  });
  const phase1Total = items.filter((i) => phase1Keys.has(i.key)).reduce((s, i) => s + i.amount, 0);
  const phase2Total = items.filter((i) => phase2Keys.has(i.key)).reduce((s, i) => s + i.amount, 0);

  return { items, subtotal, discount, total, retainer, adj, phase1Total, phase2Total, hasWeb: web, hasAuto: auto };
}

function override(adj: Adjustments, key: string, fallback: number) {
  const v = adj.itemOverrides?.[key];
  return typeof v === "number" && !isNaN(v) ? v : fallback;
}

export function fmtUF(n: number) {
  return `${n.toFixed(1)} UF`;
}

/* ---------------- COMPLIANCE & ACCESSIBILITY (shared block) ---------------- */

export function complianceSection(): string {
  return `### Protección de Datos y Privacidad Legal

- **Ley 19.628 / Ley 21.719 (Protección de Datos Personales):** políticas de privacidad publicadas, consentimiento explícito en cada formulario, minimización de datos, retención acotada y estándares de seguridad para el tratamiento de datos personales.
- **Ley 19.799 (Documentos y Firma Electrónica):** compatibilidad con firma electrónica avanzada y validación de identidad cuando el flujo lo requiera.
- **Normativa SII:** alineamiento estricto en la ingesta y manipulación de Documentos Tributarios Electrónicos (DTE), custodia del certificado \`.pfx\` en bóveda cifrada y trazabilidad de operaciones.

### Accesibilidad Universal (Estándar WCAG 2.1 AA)

Widget de accesibilidad nativo — panel flotante persistente que permite al usuario final:

- **Controles dinámicos de tipografía:** aumento y disminución del tamaño de fuente en pasos progresivos.
- **Modos de contraste:** alto contraste, contraste negativo y escala de grises.
- **Legibilidad de enlaces:** subrayado explícito de hipervínculos y foco visible en todos los elementos interactivos.
- **Navegación por teclado:** orden lógico de tabulación, atajos y salto al contenido principal.
- **Tipografía de alta legibilidad (Readable Font):** activación de fuente optimizada para dislexia y baja visión.
- **Persistencia de preferencias:** las opciones seleccionadas se conservan entre sesiones del mismo dispositivo.`;
}

/* ---------------- SPRINT ROADMAP (shared block) ---------------- */

export function sprintRoadmap(web: boolean, auto: boolean): string {
  if (web && auto) {
    return `**Roadmap Enterprise — 6 Sprints (12 semanas):**

| Sprint | Semanas | Alcance |
|---|---|---|
| **S1 — Discovery & Diseño** | 1–2 | Kickoff, brand book, wireframes y arquitectura de contenidos. |
| **S2 — Core Web + Maps + Accesibilidad** | 3–4 | Home, Sobre la Firma, Servicios, Blog, Contacto, Google Maps, WhatsApp, widget WCAG 2.1 AA. |
| **S3 — Pasarela de Pagos + Chatbot + QA Web** | 5–6 | Integración pasarela principal, chatbot FAQ (RAG), Lighthouse ≥ 90 y go-live. |
| **S4 — Discovery SII y Banca** | 7–8 | Certificado \`.pfx\`, licencias ERP, suscripción Fintoc/Belvo, mapeo de flujos DTE. |
| **S5 — Pipelines DTE + Conciliación** | 9–10 | RPA descarga DTE, motor de conciliación bancaria, tableros de control. |
| **S6 — Remuneraciones + Adopción** | 11–12 | Integración Previred/DT, capacitación, hardening y transición a retainer. |`;
  }
  if (web) {
    return `**Roadmap Web — 3 Sprints (4–6 semanas):**

| Sprint | Semanas | Alcance |
|---|---|---|
| **S1 — Discovery & Diseño** | 1–2 | Kickoff, brand book, wireframes y arquitectura de contenidos. |
| **S2 — Core Web + Maps + Accesibilidad** | 3–4 | Páginas core, Google Maps, WhatsApp, formulario validado y widget WCAG 2.1 AA. |
| **S3 — Pasarela de Pagos + Chatbot + QA** | 5–6 | Integración pasarela principal, chatbot FAQ (RAG), Lighthouse ≥ 90 y go-live. |`;
  }
  if (auto) {
    return `**Roadmap Automatización — 3 Sprints:**

| Sprint | Enfoque | Alcance |
|---|---|---|
| **S1 — Discovery SII & Banca** | Prerrequisitos | Certificado \`.pfx\`, licencias ERP, suscripción Fintoc/Belvo, mapeo de flujos. |
| **S2 — Ingesta DTE & Conciliación** | Núcleo RPA | Descarga automatizada de DTE, motor de matching bancario, tableros. |
| **S3 — Remuneraciones & Adopción** | Cierre | Integración Previred/DT, QA end-to-end, capacitación y retainer. |`;
  }
  return "_Sin alcance definido._";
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
  const web = wantsWebsite(s);
  const auto = wantsAutomation(s);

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
  const paymentKeys = featureKeys.filter((k) => PAYMENT_FEATURE_KEYS.includes(k));
  const primaryPayment = paymentKeys[0] ? PAYMENT_FEATURE_LABEL[paymentKeys[0]] : null;
  const fallbackPayments = paymentKeys.slice(1).map((k) => PAYMENT_FEATURE_LABEL[k]);
  const aiModules = featureKeys.filter((k) => AI_FEATURE_KEYS.includes(k)).map((k) => FEATURE_LABELS[k]);

  const hasPortal = !!s.features?.portal;
  const hasAiChatbot = !!s.features?.ai_tax_chatbot;
  const hasOcr = !!s.features?.ai_ocr;
  const hasRag = hasAiChatbot || hasOcr;
  const featuresOtherClean = cleanOther(s.features_other);

  const webScopeSection = web ? `
## 3. Alcance del Sitio Web

### 3.1 Alcance del Sitio Web Base (Incluido en 25 UF)

Los siguientes componentes forman parte de la puesta en marcha y **no se cobran como líneas separadas**:

${CORE_INCLUDED_COMPONENTS.map((c) => `- ${c}`).join("\n")}

### 3.2 Áreas de Especialización Comunicadas

> Estructura de contenido y páginas dentro del sitio corporativo. **Costo: 0 UF** (absorbido por §3.1).

${specialtiesBlocks || "- _No se declararon áreas de especialización._"}

### 3.3 Funcionalidades Web Avanzadas (Add-ons)

${
  websiteFeatures.length
    ? websiteFeatures.map((k) => `- ${FEATURE_LABELS[k]}`).join("\n")
    : "- _Sin add-ons adicionales solicitados._"
}
${featuresOtherClean ? `\n**Requerimientos adicionales declarados por el cliente:**\n> ${featuresOtherClean.replace(/\n/g, "\n> ")}\n` : ""}
${hasPortal ? `
#### 3.3.a Portal de Clientes — Especificación Técnica

- **Almacenamiento:** Amazon S3 (bucket privado, versionado activo) con URLs firmadas de expiración corta.
- **Cifrado:** AES-256 en reposo (SSE-S3 / SSE-KMS) y TLS 1.2+ en tránsito.
- **Tamaño máximo por archivo:** 20 MB.
- **Tipos permitidos:** \`.pdf\`, \`.xml\`, \`.xlsx\`, \`.xls\`, \`.csv\`.
- **Auditoría:** log inmutable de subidas, descargas y eliminaciones.
` : ""}${hasRag ? `
#### 3.3.b Módulos de IA — Arquitectura RAG

Los módulos${hasAiChatbot ? " **Asistente IA Tributario**" : ""}${hasAiChatbot && hasOcr ? " y" : ""}${hasOcr ? " **Clasificador OCR**" : ""} se construyen sobre RAG:

- Base de conocimiento vectorizada con circulares SII / DT / CMF.
- Embeddings multilingües (dimensión ≥ 1024) sobre índice vectorial gestionado.
- Citación obligatoria de fuente normativa (top-k = 5).
- Guardrails de PII (RUT, cuentas, direcciones) antes de persistir logs.
- Retención de conversaciones ≤ 30 días conforme a Ley 19.628.
- Fallback humano bajo umbral de confianza.
` : ""}

### 3.4 Pasarela de Pagos Principal

${
  primaryPayment
    ? `- **Principal (integración productiva única):** ${primaryPayment}\n${fallbackPayments.length ? `- **Fallback / documentadas:** ${fallbackPayments.join(", ")} — se dejan preparadas como opciones habilitables a futuro sin desarrollo adicional.\n` : ""}\n> Se implementa **una sola integración productiva** para evitar duplicidad de esfuerzo. El onboarding comercial con el proveedor es responsabilidad del cliente.`
    : "_No se solicitó integración de pagos._"
}
${aiModules.length ? `\n### 3.5 Módulos de Inteligencia Artificial\n${aiModules.map((m) => `- ${m}`).join("\n")}\n\nVer §3.3.b para arquitectura RAG.` : ""}
` : "";

  const botsList = selectedKeys(BOTTLENECK_LABELS, s.bottlenecks);
  const botsOtherClean = cleanOther(s.bottlenecks_other);
  const siiClean = cleanOther(s.sii_invoice_handling);
  const bankClean = cleanOther(s.bank_reconciliation);

  const automationSection = auto ? `
## 4. Alcance de Operaciones & Automatización

### 4.1 Flujos operativos declarados

**Recepción de facturas / boletas del SII:**
${siiClean ? `> ${siiClean.replace(/\n/g, "\n> ")}` : "> _No declarado._"}

**Conciliación bancaria:**
${bankClean ? `> ${bankClean.replace(/\n/g, "\n> ")}` : "> _No declarado._"}

### 4.2 Cuellos de botella priorizados

${botsList.length ? botsList.map((k) => `- ${BOTTLENECK_LABELS[k]}`).join("\n") : "- _Sin cuellos de botella declarados._"}
${botsOtherClean ? `\n**Otros procesos declarados:** ${botsOtherClean}\n` : ""}

### 4.3 Blueprint & Roadmap

Ver documento **Automation Blueprint** por fase y prerrequisitos técnicos (certificado \`.pfx\` SII, licencias ERP, Fintoc/Belvo, Previred).

### 4.4 Prerrequisitos consolidados

| Integración | Requisito | Responsable |
|---|---|---|
| SII (DTE / F29) | Certificado Digital \`.pfx\` vigente del representante legal | Cliente |
| ERP contable (Softland/Nubox/Defontana) | Licencia con módulo API habilitado | Cliente |
| Conciliación bancaria (Fintoc / Belvo) | Suscripción activa + consentimiento del titular | Cliente |
| Previred / DT | Credenciales institucionales vigentes | Cliente |
` : "";

  return `# Product Requirements Document (PRD)
### ${web ? "Sitio Web Corporativo" : "Programa de Automatización"} — ${s.firm_name}

> **Documento técnico interno.** Este PRD define el alcance funcional, no funcional y regulatorio del proyecto. Está dirigido al equipo de ingeniería, diseño y aseguramiento de calidad.

| Campo | Valor |
|---|---|
| **Cliente** | ${s.firm_name} |
| **Responsable de negocio** | ${s.contact_name} |
| **Email** | ${s.email} |
| **Teléfono** | ${s.phone || "—"} |
| **Referencia** | ${s.id.slice(0, 8).toUpperCase()} |
| **Fecha de emisión** | ${new Date().toLocaleDateString("es-CL")} |
| **Versión** | 1.0 |
| **Alcance solicitado** | ${web ? "Sitio Web" : ""}${web && auto ? " + " : ""}${auto ? "Automatización Operativa" : ""}${!web && !auto ? "—" : ""} |

---

## 1. Contexto de Negocio

**${s.firm_name}** es un estudio de servicios contables y tributarios con operación en Chile.

### 1.1 Propuesta de Valor (Enunciado Ejecutivo)

${synthesizeValueProp(s.value_proposition, s.firm_name)}

### 1.2 Perfil Corporativo

| Atributo | Detalle |
|---|---|
| Firma | ${s.firm_name} |
| Dirección de oficina | ${s.office_address || "—"} |
| Teléfono empresa | ${s.business_phone || "—"} |
| Horario de atención | ${s.business_hours || "—"} |
| Público objetivo | ${formatAudience(s)} |
${web ? `| Tono de marca | ${s.brand_tone || "—"} |\n| Paleta / colores | ${s.color_preferences || "—"} |\n| Dominio | ${s.has_domain === true ? `Sí — ${s.domain_name || "sin especificar"}` : s.has_domain === false ? "No" : "—"} |\n| Correos corporativos | ${s.email_accounts || "—"} |\n` : ""}

---

## 2. Objetivos de Negocio

1. **Posicionamiento profesional** ante el público objetivo declarado.
2. **Eficiencia operativa** — reducción de carga recurrente y errores manuales.
3. **Experiencia de cliente** — canales digitales claros y trazables.
4. **Cumplimiento** — alineamiento con Ley 19.628 y normativa vigente.

---
${webScopeSection}${automationSection}

---

## 5. Requerimientos No Funcionales

- **Performance:** Lighthouse ≥ 90 en Performance, SEO y Best Practices.
- **Accesibilidad:** WCAG 2.1 AA (widget nativo — ver §6).
- **Disponibilidad:** SLA objetivo 99.5% mensual.
- **Seguridad:** validación cliente/servidor, headers CSP/HSTS, rate limiting.
- **SEO:** metadatos únicos por ruta, Open Graph, sitemap.xml, schema.org LocalBusiness.

## 6. Cumplimiento Regulatorio y Accesibilidad

${complianceSection()}

## 7. Plan de Trabajo (Sprint Roadmap)

${sprintRoadmap(web, auto)}

## 8. Criterios de Aceptación

- Todas las páginas core publicadas y navegables desde dominio productivo.
- Formulario de contacto entrega notificaciones a los correos corporativos definidos.
- Widget de accesibilidad operativo y verificado (WCAG 2.1 AA).
- Analítica registra eventos de conversión (envío formulario, click WhatsApp).
${auto ? "- Pipelines de automatización pasan pruebas end-to-end en ambiente productivo.\n" : ""}- Aprobación formal del cliente sobre entregables por fase.
`;
}

/* ---------------- AUTOMATION BLUEPRINT ---------------- */

export function generateAutomationBlueprint(s: SubmissionData): string {
  const auto = wantsAutomation(s);
  if (!auto) {
    return `# Automation Blueprint
### ${s.firm_name}

> El cliente **no solicitó** el alcance de Automatización Operativa en esta etapa. Este documento queda como plantilla para una futura fase.
`;
  }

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
  if (hasPortal) coreWebItems.push("**Portal de Clientes** — carga y consulta de documentos (S3, AES-256).");
  if (hasBooking) coreWebItems.push("**Agendamiento de citas** — calendario en línea integrado al sitio.");
  if (hasAiChatbot) coreWebItems.push("**Chatbot FAQ Tributario (RAG)** — asistente acotado a normativa pública.");
  const coreWebBlock =
    (coreWebItems.length ? coreWebItems.map((x) => `- ${x}`).join("\n") + "\n\n" : "") +
    (coreBots.length ? coreBots.map(renderBot).join("\n\n") : (coreWebItems.length ? "" : "_Sin automatizaciones de alcance web en esta iteración._"));

  const backendBlock = backendBots.length
    ? backendBots.map(renderBot).join("\n\n")
    : "_Sin automatizaciones backend / RPA solicitadas en esta iteración._";

  return `# Automation Blueprint
### Diagnóstico Operacional — ${s.firm_name}

> Consolida cuellos de botella y propone una arquitectura de automatización priorizada, **separando** entregables del sitio web/portal (si aplican) de los proyectos RPA e integraciones backend (roadmap modular posterior).

---

## 1. Diagnóstico

El estudio **${s.firm_name}** presenta **${bots.length}** cuellos de botella identificados. El equipo domina **${specialties.length}** áreas técnicas dentro del marco regulatorio chileno.

### 1.1 Flujos operativos declarados

**Recepción de facturas / boletas del SII:**
${siiClean ? `> ${siiClean.replace(/\n/g, "\n> ")}` : "> _No declarado._"}

**Conciliación bancaria:**
${bankClean ? `> ${bankClean.replace(/\n/g, "\n> ")}` : "> _No declarado._"}

---

## 2. Alcance 1 — Sitio Web & Portal Cliente (Core Web)

${coreWebBlock}

---

## 3. Alcance 2 — RPA & Integraciones Backend

${backendBlock}
${botsOtherClean ? `\n### Otros procesos declarados\n> ${botsOtherClean}\n` : ""}

### 3.1 Prerrequisitos Técnicos Consolidados

| Integración | Requisito | Responsable |
|---|---|---|
| **SII (DTE / F29)** | Certificado Digital \`.pfx\` vigente en bóveda segura | Cliente |
| **ERP contable** | Licencia con módulo API habilitado | Cliente |
| **Conciliación (Fintoc / Belvo)** | Suscripción + consentimiento del titular | Cliente |
| **Previred / DT** | Credenciales institucionales vigentes | Cliente |
| **WhatsApp Business** | Cuenta WhatsApp Business API aprobada por Meta + BSP | Cliente / Consultor |

> Sin estos prerrequisitos, el sprint correspondiente no puede iniciarse.

---

## 4. Roadmap por Fases

| Fase | Momento | Alcance | Requiere |
|---|---|---|---|
| **Fase 0 — Sitio Corporativo & Portal** | Kickoff → go-live | Sitio web, portal, chatbot FAQ, agendamiento | Contenido y dominio del cliente |
| **Fase 1 — Integración SII** | +4 a 6 sem post go-live | RPA descarga DTE + tablero de facturas | Certificado \`.pfx\` |
| **Fase 2 — Conciliación Bancaria** | +4 a 6 sem | Conectores Fintoc/Belvo + matching | Suscripción + consentimiento |
| **Fase 3 — ERP & Remuneraciones** | +6 a 8 sem | Conector ERP + Previred/DT | API ERP + credenciales |
| **Fase 4 — IA Documental** | +4 a 6 sem | OCR + clasificador con guardrails PII | Volumen histórico mínimo |
| **Fase 5 — Adopción & Optimización** | Continuo | QA, hardening, capacitación | Retainer mensual |
`;
}

function solutionFor(k: string) {
  const map: Record<
    string,
    { title: string; tools: string; savings: string; scope: "core" | "backend"; prereq: string }
  > = {
    sii_ingestion: {
      title: "RPA + API SII para descarga automatizada de DTE.",
      tools: "n8n / Python + API SII + almacenamiento estructurado.",
      savings: "8 – 12 hrs / semana",
      scope: "backend",
      prereq: "Certificado Digital (.pfx) vigente.",
    },
    excel_entry: {
      title: "OCR + validación con carga directa al ERP contable.",
      tools: "AI OCR + reglas de mapeo + conector ERP.",
      savings: "10 – 15 hrs / semana",
      scope: "backend",
      prereq: "Licencia ERP con API habilitada.",
    },
    chasing_clients: {
      title: "Portal de clientes con recordatorios multicanal.",
      tools: "Portal web + WhatsApp Cloud API + workflow programado.",
      savings: "6 – 8 hrs / semana",
      scope: "core",
      prereq: "Cuenta WhatsApp Business API aprobada por Meta.",
    },
    manual_payroll: {
      title: "Motor de cálculo e integración Previred / DT.",
      tools: "API Previred + workflow automatizado.",
      savings: "5 – 10 hrs / mes",
      scope: "backend",
      prereq: "Credenciales institucionales vigentes.",
    },
    repetitive_faqs: {
      title: "Chatbot IA tributario (FAQ) sobre normativa chilena pública.",
      tools: "LLM + RAG sobre base normativa.",
      savings: "5 – 7 hrs / semana",
      scope: "core",
      prereq: "Corpus inicial de ~50 Q&A del estudio.",
    },
    bank_reconciliation: {
      title: "Conciliación bancaria con matching por regla e IA.",
      tools: "Fintoc / Belvo + motor de matching.",
      savings: "6 – 10 hrs / semana",
      scope: "backend",
      prereq: "Suscripción Fintoc/Belvo + consentimiento del titular.",
    },
    payment_reminders: {
      title: "Cobranza automática con seguimiento por cliente.",
      tools: "CRM ligero + envíos programados.",
      savings: "3 – 5 hrs / semana",
      scope: "backend",
      prereq: "Cartera normalizada + pasarela productiva.",
    },
    send_payslips: {
      title: "Envío automatizado de liquidaciones firmadas.",
      tools: "Generación PDF + firma electrónica + envío transaccional.",
      savings: "2 – 4 hrs / mes",
      scope: "backend",
      prereq: "Fuente de nómina + proveedor de firma electrónica.",
    },
  };
  return (
    map[k] || {
      title: "Automatización a definir en discovery técnico.",
      tools: "Por definir.",
      savings: "Por estimar.",
      scope: "backend" as const,
      prereq: "Por definir.",
    }
  );
}

/* ---------------- COMMERCIAL PROPOSAL ---------------- */

export function generateCommercialProposal(s: SubmissionData): string {
  const p = computePricing(s);
  const web = wantsWebsite(s);
  const auto = wantsAutomation(s);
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

  const webScope = web ? `
## 3. Alcance Web

### 3.1 Sitio Web Corporativo Base (Incluido en 25 UF)

${CORE_INCLUDED_COMPONENTS.map((c) => `- ${c}`).join("\n")}

### 3.2 Áreas de Especialización Comunicadas

> Estructura de contenido del sitio corporativo (**0 UF** — absorbido por §3.1).

${specialtiesBlocks || "- _No se declararon especialidades._"}

### 3.3 Funcionalidades Web Avanzadas (Add-ons)

${website.length ? website.map((f) => `- ${f}`).join("\n") : "- _Sin add-ons solicitados._"}
${featuresOtherClean ? `\n**Requerimientos adicionales:**\n> ${featuresOtherClean.replace(/\n/g, "\n> ")}\n` : ""}

### 3.4 Pasarela de Pagos Principal

${
  primaryPayment
    ? `- **Principal (integración productiva única):** ${primaryPayment}\n${fallbackPayments.length ? `- **Fallback / opciones documentadas:** ${fallbackPayments.join(", ")}\n` : ""}\n> Se integra **una sola pasarela productiva** para evitar duplicidad de costos y mantenimiento.`
    : "- _No se incluyen pasarelas de pago._"
}

${ai.length ? `### 3.5 Módulos de Inteligencia Artificial\n${ai.map((m) => `- ${m}`).join("\n")}\n` : ""}
` : "";

  const automationScope = auto ? `
## 4. Alcance de Operaciones & Automatización

### 4.1 Cuellos de Botella a Automatizar
${bots || "  - _Sin cuellos de botella declarados._"}
${botsOtherClean ? `  - _Otros:_ ${botsOtherClean}\n` : ""}
${
  siiClean || bankClean
    ? `\n**Flujos operativos actuales:**\n${
        siiClean ? `> **Facturas SII:** ${siiClean}\n>\n` : ""
      }${bankClean ? `> **Conciliación bancaria:** ${bankClean}\n` : ""}`
    : ""
}

### 4.2 Blueprint & Roadmap

Ver documento **Automation Blueprint** — cada fase es un proyecto modular independiente ejecutable posterior al go-live del sitio (si aplica). Prerrequisitos técnicos (certificado \`.pfx\` SII, licencias ERP, Fintoc/Belvo, Previred) son responsabilidad del cliente.
` : "";

  // Pricing table
  const rows = p.items.map((i) => `| ${i.label} | ${fmtUF(i.amount)} |`).join("\n") || "| _Sin líneas de cobro._ | — |";

  const investmentSection = web && auto
    ? `## 5. Inversión & Detalle Financiero

### 5.1 Detalle por línea

| Concepto | Valor (UF) |
|---|---:|
${rows}
| **Subtotal** | **${fmtUF(p.subtotal)}** |
${p.discount > 0 ? `| Descuento (${p.adj.discountPct}%) | -${fmtUF(p.discount)} |\n` : ""}| **TOTAL PROYECTO** | **${fmtUF(p.total)}** |
| Retainer mensual post go-live (${p.adj.retainerPct}%) | ${fmtUF(p.retainer)} / mes |

### 5.2 Distribución por Fase

| Fase | Alcance | Monto (UF) |
|---|---|---:|
| **Fase 1 — Sitio Web & Portal Cliente** | Base + add-ons + pasarela + IA | ${fmtUF(p.phase1Total)} |
| **Fase 2 — Automatización Operativa (Roadmap)** | RPA + integraciones backend | ${fmtUF(p.phase2Total)} |
`
    : `## 5. Inversión

| Concepto | Valor (UF) |
|---|---:|
${rows}
| **Subtotal** | **${fmtUF(p.subtotal)}** |
${p.discount > 0 ? `| Descuento (${p.adj.discountPct}%) | -${fmtUF(p.discount)} |\n` : ""}| **TOTAL PROYECTO** | **${fmtUF(p.total)}** |
| Retainer mensual post go-live (${p.adj.retainerPct}%) | ${fmtUF(p.retainer)} / mes |
`;

  return `# Propuesta Comercial
### ${web && auto ? "Sitio Web + Automatización Operativa" : web ? "Sitio Web Corporativo" : "Programa de Automatización"} — ${s.firm_name}

| | |
|---|---|
| **Preparado para** | ${s.contact_name} — ${s.firm_name} |
| **Email de contacto** | ${s.email} |
| **Teléfono** | ${s.phone || "—"} |
| **Fecha de emisión** | ${today} |
| **Referencia** | ${s.id.slice(0, 8).toUpperCase()} |
| **Vigencia** | 30 días desde la fecha de emisión |
| **Alcance solicitado** | ${web ? "Sitio Web" : ""}${web && auto ? " + " : ""}${auto ? "Automatización Operativa" : ""}${!web && !auto ? "Sin alcance definido" : ""} |

---

## 1. Resumen Ejecutivo

${synthesizeValueProp(s.value_proposition, s.firm_name)}

> Sobre esa base presentamos una propuesta ${web && auto ? "integral articulada en **dos alcances claramente diferenciados**: (i) el **Sitio Web Corporativo y Portal Cliente** —entregable inicial que sale a producción en el plazo comprometido— y (ii) un **roadmap modular de RPA e integraciones backend**, ejecutable en fases posteriores" : web ? "focalizada en el **Sitio Web Corporativo**, elevando el estándar comercial y digital del estudio" : "focalizada en un **programa de automatización operativa** que libere horas del equipo y reduzca errores manuales"} para **${s.firm_name}**.

## 2. Objetivos de Negocio

1. **Posicionamiento digital** — capturar demanda calificada del público objetivo declarado (${formatAudience(s)}).
2. **Eficiencia operativa** — liberar horas mediante automatización de tareas repetitivas.
3. **Experiencia de cliente** — profesionalizar el ciclo de servicio con portal, notificaciones y autoatención.
4. **Cumplimiento y seguridad** — alineamiento con Ley 19.628 y normativa vigente.
${webScope}${automationScope}
${investmentSection}
> Valores en UF; conversión a CLP según UF vigente al día de facturación. No incluye IVA cuando corresponda.

## 6. Cumplimiento Regulatorio y Accesibilidad

${complianceSection()}

## 7. Plan de Trabajo (Sprint Roadmap)

${sprintRoadmap(web, auto)}

## 8. Condiciones de Pago

${s.payment_terms || "**50%** al inicio del proyecto (kickoff) · **50%** contra entrega final y aprobación del cliente."}

## 9. SLA y Mantenimiento

- **Disponibilidad garantizada** del sitio: 99.5% mensual.
- **Respuesta a incidentes críticos** (P1): < 4 horas hábiles.
- **Ventana de mantenimiento:** domingos 02:00 – 05:00 (Chile).
- **Retainer** cubre monitoreo, parches de seguridad, hasta 4 hrs de evolutivos menores y reportes de uso.

## 10. Supuestos y Exclusiones

- El cliente entrega textos definitivos, logos vectoriales y fotografías corporativas durante el discovery.
- La contratación de dominio y cuentas de correo, si no existen, se factura aparte al costo del proveedor.
- Onboarding comercial con pasarela de pagos es responsabilidad del cliente.
- Cambios de alcance mayores se gestionan mediante Change Request formal.
${auto ? "- Prerrequisitos técnicos (certificado .pfx SII, licencias ERP, Fintoc/Belvo, Previred) son titularidad del cliente.\n" : ""}
## 11. Notas del Consultor

${s.admin_notes || "_(Sin notas adicionales.)_"}

---

## 12. Aceptación y Firma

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
