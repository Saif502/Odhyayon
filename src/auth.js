import {initializeApp} from 'firebase/app'
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from 'firebase/auth'
export const configured=Boolean(__WEB_CONFIG__)
export const app=configured?initializeApp(__WEB_CONFIG__):null
export const auth=app?getAuth(app):null
export function signIn(){
 const provider=new GoogleAuthProvider()
 provider.setCustomParameters({prompt:'select_account'})
 return signInWithPopup(auth,provider)
}
export const logout=()=>auth?signOut(auth):Promise.resolve()
export const watch=fn=>onAuthStateChanged(auth,fn)
