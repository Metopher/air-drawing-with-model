import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// The app works without Supabase: drawing and practice still run,
// only accounts and the gallery need it.
export const supabase = url && key ? createClient(url, key) : null;
export const hasSupabase = Boolean(supabase);

const BUCKET = "drawings";

export async function saveDrawing(user, blob) {
  const path = `${user.id}/${Date.now()}.png`;
  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: "image/png" });
  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  const { error: dbError } = await supabase
    .from("drawings")
    .insert([{ user_id: user.id, image_url: data.publicUrl, title: `Drawing ${new Date().toLocaleString()}` }]);
  if (dbError) {
    // Don't leave an orphaned file if the row could not be written.
    await supabase.storage.from(BUCKET).remove([path]);
    throw dbError;
  }
}

export async function listDrawings(user) {
  const { data, error } = await supabase
    .from("drawings")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function deleteDrawing(drawing) {
  const { error } = await supabase.from("drawings").delete().eq("id", drawing.id);
  if (error) throw error;
  // The storage path is the part of the public URL after "/drawings/".
  const marker = `/${BUCKET}/`;
  const i = drawing.image_url.indexOf(marker);
  if (i !== -1) {
    await supabase.storage.from(BUCKET).remove([decodeURIComponent(drawing.image_url.slice(i + marker.length))]);
  }
}
