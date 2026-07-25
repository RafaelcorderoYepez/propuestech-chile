import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { submitClientForm } from "@/lib/submissions.functions";
import {
  KNOWLEDGE_CATEGORIES,
  BOTTLENECK_LABELS,
  FEATURE_LABELS,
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

const STEPS = ["Perfil", "Especialidades", "Cuellos de botella", "Sitio & IA"];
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

function WizardPage() {
  const navigate = useNavigate();
  const submit = useServerFn(submitClientForm);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  // 1.1 Contact
  const [contact, setContact] = useState({ contact_name: "", email: "", phone: "" });
  // 1.2 Business
  const [business, setBusiness] = useState({
    firm_name: "",
    value_proposition: "",
    office_address: "",
    business_phone: "",
    business_hours: "",
  });
  const [audience, setAudience] = useState<string[]>([]);
  const [audienceOther, setAudienceOther] = useState("");
  // 1.3 Website & branding
  const [website, setWebsite] = useState({
    has_domain: "" as "" | "yes" | "no",
    domain_name: "",
    email_accounts: "",
    brand_tone: "",
    color_preferences: "",
  });

  // Step 2 — categorized
  const [knowledge, setKnowledge] = useState<Knowledge>({});
  const [knowledgeOthersOn, setKnowledgeOthersOn] = useState<Record<string, boolean>>({});
  const [knowledgeOthers, setKnowledgeOthers] = useState<Record<string, string>>({});

  // Step 3
  const [siiHandling, setSiiHandling] = useState("");
  const [bankRecon, setBankRecon] = useState("");
  const [bottlenecks, setBottlenecks] = useState<Bottlenecks>({});
  const [bottlenecksOtherOn, setBottlenecksOtherOn] = useState(false);
  const [bottlenecksOther, setBottlenecksOther] = useState("");

  // Step 4
  const [features, setFeatures] = useState<Features>({});
  const [featuresOtherOn, setFeaturesOtherOn] = useState(false);
  const [featuresOther, setFeaturesOther] = useState("");

  const progress = ((step + 1) / STEPS.length) * 100;

  function next() {
    if (step === 0) {
      if (!contact.contact_name || !contact.email) {
        toast.error("Complete nombre y email de contacto.");
        return;
      }
      if (!business.firm_name) {
        toast.error("Ingrese el nombre de la empresa / firma.");
        return;
      }
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }

  function toggleAudience(opt: string, checked: boolean) {
    setAudience((prev) => (checked ? [...prev, opt] : prev.filter((x) => x !== opt)));
  }

  async function handleSubmit() {
    setLoading(true);
    try {
      // Only send others text for categories where checkbox is on
      const others: Record<string, string> = {};
      Object.entries(knowledgeOthersOn).forEach(([cat, on]) => {
        if (on && knowledgeOthers[cat]?.trim()) others[cat] = knowledgeOthers[cat].trim();
      });

      await submit({
        data: {
          contact_name: contact.contact_name,
          email: contact.email,
          phone: contact.phone || null,
          firm_name: business.firm_name,
          value_proposition: business.value_proposition || null,
          office_address: business.office_address || null,
          business_phone: business.business_phone || null,
          business_hours: business.business_hours || null,
          audience,
          audience_other: audience.includes("Otros") ? audienceOther || null : null,
          target_audience: null,
          has_domain: website.has_domain === "yes" ? true : website.has_domain === "no" ? false : null,
          domain_name: website.domain_name || null,
          email_accounts: website.email_accounts || null,
          brand_tone: website.brand_tone || null,
          color_preferences: website.color_preferences || null,
          knowledge: knowledge as Record<string, boolean>,
          knowledge_others: others,
          knowledge_other: null,
          sii_invoice_handling: siiHandling || null,
          bank_reconciliation: bankRecon || null,
          bottlenecks: bottlenecks as Record<string, boolean>,
          bottlenecks_other: bottlenecksOtherOn ? bottlenecksOther || null : null,
          features: features as Record<string, boolean>,
          features_other: featuresOtherOn ? featuresOther || null : null,
        },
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
      <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-background via-accent/30 to-background">
        <Toaster />
        <Card className="max-w-lg w-full p-10 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-success/15 text-success grid place-items-center mb-6">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold mb-3">¡Diagnóstico recibido!</h1>
          <p className="text-muted-foreground mb-6">
            Hemos recibido su solicitud. Un consultor revisará sus respuestas y le enviará una propuesta personalizada por email en las próximas 48 horas hábiles.
          </p>
          <Button onClick={() => navigate({ to: "/" })} variant="outline">Enviar otra solicitud</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/30 to-background">
      <Toaster />
      <header className="border-b bg-background/60 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground grid place-items-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold truncate">Consultoría Tecnológica</div>
              <div className="text-xs text-muted-foreground truncate">Para Contadores en Chile</div>
            </div>
          </div>
          <Link to="/auth" className="text-xs text-muted-foreground hover:text-foreground">Admin</Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 md:py-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
            Diagnóstico Gratuito de Automatización
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Responda 4 pasos y reciba una propuesta a medida para modernizar su estudio contable, incluyendo sitio web, integraciones SII y módulos de IA.
          </p>
        </div>

        <Card className="p-6 md:p-8">
          <div className="mb-6">
            <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
              <span>Paso {step + 1} de {STEPS.length}</span>
              <span className="font-medium text-foreground">{STEPS[step]}</span>
            </div>
            <Progress value={progress} />
          </div>

          {step === 0 && (
            <div className="space-y-8">
              {/* 1.1 */}
              <section className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold">1.1 Datos de contacto</h2>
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

              {/* 1.2 */}
              <section className="space-y-4 pt-2 border-t">
                <div>
                  <h2 className="text-xl font-semibold">1.2 Datos del negocio</h2>
                  <p className="text-sm text-muted-foreground">Nos ayudan a construir el perfil de marca y el PRD del sitio.</p>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <Field label="Nombre de la empresa / firma *">
                    <Input value={business.firm_name} onChange={(e) => setBusiness({ ...business, firm_name: e.target.value })} />
                  </Field>
                  <Field label="Dirección de la oficina">
                    <Input value={business.office_address} onChange={(e) => setBusiness({ ...business, office_address: e.target.value })} />
                  </Field>
                  <Field label="Teléfono de la empresa">
                    <Input value={business.business_phone} onChange={(e) => setBusiness({ ...business, business_phone: e.target.value })} placeholder="+56 2 ..." />
                  </Field>
                  <Field label="Horario de trabajo / atención">
                    <Input value={business.business_hours} onChange={(e) => setBusiness({ ...business, business_hours: e.target.value })} placeholder="L-V 9:00–18:00" />
                  </Field>
                </div>
                <Field label="Propuesta de valor del cliente">
                  <Textarea
                    rows={3}
                    value={business.value_proposition}
                    onChange={(e) => setBusiness({ ...business, value_proposition: e.target.value })}
                    placeholder="Describa qué hace único a este estudio contable (especialización, experiencia, diferenciales, etc.)"
                  />
                </Field>
                <Field label="Público objetivo (seleccione uno o varios)">
                  <div className="grid sm:grid-cols-2 gap-2">
                    {AUDIENCE_OPTIONS.map((opt) => {
                      const checked = audience.includes(opt);
                      return (
                        <label
                          key={opt}
                          className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                            checked ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                          }`}
                        >
                          <Checkbox checked={checked} onCheckedChange={(v) => toggleAudience(opt, !!v)} />
                          <span className="text-sm font-medium">{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </Field>
                {audience.includes("Otros") && (
                  <Field label="Especifique otros públicos objetivo">
                    <Textarea rows={2} value={audienceOther} onChange={(e) => setAudienceOther(e.target.value)} placeholder="Ej: cooperativas agrícolas, holdings familiares…" />
                  </Field>
                )}
              </section>

              {/* 1.3 */}
              <section className="space-y-4 pt-2 border-t">
                <div>
                  <h2 className="text-xl font-semibold">1.3 Datos del sitio web y branding</h2>
                  <p className="text-sm text-muted-foreground">Base técnica y estilo visual para el nuevo sitio.</p>
                </div>
                <Field label="¿Tiene dominio registrado?">
                  <RadioGroup
                    value={website.has_domain}
                    onValueChange={(v) => setWebsite({ ...website, has_domain: v as "yes" | "no" })}
                    className="flex gap-6"
                  >
                    <label className="flex items-center gap-2 cursor-pointer">
                      <RadioGroupItem value="yes" id="dom-yes" />
                      <span className="text-sm">Sí</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <RadioGroupItem value="no" id="dom-no" />
                      <span className="text-sm">No</span>
                    </label>
                  </RadioGroup>
                </Field>
                {website.has_domain === "yes" && (
                  <Field label="Nombre del dominio">
                    <Input value={website.domain_name} onChange={(e) => setWebsite({ ...website, domain_name: e.target.value })} placeholder="miestudio.cl" />
                  </Field>
                )}
                <Field label="Cuentas de correo corporativas actuales o requeridas">
                  <Textarea rows={2} value={website.email_accounts} onChange={(e) => setWebsite({ ...website, email_accounts: e.target.value })} placeholder="contacto@…, admin@…" />
                </Field>
                <div className="grid md:grid-cols-2 gap-4">
                  <Field label="Tono de marca">
                    <Select value={website.brand_tone} onValueChange={(v) => setWebsite({ ...website, brand_tone: v })}>
                      <SelectTrigger><SelectValue placeholder="Seleccione un tono" /></SelectTrigger>
                      <SelectContent>
                        {BRAND_TONES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Preferencia de colores / paleta de marca">
                    <Input
                      value={website.color_preferences}
                      onChange={(e) => setWebsite({ ...website, color_preferences: e.target.value })}
                      placeholder="Ej: Azul corporativo y gris, verde menta"
                    />
                  </Field>
                </div>
              </section>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold">Especialidades y Alcance Regulatorio</h2>
                <p className="text-sm text-muted-foreground">Seleccione todas las áreas donde su equipo tiene experiencia. Cada categoría permite agregar otras al final.</p>
              </div>
              {KNOWLEDGE_CATEGORIES.map((cat) => (
                <div key={cat.key} className="rounded-xl border p-4">
                  <h3 className="font-semibold text-sm mb-3 text-primary">{cat.label}</h3>
                  <div className="grid gap-2">
                    {Object.entries(cat.options).map(([optKey, label]) => {
                      const key = `${cat.key}__${optKey}`;
                      const checked = !!knowledge[key];
                      return (
                        <label
                          key={key}
                          className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                            checked ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                          }`}
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(v) => setKnowledge({ ...knowledge, [key]: !!v })}
                            className="mt-0.5"
                          />
                          <span className="text-sm leading-snug">{label}</span>
                        </label>
                      );
                    })}
                    <label
                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                        knowledgeOthersOn[cat.key] ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                      }`}
                    >
                      <Checkbox
                        checked={!!knowledgeOthersOn[cat.key]}
                        onCheckedChange={(v) => setKnowledgeOthersOn({ ...knowledgeOthersOn, [cat.key]: !!v })}
                        className="mt-0.5"
                      />
                      <span className="text-sm leading-snug">Otros</span>
                    </label>
                    {knowledgeOthersOn[cat.key] && (
                      <Textarea
                        rows={2}
                        placeholder={`Especifique otras áreas de ${cat.label.toLowerCase()}…`}
                        value={knowledgeOthers[cat.key] || ""}
                        onChange={(e) => setKnowledgeOthers({ ...knowledgeOthers, [cat.key]: e.target.value })}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold">Cuellos de Botella Operacionales</h2>
                <p className="text-sm text-muted-foreground">Cuéntenos primero cómo trabajan hoy, luego marque los procesos que consumen más tiempo.</p>
              </div>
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
              <StepChecks
                title=""
                subtitle=""
                options={BOTTLENECK_LABELS}
                state={bottlenecks}
                setState={setBottlenecks}
                otherOn={bottlenecksOtherOn}
                setOtherOn={setBottlenecksOtherOn}
                otherText={bottlenecksOther}
                setOtherText={setBottlenecksOther}
                otherPlaceholder="Describa otro proceso que le consume tiempo…"
              />
            </div>
          )}

          {step === 3 && (
            <StepChecks
              title="Sitio Web, Pagos y Módulos IA"
              subtitle="Marque las funcionalidades, pasarelas de pago y módulos de IA que le interesan explorar."
              options={FEATURE_LABELS}
              state={features}
              setState={setFeatures}
              otherOn={featuresOtherOn}
              setOtherOn={setFeaturesOtherOn}
              otherText={featuresOther}
              setOtherText={setFeaturesOther}
              otherPlaceholder="Describa otras integraciones o features que le interesen…"
            />
          )}

          <div className="flex items-center justify-between mt-8 pt-6 border-t">
            <Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Atrás
            </Button>
            {step < STEPS.length - 1 ? (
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

function StepChecks<T extends Record<string, boolean>>({
  title, subtitle, options, state, setState,
  otherOn, setOtherOn, otherText, setOtherText, otherPlaceholder,
}: {
  title: string;
  subtitle: string;
  options: Record<string, string>;
  state: T;
  setState: (v: T) => void;
  otherOn: boolean;
  setOtherOn: (v: boolean) => void;
  otherText: string;
  setOtherText: (v: string) => void;
  otherPlaceholder?: string;
}) {
  return (
    <div>
      {title && <h2 className="text-xl font-semibold">{title}</h2>}
      {subtitle && <p className="text-sm text-muted-foreground mb-4">{subtitle}</p>}
      <div className="grid gap-2">
        {Object.entries(options).map(([key, label]) => {
          const checked = !!state[key as keyof T];
          return (
            <label
              key={key}
              className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-all ${
                checked ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
              }`}
            >
              <Checkbox
                checked={checked}
                onCheckedChange={(v) => setState({ ...state, [key]: !!v } as T)}
                className="mt-0.5"
              />
              <span className="text-sm font-medium leading-snug">{label}</span>
            </label>
          );
        })}

        <label
          className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-all ${
            otherOn ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
          }`}
        >
          <Checkbox checked={otherOn} onCheckedChange={(v) => setOtherOn(!!v)} className="mt-0.5" />
          <span className="text-sm font-medium leading-snug">Otros</span>
        </label>

        {otherOn && (
          <Textarea
            rows={3}
            className="mt-2"
            value={otherText}
            onChange={(e) => setOtherText(e.target.value)}
            placeholder={otherPlaceholder || "Describa aquí…"}
          />
        )}
      </div>
    </div>
  );
}
