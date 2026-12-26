import {firebaseConfig} from './firebase-web.js'
export function publicConfig(value) {
  const input = value?.trim() ? JSON.parse(value) : firebaseConfig
  if(!input) return null
  if (typeof input !== 'object' || input.private_key || input.client_email ||
      !['apiKey','appId','projectId','authDomain'].every(k=>typeof input[k]==='string'&&input[k].length>3)||
      !/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(input.projectId)||
      !/^[a-z0-9.-]+$/i.test(input.authDomain)) throw new Error('Use only the Firebase WEB configuration object. See README.md.')
  return Object.fromEntries(['apiKey','authDomain','projectId','appId','messagingSenderId','storageBucket'].filter(k=>typeof input[k]==='string').map(k=>[k,input[k]]))
}
