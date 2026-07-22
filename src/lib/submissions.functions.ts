import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import type { Adjustments, Bottlenecks, Features, Knowledge } from "./proposal";

const submitSchema = z.object({
  contact_name: z.string().trim().min(1).max(120),
  firm_name: z.string().trim().min(1).max(160),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().nullable(),
  target_audience: z.string().trim().max(300).optional().nullable(),
  knowledge: z.record(z.string(), z.boolean()).default({}),
  bottlenecks: z.record(z.string(), z.boolean()).default({}),
  features: z.record(z.string(), z.boolean()).default({}),
});

export const submitClientForm = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => submitSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("submissions")
      .insert({
        contact_name: data.contact_name,
        firm_name: data.firm_name,
        email: data.email,
        phone: data.phone ?? null,
        target_audience: data.target_audience ?? null,
        knowledge: data.knowledge as Knowledge,
        bottlenecks: data.bottlenecks as Bottlenecks,
        features: data.features as Features,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id };
  });

async function assertAdmin(ctx: { supabase: any; userId: string }) {
  const { data, error } = await ctx.supabase.rpc("has_role", {
    _user_id: ctx.userId,
    _role: "admin",
  });
  if (error || !data) throw new Error("Forbidden");
}

export const listSubmissions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("submissions")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  });

export const getSubmission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { data: row, error } = await context.supabase
      .from("submissions")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) throw new Error("Not found");
    return row;
  });

export const updateSubmission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: {
    id: string;
    adjustments?: Adjustments;
    admin_notes?: string | null;
    payment_terms?: string | null;
    status?: string;
  }) => d)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const patch: Record<string, unknown> = {};
    if (data.adjustments !== undefined) patch.adjustments = data.adjustments;
    if (data.admin_notes !== undefined) patch.admin_notes = data.admin_notes;
    if (data.payment_terms !== undefined) patch.payment_terms = data.payment_terms;
    if (data.status !== undefined) patch.status = data.status;
    const { error } = await context.supabase
      .from("submissions")
      .update(patch)
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const markProposalSent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase
      .from("submissions")
      .update({ status: "sent", proposal_sent_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
