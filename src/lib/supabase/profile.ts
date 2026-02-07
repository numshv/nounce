// for now blm butuh??

import { createClient } from "./client";

export interface UserProfile {
  id: string;
  country: string;
  created_at: string;
}

export async function getUserProfile(): Promise<UserProfile | null> {
  const supabase = createClient();
  
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return null;
  }
}

export async function updateUserCountry(country: string): Promise<boolean> {
  const supabase = createClient();
  
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { error } = await supabase
      .from('profiles')
      .update({ country })
      .eq('id', user.id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Error updating user country:", error);
    return false;
  }
}