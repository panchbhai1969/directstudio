import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { redis } from '@/lib/redis';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const key = `installation:${user.id}`;
    const installationData = await redis.get(key);
    
    if (!installationData) {
      return NextResponse.json({ installed: false });
    }

    return NextResponse.json(installationData);
  } catch (error) {
    console.error('Error checking installation status:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { platform, version } = body;

    const key = `installation:${user.id}`;
    const installationData = {
      installed: true,
      installedAt: new Date().toISOString(),
      platform: platform || 'unknown',
      version: version || 'unknown',
      userId: user.id,
      userEmail: user.email
    };

    // Store in Redis with no expiration
    await redis.set(key, installationData);
    
    return NextResponse.json({ success: true, data: installationData });
  } catch (error) {
    console.error('Error saving installation status:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const key = `installation:${user.id}`;
    await redis.del(key);
    
    return NextResponse.json({ success: true, message: 'Installation status cleared from Redis' });
  } catch (error) {
    console.error('Error deleting installation status:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}