var OUT=["식비","카페/간식","교통","쇼핑","생활","주거/통신","건강","문화/여가","경조사","주식/저축","기타"];
var INC=["월급","레슨비","강사비","부수입","용돈","기타수입"];
var PAYO=["카드","현금","계좌이체","간편결제"],PAYI=["계좌입금","현금"];
var entries=[],budget=0,type="out",filt="all",edit=null,store=null,sure=null;
var ym=new Date();ym=new Date(ym.getFullYear(),ym.getMonth(),1);
var $=function(i){return document.getElementById(i)};
function won(n){return Number(n).toLocaleString("ko-KR")+"원"}
function pad(n){return String(n).padStart(2,"0")}
function today(){var d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function st(t){$("st").textContent=t}

function fillForm(){
  var cats=type==="out"?OUT:INC,pays=type==="out"?PAYO:PAYI;
  $("f-cat").innerHTML=cats.map(function(c){return"<option>"+c+"</option>"}).join("");
  $("f-pay").innerHTML=pays.map(function(c){return"<option>"+c+"</option>"}).join("");
  $("l-pay").textContent=type==="out"?"결제수단":"입금방식";
  $("t-out").className=(type==="out"?"on ":"")+"out";$("t-in").className=(type==="in"?"on ":"")+"in";
}
function breakdown(el,map,total,cls){
  var k=Object.keys(map).sort(function(a,b){return map[b]-map[a]});
  $(el).innerHTML=k.length?k.map(function(c){var p=total?Math.round(map[c]/total*100):0;return'<div class="cat"><div class="row"><span>'+esc(c)+' · '+p+'%</span><span>'+won(map[c])+'</span></div><div class="bar '+cls+'"><i style="width:'+p+'%"></i></div></div>'}).join(""):'<div class="empty">기록이 없어요</div>';
}

function render(){
  var key=ym.getFullYear()+"-"+pad(ym.getMonth()+1);
  $("mlabel").textContent=ym.getFullYear()+"년 "+(ym.getMonth()+1)+"월";
  var all=entries.filter(function(e){return(e.date||"").slice(0,7)===key});
  var inc=0,exp=0,co={},ci={},cp={};
  all.forEach(function(e){var a=+e.amount||0;if(e.type==="in"){inc+=a;ci[e.cat]=(ci[e.cat]||0)+a}else if(e.cat!=="주식/저축"){exp+=a;co[e.cat]=(co[e.cat]||0)+a;cp[e.pay]=(cp[e.pay]||0)+a}});
  var carry=entries.reduce(function(s,e){return(e.date||"")<key+"-01"?s+(e.type==="in"?1:-1)*(+e.amount||0):s},0);
  var svm=all.reduce(function(s,e){return e.type!=="in"&&e.cat==="주식/저축"?s+(+e.amount||0):s},0);
  var net=inc-exp,bal=carry+net-svm,now=new Date();
  var days=(now.getFullYear()===ym.getFullYear()&&now.getMonth()===ym.getMonth())?now.getDate():new Date(ym.getFullYear(),ym.getMonth()+1,0).getDate();
  $("bal").textContent=(bal<0?"-":"")+won(Math.abs(bal));$("bal").className=bal<0?"neg":"pos";
  $("carry").textContent="이월금 "+(carry<0?"-":"")+won(Math.abs(carry))+" · 이번 달 "+(net-svm<0?"-":"+")+won(Math.abs(net-svm));
  $("inc").textContent=won(inc);$("exp").textContent=won(exp);
  $("rate").textContent=inc>0?Math.round(net/inc*100)+"%":"-";$("avg").textContent=won(Math.round(exp/days));
  var nk=new Date(ym.getFullYear(),ym.getMonth()+1,1),nks=nk.getFullYear()+"-"+pad(nk.getMonth()+1)+"-01",sv=0,sva=0;
  entries.forEach(function(e){if(e.type!=="in"&&e.cat==="주식/저축"){var a=+e.amount||0;if((e.date||"")<nks)sva+=a;if((e.date||"").slice(0,7)===key)sv+=a}});
  $("sav").textContent=won(sv);$("savall").textContent="누적 저축 "+won(sva);
  if(budget>0){
    var p=Math.min(100,Math.round(exp/budget*100)),left=budget-exp;
    $("budinfo").textContent="예산 "+won(budget)+" 중 "+won(exp)+" 사용 ("+Math.round(exp/budget*100)+"%) · "+(left>=0?won(left)+" 남음":won(-left)+" 초과");
    $("budbar").style.display="block";$("budbar").className="bar"+(left<0?" over":"");$("budbar").firstChild.style.width=p+"%";
  }else{$("budinfo").textContent="예산을 정하면 남은 금액을 보여드려요";$("budbar").style.display="none"}
  breakdown("cats-out",co,exp,"");breakdown("cats-in",ci,inc,"in");breakdown("pays",cp,exp,"");

  var q=$("q").value.trim().toLowerCase();
  var list=all.filter(function(e){return(filt==="all"||e.type===filt||(filt==="out"&&e.type!=="in"))&&(!q||((e.memo||"")+e.cat).toLowerCase().indexOf(q)>=0)})
    .sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:(b.id>a.id?1:-1)});
  var html="",last="";
  list.forEach(function(e){
    if(e.date!==last){last=e.date;var d=list.filter(function(x){return x.date===e.date}).reduce(function(s,x){return(x.type!=="in"&&x.cat==="주식/저축")?s:s+(x.type==="in"?1:-1)*x.amount},0);
      html+='<div class="day"><span>'+esc(e.date.slice(5).replace("-","/"))+'</span><span>'+(d<0?"-":"+")+won(Math.abs(d))+'</span></div>'}
    var isIn=e.type==="in";
    html+='<div class="item"><div class="m" data-edit="'+esc(e.id)+'">'+esc(e.memo||"(내용 없음)")+'<span>'+esc(e.cat)+' · '+esc(e.pay)+'</span></div><div class="a '+(isIn?"pos":"")+'">'+(isIn?"+":(e.cat==="주식/저축"?"":"-"))+won(e.amount)+'</div><button data-del="'+esc(e.id)+'"'+(sure===e.id?' class="sure">정말?':' aria-label="삭제">✕')+'</button></div>';
  });
  $("list").innerHTML=html||'<div class="empty">내역이 없어요</div>';
}

