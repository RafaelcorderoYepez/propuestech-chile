import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getSubmission, updateSubmission, markProposalSent } from "@/lib/submissions.functions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { ArrowLeft, Copy, Send, Save, FileDown } from "lucide-react";
import {
  computePricing,
  fmtUF,
  generatePRD,
  generateAutomationBlueprint,
  generateCommercialProposal,
  DEFAULT_ADJUSTMENTS,
  KNOWLEDGE_CATEGORIES,
  BOTTLENECK_LABELS,
  FEATURE_LABELS,
  type Adjustments,
  type SubmissionData,
} from "@/lib/proposal";
import { downloadProposalPdf } from "@/lib/proposal-pdf";

export const Route = createFileRoute("/_authenticated/admin/$id")({
  head: () => ({ meta: [{ title: "Revisar Diagnóstico" }, { name: "robots", content: "noindex" }] }),
  component: SubmissionDetail,
});

function SubmissionDetail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const get = useServerFn(getSubmission);
  const update = useServerFn(updateSubmission);
  const markSent = useServerFn(markProposalSent);

  const { data: raw, isLoading } = useQuery({
    queryKey: ["submission", id],
    queryFn: () => get({ data: { id } }),
  });

  const [adj, setAdj] = useState<Adjustments>(DEFAULT_ADJUSTMENTS);
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (raw) {
      setAdj({ ...DEFAULT_ADJUSTMENTS, ...((raw as any).adjustments || {}) });
      setNotes((raw as any).admin_notes || "");
      setTerms((raw as any).payment_terms || "50% pie, 50% contra entrega");
    }
  }, [raw]);

  const submission: SubmissionData | null = useMemo(() => {
    if (!raw) return null;
    return {
      ...(raw as any),
      adjustments: adj,
      admin_notes: notes,
      payment_terms: terms,
    } as SubmissionData;
  }, [raw, adj, notes, terms]);

  if (isLoading || !submission) {
    return <div className="min-h-screen grid place-items-center text-muted-foreground">Cargando...</div>;
  }

  const pricing = computePricing(submission);
  const prd = generatePRD(submission);
  const blueprint = generateAutomationBlueprint(submission);
  const proposal = generateCommercialProposal(submission);

  async function saveDraft() {
    setSaving(true);
    try {
      await update({ data: { id, adjustments: adj, admin_notes: notes, payment_terms: terms, status: "reviewed" } });
      toast.success("Cambios guardados");
      qc.invalidateQueries({ queryKey: ["submission", id] });
      qc.invalidateQueries({ queryKey: ["submissions"] });
    } catch (e: any) {
      toast.error(e?.message || "Error al guardar");
    } finally {
      setSaving(false);
    }
  }

  async function approveAndSend() {
    if (!submission) return;
    setSaving(true);
    try {
      await update({ data: { id, adjustments: adj, admin_notes: notes, payment_terms: terms } });
      toast.info("Generando PDF...");
      await downloadProposalPdf(submission);
      await markSent({ data: { id } });

      const subject = `Propuesta Comercial — ${submission.firm_name}`;
      const bodyText =
        `Estimado/a ${submission.contact_name},\n\n` +
        `Adjuntamos la propuesta comercial personalizada para ${submission.firm_name} en formato PDF.\n\n` +
        `Total proyecto: ${fmtUF(pricing.total)}\n` +
        `Retainer mensual: ${fmtUF(pricing.retainer)} / mes\n\n` +
        `Quedamos atentos para coordinar una llamada de cierre y resolver cualquier duda.\n\n` +
        `Saludos cordiales,\nConsultoría de Tecnología para Contadores\n\n` +
        `— Adjunte el archivo Propuesta_${submission.firm_name.replace(/[^\w\-]+/g, "_")}.pdf que acaba de descargarse.`;
      const mailto = `mailto:${encodeURIComponent(submission.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      window.location.href = mailto;

      toast.success("PDF descargado. Adjúntelo en el email que acaba de abrirse.");
      qc.invalidateQueries({ queryKey: ["submission", id] });
      qc.invalidateQueries({ queryKey: ["submissions"] });
    } catch (e: any) {
      toast.error(e?.message || "Error");
    } finally {
      setSaving(false);
    }
  }

  const audienceText = (() => {
    const parts: string[] = [];
    if (submission.audience?.length) parts.push(submission.audience.filter((a) => a !== "Otros").join(", "));
    if (submission.audience_other) parts.push(`Otros: ${submission.audience_other}`);
    return parts.filter(Boolean).join(" · ") || "—";
  })();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/30 to-background">
      <Toaster />
      <div className="border-b bg-secondary/40">
        <div className="max-w-[1600px] mx-auto px-4 py-2">
          <Link to="/admin" className="inline-flex">
            <Button variant="ghost" size="sm" className="gap-2 hover:bg-background">
              <ArrowLeft className="w-4 h-4" />
              <span className="font-medium">Volver a la Lista de Diagnósticos</span>
            </Button>
          </Link>
        </div>
      </div>
      <header className="border-b bg-background/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-[1600px] mx-auto px-4 py-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="min-w-0">
              <div className="font-semibold truncate">{submission.firm_name}</div>
              <div className="text-xs text-muted-foreground truncate">{submission.contact_name} · {submission.email}</div>
            </div>
            <Badge variant="outline" className="hidden md:inline-flex">{submission.status}</Badge>
          </div>
          <div className="flex gap-2 shrink-0 flex-wrap justify-end">
            <Button variant="outline" size="sm" onClick={saveDraft} disabled={saving}>
              <Save className="w-4 h-4 mr-2" /> Guardar
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                try { await downloadProposalPdf(submission); toast.success("PDF descargado"); }
                catch (e: any) { toast.error(e?.message || "Error generando PDF"); }
              }}
              disabled={saving}
            >
              <FileDown className="w-4 h-4 mr-2" /> Descargar PDF
            </Button>
            <Button size="sm" onClick={approveAndSend} disabled={saving} className="bg-primary">
              <Send className="w-4 h-4 mr-2" /> <span className="hidden sm:inline">Aprobar y Enviar Propuesta por Email</span><span className="sm:hidden">Aprobar y Enviar</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-4 py-6 grid lg:grid-cols-2 gap-6">
        {/* LEFT: Diagnostic + Pricing */}
        <div className="space-y-6">
          <Card className="p-5">
            <h3 className="font-semibold mb-1">Diagnóstico del Cliente</h3>
            <p className="text-xs text-muted-foreground mb-4">Resumen completo de lo enviado en el formulario.</p>

            <SubSection title="1.1 Contacto">
              <InfoRow label="Nombre" value={submission.contact_name} />
              <InfoRow label="Email" value={submission.email} />
              <InfoRow label="Teléfono" value={submission.phone || "—"} />
            </SubSection>

            <SubSection title="1.2 Negocio">
              <InfoRow label="Firma" value={submission.firm_name} />
              <InfoRow label="Dirección" value={submission.office_address || "—"} />
              <InfoRow label="Teléfono empresa" value={submission.business_phone || "—"} />
              <InfoRow label="Horario" value={submission.business_hours || "—"} />
              <InfoRow label="Público objetivo" value={audienceText} />
              <InfoRow label="Propuesta de valor" value={submission.value_proposition || "—"} multiline />
            </SubSection>

            <SubSection title="1.3 Sitio web & branding">
              <InfoRow
                label="Dominio"
                value={
                  submission.has_domain === true
                    ? `Sí — ${submission.domain_name || "sin especificar"}`
                    : submission.has_domain === false
                      ? "No"
                      : "—"
                }
              />
              <InfoRow label="Correos corporativos" value={submission.email_accounts || "—"} multiline />
              <InfoRow label="Tono de marca" value={submission.brand_tone || "—"} />
              <InfoRow label="Paleta / colores" value={submission.color_preferences || "—"} />
            </SubSection>

            <SubSection title="2. Especialidades por categoría">
              {KNOWLEDGE_CATEGORIES.map((cat) => {
                const items = Object.entries(cat.options)
                  .filter(([opt]) => submission.knowledge?.[`${cat.key}__${opt}`])
                  .map(([, l]) => l);
                const other = submission.knowledge_others?.[cat.key];
                if (!items.length && !other) return null;
                return (
                  <div key={cat.key} className="mb-2">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">{cat.label}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map((i) => <Badge key={i} variant="secondary" className="font-normal">{i}</Badge>)}
                      {other && <Badge variant="outline" className="font-normal">Otros: {other}</Badge>}
                    </div>
                  </div>
                );
              })}
            </SubSection>

            <SubSection title="3. Cuellos de botella">
              <InfoRow label="Facturas SII (proceso actual)" value={submission.sii_invoice_handling || "—"} multiline />
              <InfoRow label="Conciliación bancaria (proceso actual)" value={submission.bank_reconciliation || "—"} multiline />
              <div className="mt-2">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Seleccionados</div>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(BOTTLENECK_LABELS)
                    .filter(([k]) => submission.bottlenecks?.[k])
                    .map(([, l]) => <Badge key={l} variant="secondary" className="font-normal">{l}</Badge>)}
                  {submission.bottlenecks_other && <Badge variant="outline" className="font-normal">Otros: {submission.bottlenecks_other}</Badge>}
                </div>
              </div>
            </SubSection>

            <SubSection title="4. Features / Pagos / IA">
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(FEATURE_LABELS)
                  .filter(([k]) => submission.features?.[k])
                  .map(([, l]) => <Badge key={l} variant="secondary" className="font-normal">{l}</Badge>)}
                {submission.features_other && <Badge variant="outline" className="font-normal">Otros: {submission.features_other}</Badge>}
              </div>
            </SubSection>
          </Card>

          <Card className="p-5">
            <h3 className="font-semibold mb-4">Motor de Precios (UF)</h3>
            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <NumField label="Base Sitio Web" value={adj.base ?? 25} onChange={(v) => setAdj({ ...adj, base: v })} />
              <NumField label="Por especialidad (contenido del sitio, no billable)" value={adj.perTaxModule ?? 0} onChange={(v) => setAdj({ ...adj, perTaxModule: v })} />
              <NumField label="Por automatización" value={adj.perBottleneck ?? 10} onChange={(v) => setAdj({ ...adj, perBottleneck: v })} />
              <NumField label="Por módulo IA" value={adj.perAiFeature ?? 17} onChange={(v) => setAdj({ ...adj, perAiFeature: v })} />
              <NumField label="Pasarela de pagos (única)" value={adj.perPaymentGateway ?? 8} onChange={(v) => setAdj({ ...adj, perPaymentGateway: v })} />
              <NumField label="Por feature web" value={adj.perFeature ?? 12} onChange={(v) => setAdj({ ...adj, perFeature: v })} />

            </div>

            <div className="space-y-4 pt-2 border-t">
              <SliderField
                label={`Descuento aplicado: ${adj.discountPct ?? 0}%`}
                value={adj.discountPct ?? 0}
                onChange={(v) => setAdj({ ...adj, discountPct: v })}
                max={50}
              />
              <SliderField
                label={`Retainer mensual: ${adj.retainerPct ?? 10}%`}
                value={adj.retainerPct ?? 10}
                onChange={(v) => setAdj({ ...adj, retainerPct: v })}
                max={30}
              />
            </div>

            <Separator className="my-5" />

            <div className="space-y-2">
              <h4 className="text-sm font-semibold">Overrides por línea</h4>
              <p className="text-xs text-muted-foreground">Ajuste el valor UF de cada ítem generado.</p>
              <div className="space-y-2 mt-3 max-h-72 overflow-auto pr-1">
                {pricing.items.filter(i => !i.key.startsWith("custom_")).map((i) => (
                  <div key={i.key} className="flex items-center gap-3 text-sm">
                    <div className="flex-1 min-w-0 truncate">{i.label}</div>
                    <Input
                      type="number"
                      step="0.5"
                      className="w-24 shrink-0"
                      value={adj.itemOverrides?.[i.key] ?? i.amount}
                      onChange={(e) => setAdj({
                        ...adj,
                        itemOverrides: { ...(adj.itemOverrides || {}), [i.key]: parseFloat(e.target.value) || 0 },
                      })}
                    />
                  </div>
                ))}
              </div>
            </div>

            <Separator className="my-5" />

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-lg bg-secondary">
                <div className="text-xs text-muted-foreground">Subtotal</div>
                <div className="font-bold text-lg">{fmtUF(pricing.subtotal)}</div>
              </div>
              <div className="p-3 rounded-lg bg-primary text-primary-foreground">
                <div className="text-xs opacity-80">Total Proyecto</div>
                <div className="font-bold text-lg">{fmtUF(pricing.total)}</div>
              </div>
              <div className="p-3 rounded-lg bg-brand/10 border border-brand/20 col-span-2">
                <div className="text-xs text-muted-foreground">Retainer mensual</div>
                <div className="font-bold">{fmtUF(pricing.retainer)} / mes</div>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-semibold mb-3">Notas y Condiciones</h3>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Términos de pago</Label>
                <Input value={terms} onChange={(e) => setTerms(e.target.value)} placeholder="50% pie, 50% contra entrega" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Notas del consultor (aparecen en la propuesta)</Label>
                <Textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </div>
          </Card>
        </div>

        {/* RIGHT: Live markdown output */}
        <Card className="p-0 overflow-hidden lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)]">
          <Tabs defaultValue="proposal" className="flex flex-col h-full">
            <TabsList className="grid grid-cols-3 rounded-none border-b bg-secondary/50">
              <TabsTrigger value="prd">1. Website PRD</TabsTrigger>
              <TabsTrigger value="automation">2. Automation Blueprint</TabsTrigger>
              <TabsTrigger value="proposal">3. Propuesta Comercial</TabsTrigger>
            </TabsList>
            <TabsContent value="prd" className="m-0 flex-1 overflow-auto"><MarkdownPanel content={prd} /></TabsContent>
            <TabsContent value="automation" className="m-0 flex-1 overflow-auto"><MarkdownPanel content={blueprint} /></TabsContent>
            <TabsContent value="proposal" className="m-0 flex-1 overflow-auto"><MarkdownPanel content={proposal} /></TabsContent>
          </Tabs>
        </Card>
      </main>
    </div>
  );
}

function MarkdownPanel({ content }: { content: string }) {
  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        className="absolute right-4 top-4 z-10"
        onClick={() => { navigator.clipboard.writeText(content); toast.success("Copiado al portapapeles"); }}
      >
        <Copy className="w-3.5 h-3.5 mr-1.5" /> Copiar MD
      </Button>
      <div className="p-6 pt-14 markdown-body text-sm">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
      </div>
    </div>
  );
}

function NumField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      <Input type="number" step="0.5" value={value} onChange={(e) => onChange(parseFloat(e.target.value) || 0)} />
    </div>
  );
}

function SliderField({ label, value, onChange, max }: { label: string; value: number; onChange: (v: number) => void; max: number }) {
  return (
    <div className="space-y-2">
      <Label className="text-xs">{label}</Label>
      <Slider value={[value]} max={max} step={1} onValueChange={(v) => onChange(v[0])} />
    </div>
  );
}

function SubSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-4 first:mt-0 pt-3 first:pt-0 border-t first:border-t-0">
      <h4 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">{title}</h4>
      <div className="space-y-1.5 text-sm">{children}</div>
    </div>
  );
}

function InfoRow({ label, value, multiline }: { label: string; value: string; multiline?: boolean }) {
  return (
    <div className={multiline ? "" : "flex gap-2 items-baseline"}>
      <span className="text-xs text-muted-foreground shrink-0">{label}:</span>{" "}
      <span className={multiline ? "block whitespace-pre-wrap text-sm mt-0.5" : "text-sm"}>{value}</span>
    </div>
  );
}
