// Shared client-safe pricing + markdown generation for proposals.
// Prices are in UF (Unidad de Fomento).

export type Knowledge = {
  tax?: boolean; // F29/F22/DJ
  bookkeeping?: boolean; // IFRS
  payroll?: boolean; // Previred/DT
  auditing?: boolean;
  sectors?: boolean; // Special sectors
};

export type Bottlenecks = {
  sii_ingestion?: boolean;
  excel_entry?: boolean;
  chasing_clients?: boolean;
  manual_payroll?: boolean;
  repetitive_faqs?: boolean;
};

export type Features = {
  booking?: boolean;
  portal?: boolean;
  ai_tax_chatbot?: boolean;
  ai_ocr?: boolean;
  webpay?: boolean;
  widget_sii?: boolean;
  firma_electronica?: boolean;
};

export type SubmissionData = {
  id: string;
  created_at: string;
  contact_name: string;
  firm_name: string;
  email: string;
  phone: string | null;
  target_audience: string | null;
  office_address?: string | null;
  business_phone?: string | null;
  business_hours?: string | null;
  audience?: string[] | null;
  audience_other?: string | null;
  has_domain?: boolean | null;
  domain_name?: string | null;
  email_accounts?: string | null;
  knowledge: Knowledge;
  knowledge_other?: string | null;
  bottlenecks: Bottlenecks;
  bottlenecks_other?: string | null;
  features: Features;
  features_other?: string | null;
  adjustments: Adjustments;
  admin_notes: string | null;
  payment_terms: string | null;
  status: string;
};


export type Adjustments = {
  base?: number; // default 25
  perTaxModule?: number; // default 5
  perBottleneck?: number; // default 10
  perAiFeature?: number; // default 17 (15-20 avg)
  discountPct?: number; // 0-100
  retainerPct?: number; // default 10
  customLineItems?: { label: string; amount: number }[];
  // per-item overrides (UF)
  itemOverrides?: Record<string, number>;
};

export const DEFAULT_ADJUSTMENTS: Required<Omit<Adjustments, "customLineItems" | "itemOverrides">> & {
  customLineItems: { label: string; amount: number }[];
  itemOverrides: Record<string, number>;
} = {
  base: 25,
  perTaxModule: 5,
  perBottleneck: 10,
  perAiFeature: 17,
  discountPct: 0,
  retainerPct: 10,
  customLineItems: [],
  itemOverrides: {},
};

export const KNOWLEDGE_LABELS: Record<keyof Knowledge, string> = {
  tax: "Cumplimiento Tributario (F29 / F22 / DJ)",
  bookkeeping: "Contabilidad / IFRS",
  payroll: "Remuneraciones (Previred / DT)",
  auditing: "Auditoría",
  sectors: "Sectores Especiales",
};

export const BOTTLENECK_LABELS: Record<keyof Bottlenecks, string> = {
  sii_ingestion: "Ingesta manual de facturas del SII",
  excel_entry: "Digitación de datos en Excel",
  chasing_clients: "Perseguir documentos a clientes",
  manual_payroll: "Cálculo manual de remuneraciones",
  repetitive_faqs: "Consultas repetitivas de clientes",
};

export const FEATURE_LABELS: Record<keyof Features, string> = {
  booking: "Sistema de Reservas / Agenda",
  portal: "Portal de Clientes",
  ai_tax_chatbot: "Asistente Tributario IA (Chatbot)",
  ai_ocr: "Clasificador Documental IA (OCR)",
  webpay: "Integración WEBPay",
  widget_sii: "Widget SII",
  firma_electronica: "Firma Electrónica Simple",
};

export const AI_FEATURE_KEYS: (keyof Features)[] = ["ai_tax_chatbot", "ai_ocr"];
export const INTEGRATION_KEYS: (keyof Features)[] = ["webpay", "widget_sii", "firma_electronica"];

