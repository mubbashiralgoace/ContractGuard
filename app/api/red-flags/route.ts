import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch {
              // ignore when called from Server Component
            }
          },
        },
      }
    );

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ redFlags: [] });
    }

    const userId = user.id;

    // Fetch red flags joined with contract info for this user
    const { data, error } = await supabase
      .from("red_flags")
      .select(`*, contracts!inner(id, file_name, contract_type, user_id)`)
      .eq("contracts.user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching red flags:", error);
      return NextResponse.json({ redFlags: [] }, { status: 500 });
    }

    const redFlags = (data || []).map((r: any) => ({
      id: r.id,
      contractId: r.contract_id,
      contractName: r.contracts?.file_name || "",
      contractType: r.contracts?.contract_type || "other",
      category: r.category || "General",
      severity: r.severity || "low",
      title: r.title || "",
      description: r.description || "",
      clause: r.clause || "",
      recommendation: r.recommendation || "",
      riskLevel: r.risk_level || "",
      foundAt: r.created_at || r.found_at || new Date().toISOString(),
    }));

    return NextResponse.json({ redFlags });
  } catch (err) {
    console.error("red-flags API error:", err);
    return NextResponse.json({ redFlags: [] }, { status: 500 });
  }
}