// Firestore가 기기에 먼저 저장하고, 인터넷이 연결되면 서버로 올린다.
function save(e){store.doc(e.id).set(e).catch(function(){st("저장하지 못했어요. 다시 시도해 주세요")})}
function remove(id){store.doc(id).delete().catch(function(){st("삭제하지 못했어요")})}
function resetForm(){edit=null;$("f-memo").value="";$("f-amt").value="";$("add").textContent="기록하기";$("cancel").style.display="none"}

$("t-out").onclick=function(){type="out";fillForm()};
$("t-in").onclick=function(){type="in";fillForm()};
$("add").onclick=function(){
  var amt=parseInt($("f-amt").value,10);
  if(!(amt>0)){st("금액을 입력해 주세요");return}
  var date=$("f-date").value||today();
  save({id:edit||"e"+Date.now(),type:type,date:date,cat:$("f-cat").value,memo:$("f-memo").value.trim(),amount:amt,pay:$("f-pay").value});
  st(edit?"수정했어요":"기록했어요");resetForm();
  var d=new Date(date+"T00:00:00");if(!isNaN(d)){ym=new Date(d.getFullYear(),d.getMonth(),1);render()}
};
$("cancel").onclick=resetForm;
$("list").onclick=function(ev){
  var d=ev.target.closest("button[data-del]");
  if(d){var id=d.getAttribute("data-del");if(sure===id){sure=null;remove(id)}else{sure=id;render();setTimeout(function(){if(sure===id){sure=null;render()}},3000)}return}
  var m=ev.target.closest("[data-edit]");
  if(m){var e=entries.filter(function(x){return x.id===m.getAttribute("data-edit")})[0];if(!e)return;
    type=e.type==="in"?"in":"out";fillForm();edit=e.id;$("f-date").value=e.date;$("f-cat").value=e.cat;$("f-memo").value=e.memo||"";$("f-amt").value=e.amount;$("f-pay").value=e.pay;
    $("add").textContent="수정 저장";$("cancel").style.display="block";$("f-memo").scrollIntoView({block:"center"})}
};
$("b-save").onclick=function(){
  budget=parseInt($("b-amt").value,10)||0;
  store.doc("budget").set({amount:budget}).catch(function(){$("budinfo").textContent="예산을 저장하지 못했어요"});
  render();
};
$("prev").onclick=function(){ym=new Date(ym.getFullYear(),ym.getMonth()-1,1);render()};
$("next").onclick=function(){ym=new Date(ym.getFullYear(),ym.getMonth()+1,1);render()};
$("q").oninput=render;
document.querySelector(".filters").onclick=function(ev){var b=ev.target.closest("button[data-f]");if(!b)return;filt=b.getAttribute("data-f");
  [].forEach.call(document.querySelectorAll(".filters button"),function(x){x.className=x===b?"on":""});render()};

fillForm();$("f-date").value=today();
// 열어 둔 채 날짜가 바뀌면, 직접 고른 날짜가 아닌 경우 오늘로 맞춘다.
var shownDay=today();
document.addEventListener("visibilitychange",function(){
  if(document.hidden||today()===shownDay)return;
  if(!edit&&$("f-date").value===shownDay)$("f-date").value=today();
  shownDay=today();render();
});

