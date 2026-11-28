import { NextResponse } from 'next/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

/**
 * POST /api/profile/update
 * Menyimpan perubahan profil menggunakan service-role key agar tidak terbentur RLS.
 * Hanya user yang sedang login yang bisa mengubah profilnya sendiri (dicek dari sesi).
 */
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
    }

    const body = (await request.json()) as Record<string, unknown>;

    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (!serviceKey || !url) {
      // Fallback: pakai user-scoped client jika service key tidak ada
      const { error } = await supabase
        .from('profiles')
        .update(body)
        .eq('id', user.id);
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    const admin = createAdminClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    // Hanya izinkan field yang aman diperbarui oleh user
    const allowedFields = [
      'name',
      'email_personal',
      'phone',
      'department',
      'avatar_url',
      'ktm_url',
      'ktm_verified',
      'identifier',
      'must_change_password',
      'profile_completed',
    ] as const;

    for (const field of allowedFields) {
      if (field in body) {
        updateData[field] = body[field];
      }
    }

    const { error } = await admin
      .from('profiles')
      .update(updateData)
      .eq('id', user.id);

    if (error) {
      console.error('[profile/update] admin update error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Sinkronkan user_metadata auth jika ada ktm_url/avatar
    const metaUpdate: Record<string, unknown> = {};
    if ('ktm_url' in body) metaUpdate.ktm_url = body.ktm_url;
    if ('avatar_url' in body) metaUpdate.avatar_url = body.avatar_url;
    if ('ktm_verified' in body) metaUpdate.ktm_verified = body.ktm_verified;
    if ('name' in body) metaUpdate.full_name = body.name;
    if (Object.keys(metaUpdate).length > 0) {
      await admin.auth.admin.updateUserById(user.id, { user_metadata: metaUpdate });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[profile/update] unexpected error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
