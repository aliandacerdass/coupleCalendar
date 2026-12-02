import { demoApi } from "./demoApi";
import { supabaseApi } from "./supabaseApi";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const api = url && key ? supabaseApi(url, key) : demoApi();
