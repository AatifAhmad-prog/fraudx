import { cookies } from 'next/headers';
const name = 'fraudx_access';
export function authConfig(){const base=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY;return base&&key?{base:base.replace(/\/$/,''),key}:null;}
export function sameOrigin(req:Request){const origin=req.headers.get('origin');return !origin||origin===new URL(req.url).origin;}
export async function authFetch(path:string,init:RequestInit={},token?:string){const cfg=authConfig();if(!cfg)throw new Error('Auth is not configured');return fetch(`${cfg.base}/auth/v1${path}`,{...init,headers:{apikey:cfg.key,'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},cache:'no-store',signal:AbortSignal.timeout(12000)});}
export async function currentUser(){if(!authConfig())return null;const token=(await cookies()).get(name)?.value;if(!token)return null;try{const r=await authFetch('/user',{},token);if(!r.ok)return null;const u=await r.json();return typeof u.id==='string'&&typeof u.email==='string'?{id:u.id,email:u.email}:null;}catch{return null;}}
export async function setSession(token:string,expires:number){(await cookies()).set(name,token,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:Math.min(3600,Math.max(1,Number(expires)||3600))});}
export async function clearSession(){const jar=await cookies();const token=jar.get(name)?.value;if(token&&authConfig())try{await authFetch('/logout',{method:'POST'},token);}catch{}jar.delete(name);}
