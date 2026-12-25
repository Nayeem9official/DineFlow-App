/* DineFlow Phase 3 — Firebase compat bridge. Runs only after valid config is supplied. */
(()=>{'use strict';
const cfg=window.DINEFLOW_FIREBASE_CONFIG||{};
const configured=cfg.apiKey && !String(cfg.apiKey).includes('YOUR_') && cfg.projectId && !String(cfg.projectId).includes('YOUR_');
const state={configured:false,db:null,auth:null};
function notify(message){const t=document.getElementById('toast')||document.getElementById('customerToast');if(!t)return;t.textContent=message;t.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>t.classList.remove('show'),3000)}
if(configured && window.firebase){try{if(!firebase.apps.length)firebase.initializeApp(cfg);state.db=firebase.firestore();state.auth=firebase.auth();state.configured=true;}catch(e){console.error('DineFlow Firebase init:',e);}}
window.DineFlow={
 isConfigured:()=>state.configured,
 auth:()=>state.auth,
 db:()=>state.db,
 async submitOrder(order){if(!state.configured)throw new Error('Firebase is not configured.');
   const safe={orderId:order.id,customerName:order.customerName,phone:order.phone,orderType:order.orderType,tableNumber:order.tableNumber||'',notes:order.notes||'',items:order.items.map(x=>({id:x.id,name:x.name,quantity:x.quantity,unitPrice:x.price})),estimatedTotal:order.total,status:'Pending',createdAt:firebase.firestore.FieldValue.serverTimestamp(),source:'QR Menu'};
   const ref=await state.db.collection('orders').add(safe);return {id:ref.id,orderId:order.id};
 },
 watchOrders(callback,onError){if(!state.configured)throw new Error('Firebase is not configured.');return state.db.collection('orders').orderBy('createdAt','desc').limit(100).onSnapshot(s=>callback(s.docs.map(d=>({docId:d.id,...d.data()}))),onError);},
 async updateStatus(docId,status){if(!state.configured)throw new Error('Firebase is not configured.');const allowed=['Pending','Preparing','Ready','Completed','Cancelled'];if(!allowed.includes(status))throw new Error('Invalid status');return state.db.collection('orders').doc(docId).update({status,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});},
 async signIn(email,password){if(!state.configured)throw new Error('Firebase is not configured.');const cred=await state.auth.signInWithEmailAndPassword(email,password);const staff=await state.db.collection('staff').doc(cred.user.uid).get();if(!staff.exists||staff.data().active!==true){await state.auth.signOut();throw new Error('This account is not authorized for DineFlow staff access.');}return staff.data();},
 async signOut(){if(state.auth)await state.auth.signOut();},
 async currentStaff(){if(!state.configured)return null;const user=await new Promise(resolve=>{const off=state.auth.onAuthStateChanged(u=>{off();resolve(u);});});if(!user)return null;const doc=await state.db.collection('staff').doc(user.uid).get();return doc.exists&&doc.data().active===true?{user,...doc.data()}:null;},
 notify
};
})();
