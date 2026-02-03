import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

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
              // The `setAll` method was called from a Server Component.
              // This can be ignored if you have middleware refreshing
              // user sessions.
            }
          },
        },
      }
    );

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      // Return default stats for non-authenticated users
      return NextResponse.json({
        stats: {
          totalContracts: 0,
          totalRedFlags: 0,
          criticalIssues: 0,
          avgRiskScore: 0,
          redFlagsBySeverity: {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
          },
          contractsByType: {
            employment: 0,
            rental: 0,
            sale: 0,
            service: 0,
            loan: 0,
            partnership: 0,
            nda: 0,
            other: 0,
          },
          recentActivity: 0,
        },
      });
    }

    const userId = user.id;

    // Get total contracts count
    const { count: totalContracts, error: contractsError } = await supabase
      .from('contracts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (contractsError) {
      console.error('Error fetching contracts count:', contractsError);
    }

    // Get red flags count by severity
    const { data: redFlagsData, error: redFlagsError } = await supabase
      .from('red_flags')
      .select(`
        severity,
        contract_id,
        contracts!inner (
          user_id
        )
      `)
      .eq('contracts.user_id', userId);

    if (redFlagsError) {
      console.error('Error fetching red flags:', redFlagsError);
    }

    // Count red flags by severity
    const redFlagsBySeverity: Record<string, number> = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };

    if (redFlagsData) {
      redFlagsData.forEach((flag: any) => {
        if (flag.severity in redFlagsBySeverity) {
          redFlagsBySeverity[flag.severity]++;
        }
      });
    }

    const totalRedFlags = redFlagsData?.length || 0;
    const criticalIssues = redFlagsBySeverity.critical || 0;

    // Get contracts by type
    const { data: contractsByTypeData, error: typeError } = await supabase
      .from('contracts')
      .select('contract_type')
      .eq('user_id', userId);

    if (typeError) {
      console.error('Error fetching contract types:', typeError);
    }

    const contractTypeStats: Record<string, number> = {
      employment: 0,
      rental: 0,
      sale: 0,
      service: 0,
      loan: 0,
      partnership: 0,
      nda: 0,
      other: 0,
    };

    if (contractsByTypeData) {
      contractsByTypeData.forEach((contract: any) => {
        const type = contract.contract_type || 'other';
        if (type in contractTypeStats) {
          contractTypeStats[type]++;
        } else {
          contractTypeStats.other++;
        }
      });
    }

    // Get recent activity (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: recentContracts, error: recentError } = await supabase
      .from('contracts')
      .select('created_at, risk_score')
      .eq('user_id', userId)
      .gte('created_at', thirtyDaysAgo.toISOString())
      .order('created_at', { ascending: true });

    if (recentError) {
      console.error('Error fetching recent contracts:', recentError);
    }

    // Calculate average risk score
    const validRiskScores = recentContracts?.filter(c => c.risk_score !== null) || [];
    const avgRiskScore = validRiskScores.length > 0
      ? Math.round(
          validRiskScores.reduce((sum, c) => sum + (c.risk_score || 0), 0) / validRiskScores.length
        )
      : 0;

    const stats = {
      totalContracts: totalContracts || 0,
      totalRedFlags,
      criticalIssues,
      avgRiskScore,
      redFlagsBySeverity,
      contractsByType: contractTypeStats,
      recentActivity: recentContracts?.length || 0,
    };

    return NextResponse.json({ stats });
  } catch (error) {
    console.error('Dashboard stats API error:', error);
    return NextResponse.json(
      {
        stats: {
          totalContracts: 0,
          totalRedFlags: 0,
          criticalIssues: 0,
          avgRiskScore: 0,
          redFlagsBySeverity: { critical: 0, high: 0, medium: 0, low: 0 },
          contractsByType: {
            employment: 0,
            rental: 0,
            sale: 0,
            service: 0,
            loan: 0,
            partnership: 0,
            nda: 0,
            other: 0,
          },
          recentActivity: 0,
        },
      },
      { status: 200 }
    );
  }
}