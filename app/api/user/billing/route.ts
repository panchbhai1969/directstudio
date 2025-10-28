import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// GET billing information
export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    
    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get or create user profile
    const { data: profile, error } = await supabase
      .rpc('get_or_create_user_profile', { p_user_id: user.id });

    if (error) {
      console.error('Error fetching billing info:', error);
      return NextResponse.json({ error: 'Failed to fetch billing information' }, { status: 500 });
    }

    // Add user email if invoice_email is not set
    const billingInfo = {
      ...profile,
      email: user.email,
      invoice_email: profile.invoice_email || user.email
    };

    return NextResponse.json(billingInfo);
  } catch (error) {
    console.error('Error in billing GET API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Update billing information
export async function PUT(request: Request) {
  try {
    const supabase = await createClient();
    
    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse request body
    const body = await request.json();
    
    // Validate required fields
    const allowedFields = [
      'full_name',
      'company_name',
      'address_line1',
      'address_line2',
      'city',
      'state_province',
      'postal_code',
      'country',
      'tax_id',
      'phone',
      'invoice_email',
      'invoice_prefix',
      'notes'
    ];

    // Filter out any fields that aren't allowed
    const updateData: any = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    // Validate email format if provided
    if (updateData.invoice_email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(updateData.invoice_email)) {
        return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
      }
    }

    // Update or insert the billing information
    const { data: existingProfile } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();

    let result;
    if (existingProfile) {
      // Update existing profile
      result = await supabase
        .from('user_profiles')
        .update(updateData)
        .eq('user_id', user.id)
        .select()
        .single();
    } else {
      // Create new profile
      result = await supabase
        .from('user_profiles')
        .insert({
          ...updateData,
          user_id: user.id
        })
        .select()
        .single();
    }

    if (result.error) {
      console.error('Error updating billing info:', result.error);
      return NextResponse.json({ error: 'Failed to update billing information' }, { status: 500 });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('Error in billing PUT API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Create initial billing profile
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    
    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if profile already exists
    const { data: existingProfile } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (existingProfile) {
      return NextResponse.json({ error: 'Profile already exists' }, { status: 409 });
    }

    // Parse request body
    const body = await request.json();

    // Create new profile
    const { data: profile, error } = await supabase
      .from('user_profiles')
      .insert({
        user_id: user.id,
        full_name: body.full_name || null,
        company_name: body.company_name || null,
        invoice_email: body.invoice_email || user.email
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating billing profile:', error);
      return NextResponse.json({ error: 'Failed to create billing profile' }, { status: 500 });
    }

    return NextResponse.json(profile, { status: 201 });
  } catch (error) {
    console.error('Error in billing POST API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}