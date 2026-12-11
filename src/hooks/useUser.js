import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

/** The signed-in Supabase user, or null. Updates on sign in and sign out. */
export function useUser() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  return user;
}
