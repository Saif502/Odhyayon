import {existsSync,readFileSync} from 'node:fs'
import {parseEnv} from 'node:util'
import {publicConfig} from '../config.js'
const vars={...existsSync('.env.local')?parseEnv(readFileSync('.env.local','utf8')):{},...process.env}
const cfg=publicConfig(vars.FIREBASE_WEB_CONFIG)
console.log(cfg?'Web config ready for: '+cfg.projectId:'Firebase not configured. Only local demo available. Run npm run setup.')
console.log(/^[0-9a-f]{64}$/i.test(vars.AI_SESSION_SECRET||'')?'AI session secret present (also set it on Vercel).':'Optional AI connection off. Planner and built-in exams still work.')
console.log('This checks the local configuration only. Verify production login, rules and authorized domains separately.')
if(!cfg)process.exitCode=1
