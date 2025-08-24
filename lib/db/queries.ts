import { createClient } from "@/lib/supabase/server";

export async function getUserProfile(){
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();

    const user = data?.claims

    return user ? user : null
}