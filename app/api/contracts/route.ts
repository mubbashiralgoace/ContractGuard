import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const { searchParams } = new URL(request.url);

    // Get current authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) {
      console.error('Auth error in contracts route:', authError);
      return NextResponse.json(
        { error: 'Authentication failed while fetching contracts' },
        { status: 401 }
      );
    }

    if (!user) {
      return NextResponse.json(
        { error: 'You must be logged in to view contracts.' },
        { status: 401 }
      );
    }

    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');
    const status = searchParams.get('status');
    const contractType = searchParams.get('contract_type');

    // Build query
    let query = supabase
      .from('contracts')
      .select(
        `
        *,
        red_flags (
          id,
          category,
          severity,
          title,
          description,
          clause,
          recommendation,
          risk_level
        ),
        recommendations (
          id,
          recommendation,
          priority
        )
      `
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    // Apply filters
    if (status) {
      query = query.eq('status', status);
    }
    if (contractType) {
      query = query.eq('contract_type', contractType);
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1);

    const { data: contracts, error } = await query;

    if (error) {
      console.error('Error fetching contracts:', error);
      return NextResponse.json({ error: 'Failed to fetch contracts' }, { status: 500 });
    }

    return NextResponse.json({ contracts });
  } catch (error) {
    console.error('Contracts API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}