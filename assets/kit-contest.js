/* 셀프 신청 키트 알림: 안내 상자 2종(a 준비도 체크, b 신청 글 써 보기)을 4자리에 3.5일마다 바꿔 싣는다(12-29~1-18). 입력값은 저장·전송하지 않는다. */
(function(){
'use strict';
var DAY=86400000,START=Date.UTC(2026,11,28,15),END=START+21*DAY; /* 12-29 00:00 ~ 1-19 00:00 KST */
var SLOTS=['home','check','blog','kit'];
var ORDER=['b','a']; /* 첫 3.5일: home·blog=b, check·kit=a. 그 뒤 번갈아 6번 바뀌어 두 안이 같은 시간을 가진다 */
var qs=new URLSearchParams(location.search),pre=/^[ab]$/.test(qs.get('kitpreview')||'')?qs.get('kitpreview'):'';
var now=Date.now();
if(!pre&&(now<START||now>=END))return;
var turn=Math.max(0,Math.floor((now-START)/(3.5*DAY)));
function pick(slot){return pre||ORDER[(SLOTS.indexOf(slot)+turn)%2];}
function ev(n,m,s){if(window.gtag&&!pre)gtag('event',n,{method:'kit_'+m,slot:s});}
function E(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function go(m,s,label){
 var w=E('div','kc-go'),a=E('a','kc-btn',label);a.href='/kit/?utm_campaign=kit_'+m;
 a.addEventListener('click',function(e){ev('kit_method_click',m,s);
  var f=s==='kit'&&document.getElementById('stb_email');
  if(f){e.preventDefault();history.replaceState(null,'','/kit/?utm_campaign=kit_'+m);f.scrollIntoView({block:'center'});f.focus({preventScroll:true});}});
 w.append(a,E('p','kc-n','지금은 알림 신청만 받아요(결제 없음, 구매 의무 없음). 1만 원 이하 예정, 변동 가능.'));return w;}
function once(f){var d=false;return function(){if(!d){d=true;f();}};}

/* 신청서에 넣을 글 써 보기(가와 다를 합친 안) */
function writeTry(b,m,s){
 b.append(E('h3','','지원사업 신청서에 넣을 글, 무료로 같이 써 볼까요?'),E('p','','질문 3개에 답하면 상품과 고객, 현재 어려움, 지원 활용 계획을 정리한 세 줄 초안이 나와요.'),E('p','kc-n','적은 내용은 저장하지도, 다른 곳으로 보내지도 않아요.'));
 var Q=[['무엇을 누구에게 파나요?','예: 아이 반찬을 만드는 30대 부모에게 저염 된장'],['지금 가장 막힌 점은? (방문 수·판매 수처럼 아는 숫자를 하나 넣어 주세요)','예: 상세페이지를 본 100명 중 1명만 구매'],['지원받으면 무엇부터 바꾸나요?','예: 상세페이지 사진과 설명']];
 var I=Q.map(function(q,i){var l=E('label','kc-l',q[0]),t=E('input');t.type='text';t.maxLength=80;t.placeholder=q[1];t.autocomplete='off';t.id='kc-'+s+'-'+i;l.htmlFor=t.id;b.append(l,t);return t;});
 var bt=E('button','kc-btn','초안 보기'),out=E('div','kc-out');bt.type='button';out.setAttribute('aria-live','polite');b.append(bt,out);
 var done=once(function(){ev('kit_method_done',m,s);});
 bt.addEventListener('click',function(){
  var v=I.map(function(t){return t.value.trim().replace(/[.\s]+$/,'');}),miss=v.findIndex(function(x){return !x;});
  out.textContent='';
  if(miss>=0){out.append(E('p','kc-w','"'+Q[miss][0].replace(/ \(.*$/,'')+'" 칸을 채워 주세요.'));I[miss].focus();return;}
  var d='상품과 고객: '+v[0]+'\n현재 어려운 점: '+v[1]+'\n지원 활용 계획: '+v[2];
  var tip=!/\d/.test(v[1])?'어려운 점에 숫자가 없어요. 방문 수나 판매 수를 하나 넣어 보세요.':v[0].length<14?'상품과 고객 설명이 짧아요. 재료나 만드는 방법, 고객의 나이대나 쓰는 상황을 더해 보세요.':v[2].length<8?'바꿀 것을 더 자세히 적어 보세요.':'';
  var p=E('p','kc-d',d),c=E('button','kc-sub','초안 복사');c.type='button';
  c.addEventListener('click',function(){var ok=function(){c.textContent='복사했어요';},no=function(){var r=document.createRange();r.selectNodeContents(p);var g=getSelection();g.removeAllRanges();g.addRange(r);c.textContent='글을 선택해 두었어요';};if(navigator.clipboard)navigator.clipboard.writeText(d).then(ok,no);else no();});
  out.append(E('b','','내 초안이에요'),p,c,E('p','',tip?'더 채우면 좋은 점: '+tip:'세 칸 모두 채우셨어요. 공고의 평가 항목과 맞는지 한 번 더 봐 주세요.'),E('p','kc-n','글자 수와 숫자가 있는지만 보는 간단한 점검이에요. 공고마다 칸 이름이 다르니 제출 전에 공식 양식에 맞춰 고쳐 주세요.'),E('p','','나머지 칸도 이렇게 쓸 수 있는 셀프 신청 키트를 준비하고 있어요. 출시 첫날 견본 1쪽과 함께 메일로 한 번 알려 드려요.'),go(m,s,'신청 키트 출시 알림 받기'));
  done();});
}

/* 준비도 체크 3문항과 견본 미리보기 */
function readyCheck(b,m,s){
 b.append(E('h3','','공고는 찾았는데, 신청서 첫 칸에서 막히셨나요?'),E('p','kc-n','해당되는 것을 골라 보세요. 고른 내용은 저장하지도, 다른 곳으로 보내지도 않아요.'));
 var out=E('div','kc-out');out.setAttribute('aria-live','polite');
 var done=once(function(){ev('kit_method_done',m,s);}),C=[];
 ['공고의 평가 항목에 맞춰 써 본 적이 없다','지원사업별 자부담·부가세 계산이 헷갈린다','신청 마감 D-7·서류 유효기간을 따로 정리해 두지 않았다'].forEach(function(t){
  var l=E('label','kc-c'),i=E('input');i.type='checkbox';l.append(i,E('span','',t));b.append(l);C.push(i);i.addEventListener('change',draw);});
 var D=E('details'),S=E('summary','','견본 미리보기 펼치기');
 D.append(S,E('p','kc-d','(예시) ① 추진 배경: 자사몰·스마트스토어 운영 2년 차, 상세페이지 전환율 개선을 위해...'),go(m,s,'출시 날 전체 견본 1쪽 + 양식 알림 받기'));
 out.append(E('p','','신청서를 어디서부터 써야 할지 막막하다면, 가상 가게의 작성 견본 앞부분을 먼저 살펴보세요.'),D);
 out.hidden=true;b.append(out);
 function draw(){var n=C.some(function(x){return x.checked;});out.hidden=!n;if(n)done();}
}
var M={a:readyCheck,b:writeTry};
var CSS='.kc{margin:24px 0;padding:20px;border:1px solid light-dark(#cfe0e1,#2b4247);border-radius:14px;background:light-dark(#f4f9f9,#121f22);color:light-dark(#14161a,#e8eef0);font-size:16px;line-height:1.7;text-align:left}.kc *{box-sizing:border-box}.kc h3{margin:0 0 6px;font-size:19px;line-height:1.4;color:inherit}.kc p{margin:6px 0}.kc .kc-n{font-size:14px;color:light-dark(#5b6670,#97a4ab)}.kc .kc-l{display:block;font-weight:600;margin:12px 0 4px}.kc input[type=text]{width:100%;padding:11px 12px;font:inherit;border:1px solid light-dark(#b9c6c8,#3a5157);border-radius:10px;background:light-dark(#fff,#0c1214);color:inherit}.kc .kc-btn{display:inline-block;margin-top:12px;padding:12px 18px;min-height:48px;border:0;border-radius:10px;background:#0b5d63;color:#fff;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}.kc .kc-sub{padding:9px 14px;min-height:44px;border:1px solid currentColor;border-radius:10px;background:none;color:inherit;font:inherit;cursor:pointer}.kc .kc-out{margin-top:14px}.kc .kc-d{white-space:pre-wrap;overflow-wrap:anywhere;padding:12px 14px;border-radius:10px;background:light-dark(#fff,#0c1214)}.kc .kc-w{color:light-dark(#b3310f,#ff9d85)}.kc .kc-c{display:flex;gap:10px;align-items:flex-start;padding:9px 0;cursor:pointer}.kc .kc-c input{width:20px;height:20px;margin:3px 0 0;flex:none;accent-color:#0b5d63}.kc summary{cursor:pointer;font-weight:700;padding:8px 0}.kc ul{padding-left:1.2em;margin:10px 0}';
function mount(){
 document.querySelectorAll('[data-kit-slot]').forEach(function(h){
  if(h.dataset.on)return;var s=h.dataset.kitSlot,m=pick(s);
  if(s==='kit'&&!pre&&/^kit_[ab]$/.test(qs.get('utm_campaign')||''))return; /* 다른 상자에서 넘어온 분에게는 또 보이지 않는다 */if(!M[m])return;h.dataset.on='1';
  if(!document.getElementById('kc-css')){var c=E('style','',CSS);c.id='kc-css';document.head.append(c);}
  var b=E('section','kc');b.setAttribute('aria-label','셀프 신청 키트 알림');M[m](b,m,s);h.append(b);
  var o=h.parentNode.querySelector('[data-kit-old]')||document.querySelector('[data-kit-old]');if(o)o.style.display='none';
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(x){if(x.some(function(y){return y.isIntersecting;})){io.disconnect();ev('kit_method_view',m,s);}},{threshold:.3});io.observe(b);}
 });}
window.kitContestMount=mount;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
