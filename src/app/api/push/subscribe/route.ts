import { NextResponse } from 'next/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import {
  deleteMemorySubscriptionForUser,
  getMemorySubscriptionCount,
  isAllowedPushEndpoint,
  setMemorySubscription,
  type StoredSub,
} from '@/lib/push-subscriptions';

export async function POST(request: Request) {
  try {
    const supabaseAuth = await createClient();
    const {
      data: { user },
    } = await supabaseAuth.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Tidak terautentikasi.' }, { status: 401 });
    }

    const { data: profile } = await supabaseAuth
      .from('profiles')
      .select('role, is_active')
      .eq('id', user.id)
      .maybeSingle();

    if (profile?.is_active === false) {
      return NextResponse.json({ error: 'Akun dinonaktifkan.' }, { status: 403 });
    }

    let body: { subscription?: PushSubscriptionJSON };
    try {
      body = (await request.json()) as { subscription?: PushSubscriptionJSON };
    } catch {
      return NextResponse.json({ error: 'Format payload tidak valid.' }, { status: 400 });
    }

    const endpoint = body.subscription?.endpoint?.trim() || '';
    const keys = body.subscription?.keys;
    if (
      !endpoint ||
      !isAllowedPushEndpoint(endpoint) ||
      typeof keys?.p256dh !== 'string' ||
      !keys.p256dh.trim() ||
      typeof keys?.auth !== 'string' ||
      !keys.auth.trim()
    ) {
      return NextResponse.json({ error: 'Subscription push tidak valid.' }, { status: 400 });
    }

    const verifiedRole = (profile?.role as string | undefined) || 'MAHASISWA';
    const record: StoredSub = {
      endpoint,
      userId: user.id,
      role: verifiedRole,
      subscription: body.subscription!,
      updatedAt: new Date().toISOString(),
    };

    setMemorySubscription(endpoint, record);

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (url && serviceKey) {
      const admin = createAdminClient(url, serviceKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });

      const { error: upsertErr } = await admin.from('push_subscriptions').upsert(
        {
          endpoint,
          user_id: user.id,
          role: verifiedRole,
          subscription: body.subscription,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'endpoint' }
      );

      if (upsertErr) {
        console.warn('Gagal menyimpan push_subscriptions:', upsertErr.message);
      }
    }

    return NextResponse.json({ success: true, count: getMemorySubscriptionCount() });
  } catch (error) {
    console.error('Error saat menyimpan push subscription:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const supabaseAuth = await createClient();
    const {
      data: { user },
    } = await supabaseAuth.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Tidak terautentikasi.' }, { status: 401 });
    }

    let endpoint = '';
    try {
      const body = (await request.json()) as { endpoint?: string };
      endpoint = typeof body.endpoint === 'string' ? body.endpoint.trim() : '';
    } catch {
      endpoint = '';
    }

    deleteMemorySubscriptionForUser(user.id, endpoint || undefined);

    let query = supabaseAuth.from('push_subscriptions').delete().eq('user_id', user.id);
    if (endpoint) {
      query = query.eq('endpoint', endpoint);
    }
    await query;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saat menghapus push subscription:', error);
    return NextResponse.json({ error: 'Gagal menghapus langganan push.' }, { status: 500 });
  }
}
