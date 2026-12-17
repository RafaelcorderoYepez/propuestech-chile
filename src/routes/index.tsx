import { createFileRoute } from "@tanstack/react-router";
import { CheckCard, OptionPicker, PALETTE_CUSTOM_LABEL, PALETTE_PRESETS, SurveyHeader, SurveyHero, SurveyStepper, ToggleRow, heroSubtitle } from "@/components/survey-kit";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, Globe, Cog } from "lucide-react";
import { submitClientForm } from "@/lib/submissions.functions";
import { submitLead } from "@/lib/lead-sync";
import {
  KNOWLEDGE_CATEGORIES,
  BOTTLENECK_LABELS,
  FEATURE_LABELS,
  PAYMENT_FEATURE_KEYS,
  AI_FEATURE_KEYS,
  type Knowledge,
  type Bottlenecks,
  type Features,
} from "@/lib/proposal";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Diagnóstico Tecnológico para Contadores | Chile" },
      { name: "description", content: "Descubra qué automatizaciones e integraciones tecnológicas pueden acelerar su estudio contable en Chile. Diagnóstico gratuito y propuesta personalizada en 48 horas." },
      { property: "og:title", content: "Diagnóstico Tecnológico para Contadores | Chile" },
      { property: "og:description", content: "Descubra qué automatizaciones e integraciones tecnológicas pueden acelerar su estudio contable en Chile. Diagnóstico gratuito y propuesta personalizada en 48 horas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WizardPage,
});

const AUDIENCE_OPTIONS = [
  "Pymes",
  "Startups",
  "Personas Naturales",
  "ONGs",
  "Grandes Empresas",
  "Inversionistas extranjeros",
  "Otros",
];
const BRAND_TONES = [
  "Tradicional / Formal",
  "Moderno / Cercano",
  "Técnico / Experto",
  "Cálido / Consultivo",
];

/* ---------- Dynamic step keys ---------- */
type StepKey =
  | "contact"
  | "business"
  | "web_branding"
  | "web_specialties"
  | "web_features"
  | "automation_gate";

const LABELS: Record<StepKey, string> = {
  contact: "Contacto",
  business: "Negocio",
  web_branding: "Sitio & Branding",
  web_specialties: "Especialidades",
  web_features: "Features Web",
  automation_gate: "Automatización",
};

