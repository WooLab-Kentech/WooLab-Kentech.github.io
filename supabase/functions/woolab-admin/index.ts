import {createClient} from 'npm:@supabase/supabase-js@2'
import {createHandler} from './handler.js'
const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}})
const roles=()=>db.from('woolab_roles')
Deno.serve(createHandler({
  async user(token:string){const {data,error}=await db.auth.getUser(token);return error?null:data.user},
  async role(email:string){const {data,error}=await roles().select('role').eq('email',email).maybeSingle();if(error)throw error;return data?.role},
  async list(){const {data,error}=await roles().select('email,role').order('email');if(error)throw error;return data},
  async edit(email:string,add:boolean){
    const {error}=add?await roles().upsert({email,role:'editor'},{onConflict:'email',ignoreDuplicates:true}):await roles().delete().eq('email',email).eq('role','editor')
    if(error)throw error
  },
  token:()=>Deno.env.get('WOOLAB_GITHUB_TOKEN')
}))
