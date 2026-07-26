import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import type { Adjustments, Bottlenecks, Features, Knowledge } from "./proposal";

const submitSchema = z.object({
  // Scope flags
  wants_website: z.boolean().default(true),
  wants_automation: z.boolean().default(false),

  // Contact
  contact_name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().nullable(),

  // Business
  firm_name: z.string().trim().min(1).max(160),
  value_proposition: z.string().trim().max(1500).optional().nullable(),
  office_address: z.string().trim().max(300).optional().nullable(),
  business_phone: z.string().trim().max(40).optional().nullable(),
  business_hours: z.string().trim().max(200).optional().nullable(),
  audience: z.array(z.string().max(60)).default([]),
  audience_other: z.string().trim().max(300).optional().nullable(),
  target_audience: z.string().trim().max(300).optional().nullable(),

  // Website & branding
  has_domain: z.boolean().optional().nullable(),
  domain_name: z.string().trim().max(200).optional().nullable(),
  email_accounts: z.string().trim().max(500).optional().nullable(),
  brand_tone: z.string().trim().max(120).optional().nullable(),
  color_preferences: z.string().trim().max(300).optional().nullable(),

  // Specialties
  knowledge: z.record(z.string(), z.boolean()).default({}),
  knowledge_others: z.record(z.string(), z.string()).default({}),
  knowledge_other: z.string().trim().max(600).optional().nullable(),

  // Website features
  features: z.record(z.string(), z.boolean()).default({}),
  features_other: z.string().trim().max(600).optional().nullable(),

  // Automation
  sii_invoice_handling: z.string().trim().max(1500).optional().nullable(),
  bank_reconciliation: z.string().trim().max(1500).optional().nullable(),
  bottlenecks: z.record(z.string(), z.boolean()).default({}),
  bottlenecks_other: z.string().trim().max(600).optional().nullable(),
});

export const submitClientForm = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => submitSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("submissions")
      .insert({
        wants_website: data.wants_website,
        wants_automation: data.wants_automation,
        contact_name: data.contact_name,
        firm_name: data.firm_name,
        email: data.email,
        phone: data.phone ?? null,
        target_audience: data.target_audience ?? null,
        value_proposition: data.value_proposition ?? null,
        office_address: data.office_address ?? null,
        business_phone: data.business_phone ?? null,
        business_hours: data.business_hours ?? null,
        audience: data.audience ?? [],
        audience_other: data.audience_other ?? null,
        has_domain: data.has_domain ?? null,
        domain_name: data.domain_name ?? null,
        email_accounts: data.email_accounts ?? null,
        brand_tone: data.brand_tone ?? null,
        color_preferences: data.color_preferences ?? null,
        knowledge: data.knowledge as Knowledge,
        knowledge_others: data.knowledge_others ?? {},
        knowledge_other: data.knowledge_other ?? null,
        sii_invoice_handling: data.sii_invoice_handling ?? null,
        bank_reconciliation: data.bank_reconciliation ?? null,
        bottlenecks: data.bottlenecks as Bottlenecks,
        bottlenecks_other: data.bottlenecks_other ?? null,
        features: data.features as Features,
        features_other: data.features_other ?? null,
      } as any)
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
    const patch: any = {};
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