function mst(t){$("mst").textContent=t}
function valid(e){return e&&/^e[\w-]{1,60}$/.test(e.id)&&/^\d{4}-\d\d-\d\d$/.test(e.date)&&+e.amount>0&&typeof e.cat==="string"}
$("bk").onclick=async function(){
  var name="가계부-백업-"+today()+".json",f=new File([JSON.stringify({app:"gagyebu",budget:budget,entries:entries},null,1)],name,{type:"application/json"});
  if(matchMedia("(pointer:coarse)").matches&&navigator.canShare&&navigator.canShare({files:[f]})){
    try{await navigator.share({files:[f]});return}catch(x){if(x.name==="AbortError")return}
  }
  var a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=name;a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href)},10000);mst("기록 "+entries.length+"건을 백업 파일로 저장했어요");
};
$("rs").onclick=function(){$("rsf").click()};
$("rsf").onchange=async function(){
  var f=this.files[0];this.value="";if(!f)return;
  try{
    var o=JSON.parse(await f.text());if(o.app!=="gagyebu"||!Array.isArray(o.entries))throw 0;
  }catch(x){mst("가계부 백업 파일이 아니에요");return}
  // 이미 있는 기록은 건드리지 않고, 없는 기록만 더한다.
  var have={};entries.forEach(function(e){have[e.id]=1});
  var add=o.entries.filter(function(e){return valid(e)&&!have[e.id]}),bad=o.entries.filter(function(e){return!valid(e)}).length;
  mst("불러오는 중…");
  try{
    for(var i=0;i<add.length;i+=400){var b=db.batch();add.slice(i,i+400).forEach(function(e){b.set(store.doc(e.id),{id:e.id,type:e.type==="in"?"in":"out",date:e.date,cat:e.cat,memo:String(e.memo||""),amount:+e.amount,pay:String(e.pay||"")})});await b.commit()}
    if(!budget&&+o.budget>0)await store.doc("budget").set({amount:+o.budget});
    mst("새 기록 "+add.length+"건을 불러왔어요"+(bad?" (형식이 맞지 않는 "+bad+"건 제외)":""));
  }catch(x){mst("불러오지 못했어요. 인터넷 연결을 확인하고 다시 해 주세요")}
};

var CFG=window.FIREBASE_CONFIG,db=null,unsub=null;
function show(id){$("login").hidden=id!=="login";$("app").hidden=id!=="app"}
function lmsg(t){$("lmsg").textContent=t}
if(!CFG){show("login");$("l-go").disabled=true;lmsg("아직 저장소가 연결되지 않았어요")}
else{
  firebase.initializeApp(CFG);
  var auth=firebase.auth();db=firebase.firestore();
  if(CFG.emulator){auth.useEmulator(CFG.emulator.auth);db.useEmulator("127.0.0.1",CFG.emulator.db)}
  db.enablePersistence({synchronizeTabs:true}).catch(function(){});
  auth.onAuthStateChanged(function(u){
    if(unsub){unsub();unsub=null}
    entries=[];budget=0;
    if(!u){store=null;show("login");return}
    store=db.collection("users").doc(u.uid).collection("ledger");show("app");render();
    unsub=store.onSnapshot({includeMetadataChanges:true},function(snap){
      entries=[];var b=0;
      snap.docs.forEach(function(d){if(d.id==="budget")b=+d.data().amount||0;else if(d.id.charAt(0)==="e")entries.push(Object.assign({type:"out"},d.data(),{id:d.id}))});
      budget=b;if(document.activeElement!==$("b-amt"))$("b-amt").value=budget||"";
      render();
      st(snap.metadata.hasPendingWrites?"이 기기에 저장됨 · 인터넷이 연결되면 올릴게요":snap.metadata.fromCache?"이 기기에 저장된 기록을 보여드리는 중":"저장됨 · 모든 기기에 반영돼요");
    },function(){st("기록을 불러오지 못했어요. 앱을 다시 열어 주세요")});
  });
  $("lform").onsubmit=async function(ev){
    ev.preventDefault();$("l-go").disabled=true;lmsg("여는 중…");
    try{await auth.signInWithEmailAndPassword($("l-email").value.trim(),$("l-pw").value);$("l-pw").value="";lmsg("")}
    catch(x){lmsg(x.code==="auth/network-request-failed"?"인터넷 연결을 확인해 주세요":x.code==="auth/too-many-requests"?"여러 번 틀려서 잠시 막혔어요. 조금 뒤에 다시 해 주세요":"이메일이나 비밀번호가 맞지 않아요")}
    $("l-go").disabled=false;
  };
  var outSure=false;
  $("out").onclick=function(){
    if(!outSure){outSure=true;this.textContent="정말 로그아웃할까요?";var b=this;setTimeout(function(){outSure=false;b.textContent="로그아웃"},3000);return}
    auth.signOut();
  };
}
if("serviceWorker"in navigator&&location.protocol==="https:"||location.hostname==="127.0.0.1")navigator.serviceWorker.register("sw.js").catch(function(){});
