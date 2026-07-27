// Client-only: generates a professionally formatted PDF from a submission
// and triggers download. Uses jsPDF directly (no html2canvas → no oklch parsing).
import {
  computePricing,
  fmtUF,
  KNOWLEDGE_CATEGORIES,
  BOTTLENECK_LABELS,
  FEATURE_LABELS,
  AI_FEATURE_KEYS,
  PAYMENT_FEATURE_KEYS,
  type SubmissionData,
} from "./proposal";


export function proposalPdfHtml(s: SubmissionData): string {
  const p = computePricing(s);
  const today = new Date().toLocaleDateString("es-CL", { year: "numeric", month: "long", day: "numeric" });

  const rows = p.items
    .map(
      (i) => `<tr>
        <td>${escapeHtml(i.label)}</td>
        <td class="num">${fmtUF(i.amount)}</td>
      </tr>`
    )
    .join("");

  const chips = (obj: Record<string, string>, state: Record<string, boolean> | undefined) =>
    Object.entries(obj)
      .filter(([k]) => state?.[k])
      .map(([, v]) => `<span class="chip">${escapeHtml(v)}</span>`)
      .join("") || `<span class="muted">—</span>`;

  const flatChips = (labels: string[]) =>
    labels.map((l) => `<span class="chip">${escapeHtml(l)}</span>`).join("") ||
    `<span class="muted">—</span>`;


  const notes = s.admin_notes?.trim()
    ? `<p>${escapeHtml(s.admin_notes).replace(/\n/g, "<br/>")}</p>`
    : `<p class="muted"><em>Sin notas adicionales.</em></p>`;

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>Propuesta Comercial — ${escapeHtml(s.firm_name)}</title>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
    color: #1a2332;
    margin: 0;
    padding: 0;
    background: #ffffff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .page {
    width: 210mm;
    min-height: 297mm;
    padding: 18mm 16mm;
    margin: 0 auto;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    border-bottom: 3px solid #1e3a5f;
    padding-bottom: 14px;
    margin-bottom: 24px;
  }
  .brand {
    font-size: 11px;
    color: #6b7a90;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    font-weight: 600;
  }
  .doc-title {
    font-size: 22px;
    color: #1e3a5f;
    margin: 4px 0 0;
    font-weight: 700;
  }
  .meta {
    text-align: right;
    font-size: 11px;
    color: #6b7a90;
  }
  h2 {
    color: #1e3a5f;
    font-size: 15px;
    margin: 22px 0 10px;
    padding-bottom: 4px;
    border-bottom: 1px solid #e2e8f0;
    text-transform: uppercase;
    letter-spacing: 0.6px;
  }
  p { font-size: 12px; line-height: 1.6; margin: 6px 0; }
  .grid-two { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; font-size: 12px; }
  .grid-two .label { color: #6b7a90; font-weight: 600; }
  .chip {
    display: inline-block;
    background: #eef2f7;
    color: #1e3a5f;
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 10.5px;
    margin: 2px 3px 2px 0;
    font-weight: 500;
  }
  .muted { color: #94a3b8; }
  table.pricing {
    width: 100%;
    border-collapse: collapse;
    margin-top: 8px;
    font-size: 12px;
  }
  table.pricing th, table.pricing td {
    padding: 9px 12px;
    text-align: left;
    border-bottom: 1px solid #e2e8f0;
  }
  table.pricing th {
    background: #1e3a5f;
    color: #fff;
    font-weight: 600;
    font-size: 11px;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }
  table.pricing td.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  table.pricing tr.subtotal td { font-weight: 600; background: #f7f9fc; }
  table.pricing tr.total td {
    font-weight: 700;
    background: #1e3a5f;
    color: #fff;
    font-size: 13px;
  }
  table.pricing tr.retainer td { background: #eef7ee; font-weight: 600; }
  .totals-note { font-size: 10.5px; color: #6b7a90; margin-top: 6px; }
  .callout {
    margin-top: 20px;
    background: #f7f9fc;
    border-left: 4px solid #1e3a5f;
    padding: 12px 14px;
    font-size: 12px;
    line-height: 1.55;
    border-radius: 2px;
  }
  .footer {
    margin-top: 28px;
    padding-top: 12px;
    border-top: 1px solid #e2e8f0;
    font-size: 10.5px;
    color: #6b7a90;
    text-align: center;
  }
  .signature { margin-top: 30px; font-size: 12px; }
</style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div>
        <div class="brand">Consultoría de Tecnología para Contadores</div>
        <h1 class="doc-title">Propuesta Comercial</h1>
      </div>
      <div class="meta">
        ${today}<br/>
        Ref: ${escapeHtml(s.id.slice(0, 8).toUpperCase())}
      </div>
    </div>

    <h2>Cliente</h2>
    <div class="grid-two">
      <div><span class="label">Firma:</span> ${escapeHtml(s.firm_name)}</div>
      <div><span class="label">Contacto:</span> ${escapeHtml(s.contact_name)}</div>
      <div><span class="label">Email:</span> ${escapeHtml(s.email)}</div>
      <div><span class="label">Teléfono:</span> ${escapeHtml(s.phone || "—")}</div>
      <div style="grid-column: 1 / -1;"><span class="label">Público objetivo:</span> ${escapeHtml(s.target_audience || "—")}</div>
    </div>

    <h2>Resumen Ejecutivo</h2>
    <p>Le presentamos una propuesta integral para modernizar la operación tecnológica de <strong>${escapeHtml(s.firm_name)}</strong>,
    combinando un sitio web profesional, automatizaciones de sus principales cuellos de botella y módulos de
    Inteligencia Artificial aplicados al ámbito tributario chileno.</p>

    <h2>Diagnóstico</h2>
    <p><span class="label" style="color:#6b7a90;font-weight:600">Especialidades:</span><br/>${flatChips(KNOWLEDGE_CATEGORIES.flatMap((c) => Object.entries(c.options).filter(([k]) => s.knowledge?.[`${c.key}__${k}`]).map(([, l]) => l)))}</p>
    <p><span class="label" style="color:#6b7a90;font-weight:600">Cuellos de botella detectados:</span><br/>${chips(BOTTLENECK_LABELS, s.bottlenecks)}</p>
    <p><span class="label" style="color:#6b7a90;font-weight:600">Features solicitadas:</span><br/>${chips(FEATURE_LABELS, s.features)}</p>

    <h2>Detalle de Inversión</h2>
    <table class="pricing">
      <thead>
        <tr><th>Concepto</th><th style="text-align:right">Valor (UF)</th></tr>
      </thead>
      <tbody>
        ${rows}
        <tr class="subtotal"><td>Subtotal</td><td class="num">${fmtUF(p.subtotal)}</td></tr>
        ${p.discount > 0 ? `<tr><td>Descuento (${p.adj.discountPct}%)</td><td class="num">-${fmtUF(p.discount)}</td></tr>` : ""}
        <tr class="total"><td>TOTAL PROYECTO</td><td class="num">${fmtUF(p.total)}</td></tr>
        <tr class="retainer"><td>Retainer mensual (${p.adj.retainerPct}%)</td><td class="num">${fmtUF(p.retainer)} / mes</td></tr>
      </tbody>
    </table>
    <p class="totals-note">Valores expresados en Unidades de Fomento (UF). Conversión a CLP según valor del día de facturación.</p>

    <h2>Condiciones de Pago</h2>
    <p>${escapeHtml(s.payment_terms || "50% al inicio (pie), 50% contra entrega final.")}</p>

    <h2>Plazos</h2>
    <p>
      • Kick-off: 7 días hábiles desde aceptación.<br/>
      • Entrega Fase 1: 3 semanas.<br/>
      • Entrega total: 10 a 12 semanas.
    </p>

    <h2>Notas del Consultor</h2>
    ${notes}

    <div class="callout">
      <strong>Próximo paso:</strong> Agendemos una llamada de cierre para resolver dudas y coordinar el inicio del proyecto.
    </div>

    <div class="signature">
      Saludos cordiales,<br/>
      <strong>Consultoría de Tecnología para Contadores</strong>
    </div>

    <div class="footer">
      Propuesta válida por 30 días desde la fecha de emisión · Documento generado automáticamente
    </div>
  </div>
</body>
</html>`;
}

export async function downloadProposalPdf(s: SubmissionData): Promise<Blob> {
  // Draw the document directly with jsPDF. Unlike html2canvas, this path does
  // not inspect the application's CSS and therefore never parses oklch colors.
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  const pricing = computePricing(s);
  const pageWidth = 210;
  const pageHeight = 297;
  const left = 16;
  const right = 194;
  const contentWidth = right - left;
  let y = 18;

  const ensureSpace = (height: number) => {
    if (y + height <= pageHeight - 18) return;
    doc.addPage();
    y = 18;
  };

  const text = (value: string, options?: { bold?: boolean; size?: number; color?: [number, number, number] }) => {
    const size = options?.size ?? 10;
    doc.setFont("helvetica", options?.bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...(options?.color ?? [26, 35, 50]));
    const lines = doc.splitTextToSize(value || "-", contentWidth) as string[];
    const height = Math.max(5, lines.length * size * 0.42);
    ensureSpace(height);
    doc.text(lines, left, y);
    y += height;
  };

  const section = (title: string) => {
    ensureSpace(13);
    y += 5;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(30, 58, 95);
    doc.text(title.toUpperCase(), left, y);
    y += 2.5;
    doc.setDrawColor(226, 232, 240);
    doc.line(left, y, right, y);
    y += 6;
  };


  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(107, 122, 144);
  doc.text("CONSULTORIA DE TECNOLOGIA PARA CONTADORES", left, y);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(30, 58, 95);
  doc.text("Propuesta Comercial", left, y + 9);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(107, 122, 144);
  doc.text(new Date().toLocaleDateString("es-CL"), right, y, { align: "right" });
  doc.text(`Ref: ${s.id.slice(0, 8).toUpperCase()}`, right, y + 5, { align: "right" });
  y += 17;
  doc.setDrawColor(30, 58, 95);
  doc.setLineWidth(0.8);
  doc.line(left, y, right, y);
  y += 4;

  // Audience string
  const audienceParts: string[] = [];
  if (s.audience?.length) audienceParts.push(s.audience.filter((a) => a !== "Otros").join(", "));
  if (s.audience_other) audienceParts.push(`Otros: ${s.audience_other}`);
  const audienceText = audienceParts.filter(Boolean).join(" | ") || "-";

  section("Cliente");
  text(`Firma: ${s.firm_name}`, { bold: true });
  text(`Contacto: ${s.contact_name}  |  Email: ${s.email}  |  Telefono: ${s.phone || "-"}`);
  text(`Direccion: ${s.office_address || "-"}`);
  text(`Publico objetivo: ${audienceText}`);
  if (s.brand_tone || s.color_preferences) {
    text(`Tono de marca: ${s.brand_tone || "-"}  |  Paleta: ${s.color_preferences || "-"}`);
  }

  section("Resumen Ejecutivo");
  text(
    `Presentamos una propuesta integral para modernizar la operacion tecnologica de ${s.firm_name}, articulada sobre tres ejes: una nueva plataforma web corporativa orientada a conversion, un programa de automatizacion operativa sobre los cuellos de botella declarados y la incorporacion de modulos de Inteligencia Artificial aplicados al ambito tributario chileno.`,
  );
  if (s.value_proposition) {
    y += 2;
    text("Propuesta de valor del cliente:", { bold: true, size: 9.5 });
    text(s.value_proposition, { size: 9.5 });
  }

  section("Alcance - Especialidades");
  KNOWLEDGE_CATEGORIES.forEach((cat) => {
    const items = Object.entries(cat.options)
      .filter(([k]) => s.knowledge?.[`${cat.key}__${k}`])
      .map(([, l]) => l);
    const other = s.knowledge_others?.[cat.key];
    if (!items.length && !other) return;
    text(cat.label, { bold: true, size: 9.5, color: [30, 58, 95] });
    text(items.map((i) => `  - ${i}`).join("\n") || "  -", { size: 9 });
    if (other) text(`  - Otros: ${other}`, { size: 9 });
  });

  section("Alcance - Cuellos de Botella");
  const botsList = Object.entries(BOTTLENECK_LABELS)
    .filter(([k]) => s.bottlenecks?.[k])
    .map(([, l]) => `  - ${l}`)
    .join("\n");
  text(botsList || "  - No se declararon cuellos de botella.");
  if (s.bottlenecks_other) text(`  - Otros: ${s.bottlenecks_other}`);
  if (s.sii_invoice_handling) {
    y += 2;
    text("Proceso actual - Facturas SII:", { bold: true, size: 9.5 });
    text(s.sii_invoice_handling, { size: 9.5 });
  }
  if (s.bank_reconciliation) {
    y += 2;
    text("Proceso actual - Conciliacion bancaria:", { bold: true, size: 9.5 });
    text(s.bank_reconciliation, { size: 9.5 });
  }

  section("Alcance - Features, Pagos y IA");
  const featKeys = Object.keys(FEATURE_LABELS).filter((k) => s.features?.[k]);
  const website = featKeys.filter((k) => !AI_FEATURE_KEYS.includes(k) && !PAYMENT_FEATURE_KEYS.includes(k));
  const payments = featKeys.filter((k) => PAYMENT_FEATURE_KEYS.includes(k));
  const ai = featKeys.filter((k) => AI_FEATURE_KEYS.includes(k));
  if (website.length) {
    text("Sitio web:", { bold: true, size: 9.5, color: [30, 58, 95] });
    text(website.map((k) => `  - ${FEATURE_LABELS[k]}`).join("\n"), { size: 9 });
  }
  if (payments.length) {
    text("Pasarelas de pago:", { bold: true, size: 9.5, color: [30, 58, 95] });
    text(payments.map((k) => `  - ${FEATURE_LABELS[k]}`).join("\n"), { size: 9 });
  }
  if (ai.length) {
    text("Modulos IA:", { bold: true, size: 9.5, color: [30, 58, 95] });
    text(ai.map((k) => `  - ${FEATURE_LABELS[k]}`).join("\n"), { size: 9 });
  }
  if (s.features_other) text(`  - Otros: ${s.features_other}`, { size: 9 });

  section("Cumplimiento Regulatorio y Accesibilidad Universal");
  text("- Proteccion de Datos Personales: cumplimiento con Ley 19.628 y adecuacion a la nueva Ley 21.719 (consentimiento, minimizacion, derechos ARCO y registro de actividades de tratamiento).", { size: 9.5 });
  text("- Firma Electronica: soporte a Ley 19.799 para aceptacion de propuestas, contratos y documentacion tributaria con validez legal.", { size: 9.5 });
  text("- Estandares de Seguridad DTE del SII: manejo de folios CAF, firma de DTE y aislamiento del certificado digital PFX en boveda cifrada (Vault) con acceso auditado.", { size: 9.5 });
  text("- Widget Nativo de Accesibilidad WCAG 2.1 AA: redimensionado de fuente, modos de contraste alto e invertido, escala de grises, navegacion completa por teclado y tipografia OpenDyslexic para usuarios con dislexia.", { size: 9.5 });

  section("Roadmap del Proyecto");
  text("Sprint 1 (Sem 1-2): Discovery, wireframes, identidad visual y arquitectura.");
  text("Sprint 2 (Sem 3-4): Core Web (5 Paginas), Google Maps, WhatsApp y Widget WCAG 2.1 AA.");
  text("Sprint 3 (Sem 5-6): Pasarela Webpay, Agendamiento, Calculadora, Chatbot IA (RAG) y QA Web.");
  text("Sprint 4 (Sem 7-8): Discovery SII/Banca, Certificado PFX y licencias ERP/Fintoc.");
  text("Sprint 5 (Sem 9-10): Pipelines DTE (SII), Robot de Conciliacion Bancaria y Tableros.");
  text("Sprint 6 (Sem 11-12): Integracion Remuneraciones/Previred, Capacitacion, Hardening y Go-Live.");


  section("Detalle de Inversion");
  const rowHeight = 8;
  ensureSpace(rowHeight * (pricing.items.length + 5));
  doc.setFillColor(30, 58, 95);
  doc.rect(left, y, contentWidth, rowHeight, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text("CONCEPTO", left + 3, y + 5.3);
  doc.text("VALOR (UF)", right - 3, y + 5.3, { align: "right" });
  y += rowHeight;

  const priceRow = (label: string, amount: string, style: "normal" | "subtotal" | "total" | "retainer" = "normal") => {
    ensureSpace(rowHeight);
    if (style === "total") doc.setFillColor(30, 58, 95);
    else if (style === "retainer") doc.setFillColor(238, 247, 238);
    else if (style === "subtotal") doc.setFillColor(247, 249, 252);
    else doc.setFillColor(255, 255, 255);
    doc.rect(left, y, contentWidth, rowHeight, "F");
    doc.setDrawColor(226, 232, 240);
    doc.line(left, y + rowHeight, right, y + rowHeight);
    doc.setFont("helvetica", style === "normal" ? "normal" : "bold");
    doc.setFontSize(9);
    doc.setTextColor(style === "total" ? 255 : 26, style === "total" ? 255 : 35, style === "total" ? 255 : 50);
    doc.text(label, left + 3, y + 5.3);
    doc.text(amount, right - 3, y + 5.3, { align: "right" });
    y += rowHeight;
  };

  pricing.items.forEach((item) => priceRow(item.label, fmtUF(item.amount)));
  priceRow("Subtotal", fmtUF(pricing.subtotal), "subtotal");
  if (pricing.discount > 0) priceRow(`Descuento (${pricing.adj.discountPct}%)`, `-${fmtUF(pricing.discount)}`);
  priceRow("TOTAL PROYECTO", fmtUF(pricing.total), "total");
  priceRow(`Retainer mensual (${pricing.adj.retainerPct}%)`, `${fmtUF(pricing.retainer)} / mes`, "retainer");
  y += 3;
  text("Valores expresados en Unidades de Fomento (UF). Conversion a CLP segun valor del dia de facturacion.", { size: 8, color: [107, 122, 144] });

  section("Condiciones de Pago");
  text(s.payment_terms || "50% al inicio (pie), 50% contra entrega final.");

  section("SLA y Mantenimiento");
  text("- Disponibilidad garantizada del sitio: 99.5% mensual.");
  text("- Tiempo de respuesta a incidentes criticos (P1): < 4 horas habiles.");
  text("- Ventana de mantenimiento: domingos 02:00 - 05:00 (Chile).");
  text("- Retainer cubre monitoreo, parches de seguridad y hasta 4 hrs de evolutivos menores por mes.");

  section("Notas del Consultor");
  text(s.admin_notes?.trim() || "Sin notas adicionales.");

  ensureSpace(25);
  y += 6;
  doc.setFillColor(247, 249, 252);
  doc.rect(left, y, contentWidth, 17, "F");
  doc.setFillColor(30, 58, 95);
  doc.rect(left, y, 1.5, 17, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(26, 35, 50);
  doc.text("Proximo paso:", left + 5, y + 6);
  doc.setFont("helvetica", "normal");
  doc.text("Agendemos una llamada de cierre para resolver dudas y coordinar el inicio.", left + 5, y + 12);
  y += 22;

  // Signature block
  section("Aceptacion y Firma");
  ensureSpace(40);
  const colW = contentWidth / 2 - 4;
  const boxTop = y;
  doc.setDrawColor(200, 210, 224);
  doc.setLineWidth(0.3);
  doc.rect(left, boxTop, colW, 34);
  doc.rect(left + colW + 8, boxTop, colW, 34);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(30, 58, 95);
  doc.text("POR EL CLIENTE", left + 3, boxTop + 5);
  doc.text("POR EL CONSULTOR", left + colW + 11, boxTop + 5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(107, 122, 144);
  doc.text(`Nombre: ${s.contact_name}`, left + 3, boxTop + 14);
  doc.text("Cargo: __________________", left + 3, boxTop + 21);
  doc.text("Firma: __________________", left + 3, boxTop + 28);
  doc.text("Nombre: __________________", left + colW + 11, boxTop + 14);
  doc.text("Cargo: Consultor Senior Tec.", left + colW + 11, boxTop + 21);
  doc.text("Firma: __________________", left + colW + 11, boxTop + 28);
  y = boxTop + 38;


  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(107, 122, 144);
    doc.text("Propuesta valida por 30 dias desde la fecha de emision", left, 288);
    doc.text(`${page} / ${pages}`, right, 288, { align: "right" });
  }

  const safeName = s.firm_name.replace(/[^\w\-]+/g, "_");
  const filename = `Propuesta_${safeName}.pdf`;
  const blob = doc.output("blob");
  doc.save(filename);
  return blob;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
