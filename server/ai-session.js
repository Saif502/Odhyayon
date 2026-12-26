import {EncryptJWT,jwtDecrypt} from 'jose'
import {randomBytes,createHash} from 'node:crypto'
export const random=()=>randomBytes(32).toString('base64url')
export const challenge=s=>createHash('sha256').update(s).digest('base64url')
const key=secret=>{
 if(!/^[a-f0-9]{64}$/i.test(secret||''))throw Error('Server AI secret is missing')
 return Buffer.from(secret,'hex')
}
export async function pack(data,purpose,secret,ttl){
 return new EncryptJWT(data).setProtectedHeader({alg:'dir',enc:'A256GCM'}).setAudience(purpose).setIssuedAt().setExpirationTime(Math.floor(Date.now()/1000)+ttl).encrypt(key(secret))
}
export async function read(token,purpose,secret){
 if(!token)return null
 try{return (await jwtDecrypt(token,key(secret),{audience:purpose,contentEncryptionAlgorithms:['A256GCM'],keyManagementAlgorithms:['dir']})).payload}catch{return null}
}
export const cookie=(name,data,seconds)=>'__Host-ody-'+name+'='+data+'; Max-Age='+seconds+'; Path=/; Secure; HttpOnly; SameSite=Lax'
export function fromCookie(req,name){
 const start='__Host-ody-'+name+'='
 return (req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(start))?.slice(start.length)
}
