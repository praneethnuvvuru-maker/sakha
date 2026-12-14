import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing'
import {doc,collection,getDoc,getDocs,setDoc,updateDoc,query,where,serverTimestamp} from 'firebase/firestore'
import {readFileSync} from 'node:fs'
import {dirtyDozenPayloads} from '../firestore.rules.test.ts'
const env=await initializeTestEnvironment({projectId:'demo-sakha',firestore:{
 host:'127.0.0.1',port:8080,rules:readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')
}})
const owner=env.authenticatedContext('u1',{phone_number:'+919876543210'}).firestore()
const stamps=()=>({createdAt:serverTimestamp(),updatedAt:serverTimestamp()})
const profile={ownerId:'u1',displayName:'Arjuna',language:0,goal:3,trackDays:true,days:[],bookmarks:[],japaChant:'0',japaCount:0,japaRounds:0,...stamps()}
const entry={ownerId:'u1',day:'2026-12-14',time:'08:00',text:'Hello',...stamps()}
try{
 await env.clearFirestore()
 await assertSucceeds(setDoc(doc(owner,'users/u1/private/profile'),profile))
 await assertSucceeds(setDoc(doc(owner,'users/u1/diary/e1'),entry))
 await assertSucceeds(getDocs(query(collection(owner,'users/u1/diary'),where('ownerId','==','u1'))))
 await assertFails(getDoc(doc(env.authenticatedContext('u2',{email_verified:true}).firestore(),'users/u1/diary/e1')))
 for(const {name,auth,path,op,data} of dirtyDozenPayloads){
  await env.clearFirestore()
  const db=(auth?env.authenticatedContext(auth.uid,auth.token):env.unauthenticatedContext()).firestore()
  if(op==='update')await assertSucceeds(setDoc(doc(owner,path),profile))
  const actions={
   get:()=>getDoc(doc(db,path)),list:()=>getDocs(collection(db,path)),
   create:()=>setDoc(doc(db,path),{...(path.includes('/diary/')?entry:profile),...data}),
   update:()=>updateDoc(doc(db,path),{...data,updatedAt:serverTimestamp()})
  }
  await assertFails(actions[op]())
  console.log('Denied',name)
 }
}finally{await env.cleanup()}
