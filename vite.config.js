import {defineConfig,loadEnv} from 'vite'
import {resolve} from 'node:path'
import {publicConfig} from './config.js'
export default defineConfig(({mode})=>{
 const env=loadEnv(mode,process.cwd(),'FIREBASE_')
 const config=publicConfig(process.env.FIREBASE_WEB_CONFIG||env.FIREBASE_WEB_CONFIG)
 if(!config && process.env.VERCEL==='1')throw Error('Set the Firebase web configuration before deploying. See README.md.')
 if(!config)console.warn('No Firebase web config. Only the explicitly labelled local demo is available.')
 return {define:{__WEB_CONFIG__:JSON.stringify(config)},build:{
   rollupOptions:{input:{home:resolve('index.html'),study:resolve('study.html')}}
 }}
})
