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
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { submitClientForm } from "@/lib/submissions.functions";
import { KNOWLEDGE_LABELS, BOTTLENECK_LABELS, FEATURE_LABELS, type Knowledge, type Bottlenecks, type Features } from "@/lib/proposal";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Diagnóstico Tecnológico para Contadores | Chile" },
      { name: "description", content: "Descubra qué automatizaciones e integraciones tecnológicas pueden acelerar su estudio contable en Chile. Diagnóstico gratuito y propuesta personalizada en 48 horas." },
      { property: "og:title", content: "Diagnóstico Tecnológico para Contadores en Chile" },
      { property: "og:description", content: "Automatice SII, F29, remuneraciones y más. Diagnóstico gratuito y propuesta personalizada." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WizardPage,
});

const STEPS = ["Perfil", "Especialidades", "Cuellos de botella", "Sitio & IA"];

function WizardPage() {
  const navigate = useNavigate();
  const submit = useServerFn(submitClientForm);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const [profile, setProfile] = useState({
    contact_name: "",
    firm_name: "",
    email: "",
    phone: "",
    target_audience: "",
  });
  const [knowledge, setKnowledge] = useState<Knowledge>({});
  const [bottlenecks, setBottlenecks] = useState<Bottlenecks>({});
  const [features, setFeatures] = useState<Features>({});

  const progress = ((step + 1) / STEPS.length) * 100;

  function next() {
    if (step === 0) {
      if (!profile.contact_name || !profile.firm_name || !profile.email) {
        toast.error("Complete nombre, firma y email.");
        return;
      }
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }

  async function handleSubmit() {
    setLoading(true);
    try {
      await submit({
        data: {
          ...profile,
          phone: profile.phone || null,
          target_audience: profile.target_audience || null,
          knowledge: knowledge as Record<string, boolean>,
          bottlenecks: bottlenecks as Record<string, boolean>,
          features: features as Record<string, boolean>,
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
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Perfil y Contacto</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Nombre completo *">
                  <Input value={profile.contact_name} onChange={(e) => setProfile({ ...profile, contact_name: e.target.value })} />
                </Field>
                <Field label="Nombre de la firma *">
                  <Input value={profile.firm_name} onChange={(e) => setProfile({ ...profile, firm_name: e.target.value })} />
                </Field>
                <Field label="Email *">
                  <Input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                </Field>
                <Field label="Teléfono">
                  <Input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="+56 9 ..." />
                </Field>
              </div>
              <Field label="Público objetivo chileno (ej: PYMEs de retail, startups tech, personas naturales…)">
                <Textarea rows={3} value={profile.target_audience} onChange={(e) => setProfile({ ...profile, target_audience: e.target.value })} />
              </Field>
            </div>
          )}

          {step === 1 && (
            <StepChecks
              title="Conocimiento Especializado"
              subtitle="Seleccione las áreas donde su equipo tiene experiencia."
              options={KNOWLEDGE_LABELS}
              state={knowledge}
              setState={setKnowledge}
            />
          )}

          {step === 2 && (
            <StepChecks
              title="Cuellos de Botella Operacionales"
              subtitle="¿Cuáles de estos procesos consumen más tiempo hoy?"
              options={BOTTLENECK_LABELS}
              state={bottlenecks}
              setState={setBottlenecks}
            />
          )}

          {step === 3 && (
            <StepChecks
              title="Sitio Web & Módulos IA Deseados"
              subtitle="Marque las funcionalidades que le interesan explorar."
              options={FEATURE_LABELS}
              state={features}
              setState={setFeatures}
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
}: {
  title: string;
  subtitle: string;
  options: Record<string, string>;
  state: T;
  setState: (v: T) => void;
}) {
  return (
    <div>
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground mb-4">{subtitle}</p>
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
      </div>
    </div>
  );
}
