/* TSNT 2.0 — front-end Supabase */
const SUPABASE_URL = "https://btitquxwtprlpngzclnx.supabase.co";
const SUPABASE_KEY = "sb_publishable_xLCKTso6eMPaMRrHlnAoRQ_29t_3CyG";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = (id) => document.getElementById(id);
const staffRoles = ["president","tresorier","secretaire","animateur"];
let currentUser = null, currentProfile = null, activitiesCache = [];
const esc = (v="") => String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateFmt = v => new Date(v).toLocaleString("fr-FR",{dateStyle:"medium",timeStyle:"short"});
const money = v => Number(v||0).toLocaleString("fr-FR",{style:"currency",currency:"EUR"});
const isStaff = () => currentProfile && staffRoles.includes(currentProfile.role);
function message(id,text){$(id).textContent=text||""}
function toast(text){$("toast").textContent=text;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2800)}
function showLogin(){ $("login").classList.remove("hidden");$("dashboard").classList.add("hidden");$("logout").classList.add("hidden");}
function showDashboard(){ $("login").classList.add("hidden");$("dashboard").classList.remove("hidden");$("logout").classList.remove("hidden");}
function activateTab(tab){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));document.querySelectorAll(".view").forEach(v=>v.classList.toggle("hidden",v.id!=="view-"+tab));}
async function loadProfile(){
 const {data,error}=await db.from("profiles").select("*").eq("id",currentUser.id).single();
 if(error) throw error; currentProfile=data;
 $("hello").textContent="Bonjour"+(data.full_name?" "+data.full_name.split(" ")[0]:"")+" !";
 $("avatar").textContent=(data.full_name||"TS").split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase();
 $("roleLabel").textContent=isStaff()?"ESPACE DIRIGEANTS":"ESPACE ADHÉRENT";
 document.querySelectorAll(".staff-only").forEach(el=>el.classList.toggle("hidden",!isStaff()));
 $("fullName").value=data.full_name||"";$("phone").value=data.phone||"";$("profileEmail").value=data.email||currentUser.email;
}
async function loadActivities(){
 const {data,error}=await db.from("activities").select("*").neq("status","brouillon").order("start_at",{ascending:true});
 if(error) throw error;activitiesCache=data||[];
 const upcoming=activitiesCache.filter(a=>new Date(a.start_at)>=new Date()&&a.status!=="annulee");
 $("statActivities").textContent=upcoming.length;
 renderActivities($("homeActivities"),upcoming.slice(0,3));
 renderActivities($("activitiesList"),activitiesCache);
}
function renderActivities(target,items){
 if(!items.length){target.innerHTML='<div class="panel muted">Aucune activité à afficher pour le moment.</div>';return}
 target.innerHTML=items.map(a=>`<article class="activity-card"><span class="pill">${a.status==="annulee"?"ANNULÉE":a.status==="complete"?"COMPLET":"OUVERT"}</span><h3>${esc(a.title)}</h3><div class="activity-meta"><span>📅 ${dateFmt(a.start_at)}</span><span>📍 ${esc(a.location||"Lieu à préciser")}</span><span>€ ${money(a.price)}</span></div><p>${esc(a.description||"Retrouvez toutes les informations auprès de l'association.")}</p>${a.status!=="annulee"&&a.status!=="complete"?'<button class="primary" data-register="'+a.id+'">S’inscrire</button>':''}</article>`).join("");
 target.querySelectorAll("[data-register]").forEach(b=>b.addEventListener("click",()=>openRegister(b.dataset.register)));
}
async function loadMyRegistrations(){
 const {data,error}=await db.from("registrations").select("id,activity_id,participant_name,participant_count").eq("profile_id",currentUser.id);
 if(error) throw error;$("statRegistrations").textContent=(data||[]).length;
}
async function loadMembership(){
 const {data,error}=await db.from("memberships").select("payment_status,year").eq("profile_id",currentUser.id).order("year",{ascending:false}).limit(1);
 if(error) throw error;const m=data?.[0];$("statMembership").textContent=!m?"À définir":m.payment_status==="paye"?"À jour":m.payment_status==="offert"?"Offerte":"En attente";
}
async function loadAnnouncements(){
 const {data,error}=await db.from("announcements").select("title,content,created_at").eq("published",true).order("created_at",{ascending:false}).limit(4);
 if(error) throw error;$("announcements").innerHTML=(data||[]).length?(data||[]).map(a=>`<article class="announcement-card"><span class="eyebrow">${dateFmt(a.created_at)}</span><h3>${esc(a.title)}</h3><p>${esc(a.content)}</p></article>`).join(""):'<div class="panel muted">Aucune actualité publiée.</div>';
}
async function loadAdmin(){
 if(!isStaff())return;
 const [members,regs]=await Promise.all([
  db.from("profiles").select("full_name,email,role,created_at").order("created_at",{ascending:false}),
  db.from("registrations").select("participant_name,participant_count,payment_status,presence_status,created_at,activities(title,start_at)").order("created_at",{ascending:false}).limit(80)
 ]);
 if(members.error)throw members.error;if(regs.error)throw regs.error;
 $("membersList").innerHTML=(members.data||[]).map(m=>`<div class="member-row"><span><b>${esc(m.full_name||"Profil sans nom")}</b><br><span class="muted">${esc(m.email||"")}</span></span><span class="pill">${esc(m.role)}</span></div>`).join("")||"Aucun adhérent.";
 $("adminRegistrations").innerHTML=(regs.data||[]).map(r=>`<div class="registration-row"><span><b>${esc(r.participant_name)}</b> · ${r.participant_count} pers.<br><span class="muted">${esc(r.activities?.title||"Activité")} · ${r.activities?.start_at?dateFmt(r.activities.start_at):""}</span></span><span>${esc(r.payment_status)}</span></div>`).join("")||'<p class="muted">Aucune inscription pour le moment.</p>';
}
async function refresh(){
 await loadProfile();showDashboard();
 try{await Promise.all([loadActivities(),loadMyRegistrations(),loadMembership(),loadAnnouncements(),loadAdmin()])}
 catch(e){console.error(e);toast("Certaines informations n'ont pas pu être chargées.");}
}
async function openRegister(id){
 const a=activitiesCache.find(x=>x.id===id);if(!a)return;
 $("modalTitle").textContent=a.title;$("registerActivity").value=id;$("participantName").value=currentProfile.full_name||"";$("participantCount").value=1;$("participantPhone").value=currentProfile.phone||"";$("registerMsg").textContent="";$("modal").classList.remove("hidden");
}
$("closeModal").addEventListener("click",()=>$("modal").classList.add("hidden"));
$("modal").addEventListener("click",e=>{if(e.target===$("modal"))$("modal").classList.add("hidden")});
$("loginForm").addEventListener("submit",async e=>{
 e.preventDefault();message("loginMsg","Envoi du lien de connexion…");
 const {error}=await db.auth.signInWithOtp({email:$("email").value.trim(),options:{emailRedirectTo:window.location.href}});
 message("loginMsg",error?error.message:"Lien envoyé ! Consultez votre boîte mail et cliquez sur le lien reçu.");
});
$("logout").addEventListener("click",async()=>{await db.auth.signOut();currentUser=null;currentProfile=null;showLogin()});
$("profileForm").addEventListener("submit",async e=>{
 e.preventDefault();message("profileMsg","Enregistrement…");
 const {error}=await db.from("profiles").update({full_name:$("fullName").value.trim(),phone:$("phone").value.trim()}).eq("id",currentUser.id);
 message("profileMsg",error?error.message:"Profil enregistré.");if(!error)await loadProfile();
});
$("registerForm").addEventListener("submit",async e=>{
 e.preventDefault();message("registerMsg","Enregistrement…");
 const {error}=await db.from("registrations").insert({activity_id:$("registerActivity").value,profile_id:currentUser.id,participant_name:$("participantName").value.trim(),participant_count:Number($("participantCount").value),phone:$("participantPhone").value.trim()||null});
 if(error){message("registerMsg",error.message);return}
 $("modal").classList.add("hidden");toast("Inscription enregistrée !");await Promise.all([loadMyRegistrations(),loadAdmin()]);
});
$("activityForm").addEventListener("submit",async e=>{
 e.preventDefault();message("activityMsg","Publication…");
 const start=new Date($("actStart").value),end=$("actEnd").value?new Date($("actEnd").value):null;
 if(end&&end<=start){message("activityMsg","La fin doit être après le début.");return}
 const payload={title:$("actTitle").value.trim(),location:$("actLocation").value.trim()||null,start_at:start.toISOString(),end_at:end?.toISOString()||null,capacity:$("actCapacity").value?Number($("actCapacity").value):null,price:Number($("actPrice").value||0),description:$("actDescription").value.trim()||null,status:"ouverte",created_by:currentUser.id};
 const {error}=await db.from("activities").insert(payload);
 if(error){message("activityMsg",error.message);return}
 e.target.reset();$("actPrice").value=0;message("activityMsg","Activité publiée !");await loadActivities();toast("Activité créée.");
});
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>activateTab(b.dataset.tab)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>activateTab(b.dataset.goto)));
async function start(){
 const {data:{session}}=await db.auth.getSession();
 if(session){currentUser=session.user;try{await refresh()}catch(e){console.error(e);showLogin();message("loginMsg","Impossible de charger votre profil : "+e.message)}}
 else showLogin();
}
db.auth.onAuthStateChange(async(_event,session)=>{if(session?.user){currentUser=session.user;try{await refresh()}catch(e){console.error(e)}}else if(!session){currentUser=null;currentProfile=null;showLogin()}});
start();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
