import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { listSubmissions } from "@/lib/submissions.functions";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { LogOut, Sparkles, Users, Mail, CheckCircle2 } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({ meta: [{ title: "Panel Consultor" }, { name: "robots", content: "noindex" }] }),
  component: AdminList,
});

function AdminList() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const list = useServerFn(listSubmissions);
  const { data, isLoading } = useQuery({ queryKey: ["submissions"], queryFn: () => list() });

  const stats = {
    total: data?.length || 0,
    new: data?.filter((s: any) => s.status === "new").length || 0,
    sent: data?.filter((s: any) => s.status === "sent").length || 0,
  };

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/30 to-background">
      <Toaster />
      <header className="border-b bg-background/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-md bg-primary text-primary-foreground grid place-items-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-sm truncate">Panel Consultor</div>
              <div className="text-xs text-muted-foreground truncate">Revisión de diagnósticos</div>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={signOut}>
            <LogOut className="w-4 h-4 mr-2" /> Salir
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 md:py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <StatCard icon={<Users className="w-5 h-5" />} label="Total leads" value={stats.total} />
          <StatCard icon={<Mail className="w-5 h-5" />} label="Nuevos" value={stats.new} accent />
          <StatCard icon={<CheckCircle2 className="w-5 h-5" />} label="Propuestas enviadas" value={stats.sent} />
        </div>

        <Card className="overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h2 className="font-semibold">Diagnósticos Recibidos</h2>
          </div>
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Cargando...</div>
          ) : !data?.length ? (
            <div className="p-12 text-center text-muted-foreground">
              Aún no hay solicitudes. Comparta el enlace del formulario para empezar.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Firma</TableHead>
                    <TableHead>Contacto</TableHead>
                    <TableHead className="hidden md:table-cell">Email</TableHead>
                    <TableHead className="hidden lg:table-cell">Fecha</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((s: any) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.firm_name}</TableCell>
                      <TableCell>{s.contact_name}</TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground">{s.email}</TableCell>
                      <TableCell className="hidden lg:table-cell text-muted-foreground text-xs">
                        {new Date(s.created_at).toLocaleDateString("es-CL")}
                      </TableCell>
                      <TableCell><StatusBadge status={s.status} /></TableCell>
                      <TableCell>
                        <Link to="/admin/$id" params={{ id: s.id }}>
                          <Button size="sm" variant="outline">Revisar</Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: number; accent?: boolean }) {
  return (
    <Card className="p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-lg grid place-items-center shrink-0 ${accent ? "bg-brand text-brand-foreground" : "bg-secondary text-secondary-foreground"}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-xs text-muted-foreground truncate">{label}</div>
      </div>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    new: { label: "Nuevo", cls: "bg-brand/15 text-brand border-brand/30" },
    reviewed: { label: "Revisado", cls: "bg-accent text-accent-foreground border-accent" },
    sent: { label: "Enviado", cls: "bg-success/15 text-success border-success/30" },
  };
  const s = map[status] || map.new;
  return <Badge variant="outline" className={s.cls}>{s.label}</Badge>;
}
