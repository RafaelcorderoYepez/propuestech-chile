// Client-only: generates a professionally formatted PDF from a submission
// and triggers download. Uses html2pdf.js (bundled jsPDF + html2canvas).
import { computePricing, fmtUF, type SubmissionData, KNOWLEDGE_LABELS, BOTTLENECK_LABELS, FEATURE_LABELS } from "./proposal";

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
    <p><span class="label" style="color:#6b7a90;font-weight:600">Especialidades:</span><br/>${chips(KNOWLEDGE_LABELS, s.knowledge)}</p>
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
  const html2pdf = (await import("html2pdf.js")).default;
  const html = proposalPdfHtml(s);

  // Render inside an isolated iframe so global Tailwind oklch color tokens
  // from the host page do not leak into html2canvas (which cannot parse oklch).
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.left = "-10000px";
  iframe.style.top = "0";
  iframe.style.width = "220mm";
  iframe.style.height = "310mm";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument!;
  doc.open();
  doc.write(html);
  doc.close();

  // Give the iframe a tick to lay out
  await new Promise((r) => setTimeout(r, 50));

  const node = doc.querySelector(".page") as HTMLElement;
  const safeName = s.firm_name.replace(/[^\w\-]+/g, "_");
  const filename = `Propuesta_${safeName}.pdf`;

  try {
    const worker = html2pdf()
      .from(node)
      .set({
        margin: 0,
        filename,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      });
    await worker.save();
    const blob: Blob = await worker.outputPdf("blob");
    return blob;
  } finally {
    iframe.remove();
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