export function computePricing(s: SubmissionData) {
  const adj = { ...DEFAULT_ADJUSTMENTS, ...(s.adjustments || {}) };
  const items: { key: string; label: string; amount: number }[] = [];

  items.push({
    key: "base",
    label: "Sitio Web Base Profesional",
    amount: override(adj, "base", adj.base),
  });

  const taxKeys = Object.keys(KNOWLEDGE_LABELS) as (keyof Knowledge)[];
  taxKeys.forEach((k) => {
    if (s.knowledge?.[k]) {
      items.push({
        key: `k_${k}`,
        label: `Módulo Especializado: ${KNOWLEDGE_LABELS[k]}`,
        amount: override(adj, `k_${k}`, adj.perTaxModule),
      });
    }
  });

  (Object.keys(BOTTLENECK_LABELS) as (keyof Bottlenecks)[]).forEach((k) => {
    if (s.bottlenecks?.[k]) {
      items.push({
        key: `b_${k}`,
        label: `Automatización: ${BOTTLENECK_LABELS[k]}`,
        amount: override(adj, `b_${k}`, adj.perBottleneck),
      });
    }
  });

  (Object.keys(FEATURE_LABELS) as (keyof Features)[]).forEach((k) => {
    if (s.features?.[k]) {
      const isAI = AI_FEATURE_KEYS.includes(k);
      const isIntegration = INTEGRATION_KEYS.includes(k);
      const base = isAI ? adj.perAiFeature : isIntegration ? 8 : 12;
      items.push({
        key: `f_${k}`,
        label: `Feature: ${FEATURE_LABELS[k]}`,
        amount: override(adj, `f_${k}`, base),
      });
    }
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

export function generatePRD(s: SubmissionData): string {
  const selectedFeatures = (Object.keys(FEATURE_LABELS) as (keyof Features)[])
    .filter((k) => s.features?.[k])
    .map((k) => `- ${FEATURE_LABELS[k]}`)
    .join("\n") || "- (Ninguna feature seleccionada)";

  return `# 1. Website PRD — ${s.firm_name}

## Cliente
- **Contacto:** ${s.contact_name}
- **Firma:** ${s.firm_name}
- **Email:** ${s.email}
- **Teléfono contacto:** ${s.phone || "—"}

## Perfil de Marca y Negocio
- **Dirección de oficina:** ${s.office_address || "—"}
- **Teléfono empresa:** ${s.business_phone || "—"}
- **Horario de atención:** ${s.business_hours || "—"}
- **Público objetivo:** ${formatAudience(s)}

## Objetivo del Sitio
Construir un sitio web profesional y de alta conversión para **${s.firm_name}**, orientado a captar y atender al público objetivo declarado, comunicando la especialización tributaria/contable del estudio y facilitando el contacto y auto-servicio de clientes.

## Alcance Funcional
### Páginas Core
- Home con propuesta de valor
- Servicios (detalle por especialidad)
- Sobre el estudio / Equipo
- Blog / Recursos tributarios
- Contacto con formulario

### Módulos Solicitados
${selectedFeatures}
${s.features_other ? `\n### Requerimientos Adicionales (Otros)\n${s.features_other}\n` : ""}
## Infraestructura Técnica
- **Dominio registrado:** ${s.has_domain === true ? "Sí" : s.has_domain === false ? "No — a gestionar" : "—"}
- **Nombre de dominio:** ${s.domain_name || "—"}
- **Cuentas de correo corporativo (actuales / requeridas):** ${s.email_accounts || "—"}
- Stack: React + Vite + Tailwind
- Hosting SSR con SEO optimizado
- Cumplimiento Ley 19.628 (protección de datos)
- Analítica (GA4 + eventos de conversión)
- Formularios con validación
- Multilenguaje: Español (Chile)

## Métricas de Éxito
- 3+ leads calificados por semana en los primeros 90 días
- Tiempo de carga < 2s en 4G
- Puntuación Lighthouse > 90 en Performance/SEO
`;
}

function formatAudience(s: SubmissionData): string {
  const list = (s.audience || []).filter((a) => a && a !== "Otros");
  const parts: string[] = [];
  if (list.length) parts.push(list.join(", "));
  if (s.audience_other) parts.push(`Otros: ${s.audience_other}`);
  if (s.target_audience) parts.push(s.target_audience);
  return parts.join(" · ") || "—";
}


export function generateAutomationBlueprint(s: SubmissionData): string {
  const bots = (Object.keys(BOTTLENECK_LABELS) as (keyof Bottlenecks)[])
    .filter((k) => s.bottlenecks?.[k]);
  const knowledge = (Object.keys(KNOWLEDGE_LABELS) as (keyof Knowledge)[])
    .filter((k) => s.knowledge?.[k]);

  const blocks = bots.map((b, i) => {
    const solution = solutionFor(b);
    return `### ${i + 1}. ${BOTTLENECK_LABELS[b]}
**Solución propuesta:** ${solution.title}
**Herramientas:** ${solution.tools}
**Ahorro estimado:** ${solution.savings}
`;
  }).join("\n");

  return `# 2. Automation Blueprint — ${s.firm_name}

## Diagnóstico
El estudio **${s.firm_name}** presenta ${bots.length} cuellos de botella operacionales identificados. Su equipo domina ${knowledge.length} especialidades técnicas (${knowledge.map(k => KNOWLEDGE_LABELS[k]).join(", ") || "por definir"}).
${s.knowledge_other ? `\n**Especialidades adicionales (Otros):** ${s.knowledge_other}\n` : ""}
## Automatizaciones Recomendadas
${blocks || "_No se identificaron cuellos de botella para automatizar._"}
${s.bottlenecks_other ? `\n### Otros cuellos de botella declarados\n${s.bottlenecks_other}\n` : ""}

## Arquitectura Objetivo
\`\`\`
[SII] → [Ingesta API/RPA] → [Data Lake]
                                ↓
                        [Motor de reglas]
                                ↓
     [Portal cliente]  ←  [ERP contable]  →  [Notificaciones WhatsApp/Email]
\`\`\`

## Fases de Implementación
1. **Fase 1 (Semanas 1-3):** Conexión SII + ingesta automática
2. **Fase 2 (Semanas 4-6):** Portal de clientes + notificaciones
3. **Fase 3 (Semanas 7-10):** Módulos IA y OCR
4. **Fase 4 (Semanas 11-12):** QA + capacitación equipo
`;
}

function solutionFor(k: keyof Bottlenecks) {
  const map: Record<keyof Bottlenecks, { title: string; tools: string; savings: string }> = {
    sii_ingestion: { title: "RPA + API SII para descarga automática de DTE", tools: "n8n / Python + API SII", savings: "8-12 hrs/semana" },
    excel_entry: { title: "OCR + validación automática → ERP contable", tools: "AI OCR + integración ERP", savings: "10-15 hrs/semana" },
    chasing_clients: { title: "Portal de clientes + recordatorios automatizados WhatsApp/Email", tools: "Portal web + Twilio/WhatsApp API", savings: "6-8 hrs/semana" },
    manual_payroll: { title: "Motor de cálculo Previred + integración DT", tools: "API Previred + workflow automatizado", savings: "5-10 hrs/mes" },
    repetitive_faqs: { title: "Chatbot IA tributario entrenado con normativa chilena", tools: "LLM + RAG sobre SII/DT", savings: "5-7 hrs/semana" },
  };
  return map[k];
}

export function generateCommercialProposal(s: SubmissionData): string {
  const p = computePricing(s);
  const rows = p.items.map((i) => `| ${i.label} | ${fmtUF(i.amount)} |`).join("\n");
  const today = new Date().toLocaleDateString("es-CL", { year: "numeric", month: "long", day: "numeric" });

  return `# 3. Propuesta Comercial — ${s.firm_name}

**Fecha:** ${today}
**Preparado para:** ${s.contact_name} — ${s.firm_name}
**Email:** ${s.email}  ·  **Teléfono:** ${s.phone || "—"}
**De:** Consultoría de Tecnología para Contadores

---

## Resumen Ejecutivo
Le presentamos una propuesta integral para modernizar la operación tecnológica de **${s.firm_name}**, combinando un sitio web profesional, automatizaciones de sus principales cuellos de botella operativos y módulos de Inteligencia Artificial aplicados al ámbito tributario chileno.

## Detalle de Inversión

| Concepto | Valor (UF) |
|----------|-----------:|
${rows}
| **Subtotal** | **${fmtUF(p.subtotal)}** |
${p.discount > 0 ? `| Descuento (${p.adj.discountPct}%) | -${fmtUF(p.discount)} |\n` : ""}| **TOTAL PROYECTO** | **${fmtUF(p.total)}** |
| Retainer mensual (${p.adj.retainerPct}%) | ${fmtUF(p.retainer)} / mes |

## Condiciones de Pago
${s.payment_terms || "50% al inicio (pie), 50% contra entrega final."}

## Plazos
- Kick-off: 7 días hábiles desde aceptación
- Entrega Fase 1: 3 semanas
- Entrega total: 10-12 semanas

## Notas del Consultor
${s.admin_notes || "_(sin notas adicionales)_"}

---

**Próximo paso:** Agendemos una llamada de cierre para resolver dudas y coordinar el inicio.
`;
}

export function proposalHtml(s: SubmissionData): string {
  const md = generateCommercialProposal(s);
  // Minimal MD→HTML for email body
  const html = md
    .replace(/^# (.*)$/gm, "<h1 style='color:#1e3a5f;font-family:Inter,sans-serif'>$1</h1>")
    .replace(/^## (.*)$/gm, "<h2 style='color:#1e3a5f;font-family:Inter,sans-serif;margin-top:24px'>$1</h2>")
    .replace(/^### (.*)$/gm, "<h3 style='font-family:Inter,sans-serif'>$1</h3>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/^\| (.+) \|$/gm, (m) => {
      const cells = m.slice(2, -2).split(" | ");
      const tds = cells.map((c) => `<td style='border:1px solid #ddd;padding:6px 10px'>${c.replace(/^\*\*(.+)\*\*$/, "<strong>$1</strong>")}</td>`).join("");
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