function WizardPage() {
  const submit = useServerFn(submitClientForm);
  const [stepIdx, setStepIdx] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  // Scope flags
  const [wantsWebsite, setWantsWebsite] = useState(true);
  const [wantsAutomation, setWantsAutomation] = useState(false);

  // Contact
  const [contact, setContact] = useState({ contact_name: "", email: "", phone: "" });
  // Business
  const [business, setBusiness] = useState({
    firm_name: "",
    razon_social: "",
    value_proposition: "",
    office_address: "",
    business_phone: "",
    business_hours: "Lun a Vie 09:00–20:00 · Sáb 10:00–14:00",
  });
  const [audience, setAudience] = useState<string[]>([]);
  const [audienceOther, setAudienceOther] = useState("");

  // Website & branding
  const [website, setWebsite] = useState({
    has_domain: "" as "" | "yes" | "no",
    domain_name: "",
    email_accounts: "",
    brand_tone: "",
    color_preferences: "",
  });
  // Specialties
  const [knowledge, setKnowledge] = useState<Knowledge>({});
  const [knowledgeOthersOn, setKnowledgeOthersOn] = useState<Record<string, boolean>>({});
  const [knowledgeOthers, setKnowledgeOthers] = useState<Record<string, string>>({});
  // Features
  const [features, setFeatures] = useState<Features>({});
  const [featuresOtherOn, setFeaturesOtherOn] = useState(false);
  const [featuresOther, setFeaturesOther] = useState("");
  const [paymentOtherOn, setPaymentOtherOn] = useState(false);
  const [paymentOther, setPaymentOther] = useState("");
  const [aiOtherOn, setAiOtherOn] = useState(false);
  const [aiOther, setAiOther] = useState("");

  // Automation
  const [siiHandling, setSiiHandling] = useState("");
  const [bankRecon, setBankRecon] = useState("");
  const [bottlenecks, setBottlenecks] = useState<Bottlenecks>({});
  const [bottlenecksOtherOn, setBottlenecksOtherOn] = useState(false);
  const [bottlenecksOther, setBottlenecksOther] = useState("");

  const steps: StepKey[] = useMemo(() => {
    const s: StepKey[] = ["contact", "business"];
    if (wantsWebsite) s.push("web_branding", "web_specialties", "web_features");
    s.push("automation_gate");
    return s;
  }, [wantsWebsite, wantsAutomation]);

  // Keep stepIdx in bounds if flags change and remove steps.
  if (stepIdx >= steps.length) {
    setStepIdx(steps.length - 1);
  }

  const currentStep = steps[stepIdx];
  const isLast = stepIdx === steps.length - 1;

  function next() {
    if (currentStep === "contact") {
      if (!contact.contact_name.trim() || !/\S+@\S+\.\S+/.test(contact.email)) {
        toast.error("Complete el nombre y un email de contacto válido.");
        return;
      }
    }
    if (currentStep === "business") {
      if (!business.firm_name.trim()) {
        toast.error("Ingrese el nombre del estudio contable.");
        return;
      }
    }
    if (currentStep === "business" && audience.length === 0) {
      toast.error("Seleccione al menos un público objetivo.");
      return;
    }
    if (currentStep === "web_branding" && !website.brand_tone) {
      toast.error("Seleccione el tono de marca.");
      return;
    }
    if (currentStep === "web_branding" && !website.color_preferences.trim()) {
      toast.error("Elija una paleta de colores o escriba su combinación.");
      return;
    }
    if (currentStep === "web_branding" && website.has_domain === "yes" && !website.domain_name.trim()) {
      toast.error("Indique el dominio actual.");
      return;
    }
    setStepIdx((i) => Math.min(steps.length - 1, i + 1));
  }

  function toggleAudience(opt: string, checked: boolean) {
    setAudience((prev) => (checked ? [...prev, opt] : prev.filter((x) => x !== opt)));
  }

  async function handleSubmit() {
    setLoading(true);
    try {
      const others: Record<string, string> = {};
      Object.entries(knowledgeOthersOn).forEach(([cat, on]) => {
        if (on) others[cat] = knowledgeOthers[cat]?.trim() || "Sin especificar";
      });

      const data = {
          wants_website: wantsWebsite,
          wants_automation: wantsAutomation,
          contact_name: contact.contact_name,
          email: contact.email,
          phone: contact.phone || null,
          firm_name: business.firm_name,
          // Solo viaja a `answers` del panel central: la tabla `submissions` (Cloud) no tiene esta columna y el validador la descarta.
          razon_social: business.razon_social.trim() || null,
          value_proposition: business.value_proposition || null,
          office_address: business.office_address || null,
          business_phone: business.business_phone || null,
          business_hours: business.business_hours || null,
          audience,
          audience_other: audience.includes("Otros") ? audienceOther || null : null,
          target_audience: null,
          has_domain: wantsWebsite ? (website.has_domain === "yes" ? true : website.has_domain === "no" ? false : null) : null,
          domain_name: wantsWebsite ? website.domain_name || null : null,
          email_accounts: wantsWebsite ? website.email_accounts || null : null,
          brand_tone: wantsWebsite ? website.brand_tone || null : null,
          color_preferences: wantsWebsite ? website.color_preferences || null : null,
          knowledge: wantsWebsite ? (knowledge as Record<string, boolean>) : {},
          knowledge_others: wantsWebsite ? others : {},
          knowledge_other: null,
          features: wantsWebsite ? (features as Record<string, boolean>) : {},
          features_other: wantsWebsite && featuresOtherOn ? featuresOther.trim() || "Sin especificar" : null,
          // Solo viajan a `answers` del panel central (submissions no tiene estas columnas y el validador las descarta).
          payment_other: wantsWebsite && paymentOtherOn ? paymentOther.trim() || "Sin especificar" : null,
          ai_other: wantsWebsite && aiOtherOn ? aiOther.trim() || "Sin especificar" : null,
          sii_invoice_handling: wantsAutomation ? siiHandling || null : null,
          bank_reconciliation: wantsAutomation ? bankRecon || null : null,
          bottlenecks: wantsAutomation ? (bottlenecks as Record<string, boolean>) : {},
          bottlenecks_other: wantsAutomation && bottlenecksOtherOn ? bottlenecksOther.trim() || "Sin especificar" : null,
      };

      // 1) Backend propio de contadores (Lovable Cloud): lo usa su portal de consultor antiguo.
      await submit({ data });

      // 2) Panel central: mismo envío que las demás encuestas (tabla `leads` del proyecto principal).
      //    `answers` conserva los mismos campos planos que antes copiaba el trigger 002, que el panel ya sabe leer.
      submitLead({
        sector: "contadores",
        source: "propuestech-chile",
        contact_name: data.contact_name,
        company_name: data.firm_name,
        email: data.email,
        phone: data.phone ?? undefined,
        wants_website: data.wants_website,
        wants_automation: data.wants_automation,
        answers: data,
      });
      setDone(true);
    } catch (e: any) {
      toast.error(e?.message || "Error al enviar");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="surface-grid min-h-screen bg-background">
        <Toaster />
        <SurveyHeader
          icon={<Sparkles className="size-5" />}
          title="Consultoría Tecnológica"
          subtitle="Para Contadores en Chile"
        />
        <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
          <div className="rounded-xl border border-border bg-card p-8 text-center shadow-sm">
            <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
            <h2 className="mt-4 text-xl font-semibold text-foreground">Diagnóstico recibido</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Gracias, {contact.contact_name}. Prepararemos el diagnóstico tecnológico de{" "}
              {business.firm_name || "su estudio"} y le enviaremos la propuesta a {contact.email} en 48 horas hábiles.
            </p>
            <Button className="mt-6" onClick={() => window.location.reload()}>
              Volver
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="surface-grid min-h-screen bg-background">
      <Toaster />
      <SurveyHeader
        icon={<Sparkles className="size-5" />}
        title="Consultoría Tecnológica"
        subtitle="Para Contadores en Chile"
      />

      <main className="max-w-3xl mx-auto px-4 py-8 md:py-12">
        <SurveyHero
          title="Diagnóstico tecnológico de su estudio"
          subtitle={heroSubtitle(steps.length, "estudio contable")}
        />
        <div className="mb-8" />

        <Card className="p-6 md:p-8">
          <div className="mb-6">
            <SurveyStepper steps={steps.map((k) => LABELS[k])} current={stepIdx} />
          </div>

          {currentStep === "contact" && (
            <section className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold">Datos de contacto</h2>
                <p className="text-sm text-muted-foreground">Usaremos estos datos para enviarle la propuesta comercial.</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Nombre completo *">
                  <Input value={contact.contact_name} onChange={(e) => setContact({ ...contact, contact_name: e.target.value })} />
                </Field>
                <Field label="Email *">
                  <Input type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
                </Field>
                <Field label="Teléfono de contacto">
                  <Input value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} placeholder="+56 9 ..." />
                </Field>
              </div>
            </section>
          )}

          {currentStep === "business" && (
            <section className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold">Datos del negocio</h2>
                <p className="text-sm text-muted-foreground">Nos ayudan a construir el perfil de marca y el alcance del proyecto.</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Nombre del estudio contable *">
                  <Input
                    value={business.firm_name}
                    onChange={(e) => setBusiness({ ...business, firm_name: e.target.value })}
                    placeholder="Estudio Contable Providencia"
                  />
                </Field>
                <Field label="Razón social">
                  <Input
                    value={business.razon_social}
                    onChange={(e) => setBusiness({ ...business, razon_social: e.target.value })}
                    placeholder="Estudio Contable Providencia SpA"
                  />
                </Field>
                <Field label="Dirección">
                  <Input
                    value={business.office_address}
                    onChange={(e) => setBusiness({ ...business, office_address: e.target.value })}
                    placeholder="Av. Providencia 1234, Santiago"
                  />
                </Field>
                <Field label="Teléfono empresa">
                  <Input value={business.business_phone} onChange={(e) => setBusiness({ ...business, business_phone: e.target.value })} placeholder="+56 2 2345 6789" />
                </Field>
                <Field label="Horario de atención">
                  <Input value={business.business_hours} onChange={(e) => setBusiness({ ...business, business_hours: e.target.value })} placeholder="L-V 9:00–18:00" />
                </Field>
              </div>
              <Field label="Propuesta de valor del cliente">
                <Textarea
                  rows={3}
                  value={business.value_proposition}
                  onChange={(e) => setBusiness({ ...business, value_proposition: e.target.value })}
                  placeholder="Describa qué hace único a este estudio contable…"
                />
              </Field>
              <Field label="Público objetivo (seleccione uno o varios)">
                <div className="grid sm:grid-cols-3 gap-2">
                  {AUDIENCE_OPTIONS.map((opt) => {
                    const checked = audience.includes(opt);
                    return (
                      <CheckCard key={opt} checked={checked} onToggle={() => toggleAudience(opt, !(checked))} label={opt} />
                    );
                  })}
                </div>
              </Field>
              {audience.includes("Otros") && (
                <Field label="Especifique otros públicos objetivo">
                  <Textarea rows={2} value={audienceOther} onChange={(e) => setAudienceOther(e.target.value)} />
                </Field>
              )}

              <div className="pt-4 border-t space-y-3">
                <div className="text-sm font-semibold">¿Qué alcance quiere solicitar?</div>
                <ScopeToggle
                  icon={<Globe className="size-5" />}
                  title="Solicitar Sitio Web"
                  description="Sitio corporativo completo con páginas core, Google Maps, WhatsApp, formulario, widget de accesibilidad WCAG 2.1 AA y add-ons opcionales."
                  checked={wantsWebsite}
                  onChange={setWantsWebsite}
                />
              </div>
            </section>
          )}

          {currentStep === "web_branding" && (
            <section className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold">Sitio Web & Branding</h2>
                <p className="text-sm text-muted-foreground">Base técnica y estilo visual del nuevo sitio.</p>
              </div>
              <Field label="¿Tiene dominio registrado?">
                <OptionPicker
                  options={["Sí", "No"]}
                  value={website.has_domain === "yes" ? "Sí" : website.has_domain === "no" ? "No" : ""}
                  onChange={(v) => setWebsite({ ...website, has_domain: v === "Sí" ? "yes" : "no" })}
                />
              </Field>
              {website.has_domain === "yes" && (
                <Field label="Nombre del dominio">
                  <Input value={website.domain_name} onChange={(e) => setWebsite({ ...website, domain_name: e.target.value })} placeholder="miestudio.cl" />
                </Field>
              )}
              <Field label="Cuentas de correo corporativas actuales o requeridas">
                <Textarea rows={2} value={website.email_accounts} onChange={(e) => setWebsite({ ...website, email_accounts: e.target.value })} placeholder="contacto@…, admin@…" />
              </Field>
              <div className="grid gap-4">
                <Field label="Tono de marca">
                  <OptionPicker options={BRAND_TONES} value={website.brand_tone} onChange={(v) => setWebsite({ ...website, brand_tone: v })} />
                </Field>
                <Field label="Preferencia de colores / paleta">
                  <OptionPicker options={PALETTE_PRESETS} value={website.color_preferences} onChange={(v) => setWebsite({ ...website, color_preferences: v })} custom={PALETTE_CUSTOM_LABEL} />
                </Field>
              </div>
            </section>
          )}

          {currentStep === "web_specialties" && (
            <section className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold">Especialidades por categoría</h2>
                <p className="text-sm text-muted-foreground">Áreas que se comunicarán como contenido dentro del sitio. Cada categoría permite agregar otras.</p>
              </div>
              {KNOWLEDGE_CATEGORIES.map((cat) => (
                <div key={cat.key} className="rounded-xl border p-4">
                  <h3 className="font-semibold text-sm mb-3 text-primary">{cat.label}</h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {Object.entries(cat.options).map(([optKey, label]) => {
                      const key = `${cat.key}__${optKey}`;
                      const checked = !!knowledge[key];
                      return (
                        <CheckCard key={key} checked={checked} onToggle={() => setKnowledge({ ...knowledge, [key]: !(checked) })} label={label} />
                      );
                    })}
                    <CheckCard checked={!!knowledgeOthersOn[cat.key]} onToggle={() => setKnowledgeOthersOn({ ...knowledgeOthersOn, [cat.key]: !(!!knowledgeOthersOn[cat.key]) })} label="Otros" />
                    {knowledgeOthersOn[cat.key] && (
                      <Textarea
                        className="sm:col-span-2"
                        rows={2}
                        placeholder={`Especifique otras áreas de ${cat.label.toLowerCase()}…`}
                        value={knowledgeOthers[cat.key] || ""}
                        onChange={(e) => setKnowledgeOthers({ ...knowledgeOthers, [cat.key]: e.target.value })}
                      />
                    )}
                  </div>
                </div>
              ))}
            </section>
          )}

          {currentStep === "web_features" && (
            <section className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold">Funcionalidades avanzadas, Pagos & IA</h2>
                <p className="text-sm text-muted-foreground">
                  Formulario de contacto, WhatsApp, Google Maps y widget de accesibilidad ya vienen <strong>incluidos en el sitio base</strong>.
                  Aquí marque add-ons avanzados y la pasarela de pagos principal.
                </p>
              </div>
              <FeatureGroup
                title="Add-ons del sitio"
                keys={["booking", "portal", "fee_calc", "tax_calc", "newsletter"]}
                state={features}
                setState={setFeatures}
                other={{ on: featuresOtherOn, setOn: setFeaturesOtherOn, text: featuresOther, setText: setFeaturesOther, placeholder: "Describa otros add-ons o integraciones…" }}
              />
              <FeatureGroup
                title="Pasarela de pagos principal (se cobra una sola)"
                keys={PAYMENT_FEATURE_KEYS}
                state={features}
                setState={setFeatures}
                hint="Se implementa una integración productiva; las demás quedan documentadas como fallback."
                other={{ on: paymentOtherOn, setOn: setPaymentOtherOn, text: paymentOther, setText: setPaymentOther, placeholder: "Indique qué otra pasarela de pagos necesita…" }}
              />
              <FeatureGroup
                title="Módulos de IA"
                keys={AI_FEATURE_KEYS}
                state={features}
                setState={setFeatures}
                other={{ on: aiOtherOn, setOn: setAiOtherOn, text: aiOther, setText: setAiOther, placeholder: "Describa qué otro módulo de IA necesita…" }}
              />
            </section>
          )}

          {currentStep === "automation_gate" && (
            <section className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold">Automatización operativa</h2>
                <p className="text-sm text-muted-foreground">
                  Además del sitio, ¿quiere incluir un roadmap de automatización operativa (SII, conciliación bancaria, remuneraciones, RPA)?
                </p>
              </div>
              <ScopeToggle
                icon={<Cog className="w-5 h-5" />}
                title="Solicitar Automatización Operativa"
                description="Diagnóstico de cuellos de botella y roadmap modular por fases: SII, Fintoc/Belvo, ERP, Previred, OCR."
                checked={wantsAutomation}
                onChange={setWantsAutomation}
              />
              {!wantsAutomation && (
                <p className="text-xs text-muted-foreground">
                  Si lo deja desactivado, la propuesta se enfocará únicamente en el sitio web{wantsWebsite ? "" : " (o quedará sin alcance si tampoco solicitó sitio)"}.
                </p>
              )}
              {wantsAutomation && (
                <div className="space-y-6 pt-2">
                  <p className="text-sm text-muted-foreground">Cuéntenos primero cómo trabajan hoy, luego marque los procesos que consumen más tiempo.</p>
                  <div className="rounded-xl border p-4 space-y-4 bg-secondary/30">
                    <Field label="¿Cómo agregan las facturas / boletas de sus clientes?">
                      <Textarea
                        rows={3}
                        value={siiHandling}
                        onChange={(e) => setSiiHandling(e.target.value)}
                        placeholder="Ej: Cada lunes descargamos PDFs del SII y los copiamos a Excel…"
                      />
                    </Field>
                    <Field label="¿Cómo concilian cartolas bancarias?">
                      <Textarea
                        rows={3}
                        value={bankRecon}
                        onChange={(e) => setBankRecon(e.target.value)}
                        placeholder="Ej: Exportamos del banco a Excel y cruzamos manualmente…"
                      />
                    </Field>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {Object.entries(BOTTLENECK_LABELS).map(([key, label]) => {
                      const checked = !!bottlenecks[key];
                      return (
                        <CheckCard key={key} checked={checked} onToggle={() => setBottlenecks({ ...bottlenecks, [key]: !(checked) })} label={label} />
                      );
                    })}
                    <CheckCard checked={bottlenecksOtherOn} onToggle={() => setBottlenecksOtherOn(!(bottlenecksOtherOn))} label="Otros" />
                    {bottlenecksOtherOn && (
                      <Textarea
                        className="sm:col-span-2"
                        rows={3}
                        value={bottlenecksOther}
                        onChange={(e) => setBottlenecksOther(e.target.value)}
                        placeholder="Describa otro proceso que le consume tiempo…"
                      />
                    )}
                  </div>
                </div>
              )}
            </section>
          )}

          <div className="flex items-center justify-between mt-8 pt-6 border-t">
            <Button variant="ghost" disabled={stepIdx === 0} onClick={() => setStepIdx((s) => Math.max(0, s - 1))}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Atrás
            </Button>
            {!isLast ? (
              <Button onClick={next}>Continuar <ArrowRight className="w-4 h-4 ml-2" /></Button>
            ) : (
              <Button size="lg" onClick={handleSubmit} disabled={loading} className="bg-primary">
                {loading ? "Enviando..." : "Solicitar Diagnóstico y Propuesta"}
              </Button>
            )}
          </div>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Sus datos se procesan bajo Ley 19.628. No compartimos información con terceros.
        </p>
      </main>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm">{label}</Label>
      {children}
    </div>
  );
}

function ScopeToggle({
  icon, title, description, checked, onChange,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return <ToggleRow icon={icon} title={title} subtitle={description} checked={checked} onChange={onChange} />;
}

function FeatureGroup({
  title, keys, state, setState, hint, other,
}: {
  title: string;
  keys: string[];
  state: Features;
  setState: (v: Features) => void;
  hint?: string;
  other?: { on: boolean; setOn: (v: boolean) => void; text: string; setText: (v: string) => void; placeholder: string };
}) {
  return (
    <div className="space-y-2">
      <div>
        <h3 className="text-sm font-semibold text-primary">{title}</h3>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {keys.map((k) => {
          const checked = !!state[k];
          return (
            <CheckCard key={k} checked={checked} onToggle={() => setState({ ...state, [k]: !(checked) })} label={FEATURE_LABELS[k]} />
          );
        })}
        {other && <CheckCard checked={other.on} onToggle={() => other.setOn(!other.on)} label="Otros" />}
        {other?.on && (
          <Textarea
            className="sm:col-span-2"
            rows={2}
            value={other.text}
            onChange={(e) => other.setText(e.target.value)}
            placeholder={other.placeholder}
          />
        )}
      </div>
    </div>
  );
}
