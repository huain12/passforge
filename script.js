// Theme (non-sensitive preference only)
const themeBtn=document.getElementById("themeBtn");
function applyTheme(t){document.body.classList.toggle("light",t==="light");if(themeBtn)themeBtn.textContent=t==="light"?"☀️":"🌙";}
applyTheme(localStorage.getItem("pf-theme")||"dark");
if(themeBtn)themeBtn.onclick=()=>{const t=document.body.classList.contains("light")?"dark":"light";localStorage.setItem("pf-theme",t);applyTheme(t);};
// Generator (only on index)
const $=id=>document.getElementById(id);
if($("genBtn")){
 const lenRange=$("lenRange"),lenNum=$("lenNum");
 const savedLen=parseInt(localStorage.getItem("pf-len")||"20",10);
 if(savedLen>=8&&savedLen<=128){lenRange.value=savedLen;lenNum.value=savedLen;}
 lenRange.oninput=()=>{lenNum.value=lenRange.value;localStorage.setItem("pf-len",lenRange.value);};
 lenNum.oninput=()=>{lenRange.value=lenNum.value;localStorage.setItem("pf-len",lenNum.value);};
 function randInt(max){ // unbiased rejection sampling
   if(!window.crypto||!crypto.getRandomValues)throw new Error("Secure randomness is unavailable in this browser.");
   const limit=Math.floor(4294967296/max)*max;const a=new Uint32Array(1);let x;
   do{crypto.getRandomValues(a);x=a[0];}while(x>=limit);return x%max;}
 function pick(s){return s[randInt(s.length)];}
 function sets(){
   let U="ABCDEFGHIJKLMNOPQRSTUVWXYZ",L="abcdefghijklmnopqrstuvwxyz",N="0123456789",S=$("customSym").value.trim()||"!@#$%^&*()-_=+[]{}<>?";
   if($("ambig").checked){const bad="Il1O0";[U,L,N]=[U,L,N].map(s=>[...s].filter(c=>!bad.includes(c)).join(""));}
   const out=[];if($("upper").checked)out.push(U);if($("lower").checked)out.push(L);if($("nums").checked)out.push(N);if($("syms").checked)out.push(S);
   return out.filter(Boolean);}
 function genOne(len,ss){
   const pool=ss.join("");let chars=ss.map(pick);
   while(chars.length<len)chars.push(pick(pool));
   for(let i=chars.length-1;i>0;i--){const j=randInt(i+1);[chars[i],chars[j]]=[chars[j],chars[i]];}
   return chars.join("");}
 let current=[];
 function strength(len,pool){
   const bits=Math.round(len*Math.log2(pool));
   const label=bits<50?"Weak":bits<80?"Fair":bits<110?"Strong":"Very strong";
   $("meterBar").style.width=Math.min(100,bits/1.4)+"%";
   $("strengthTxt").textContent="Strength: "+label+" · "+len+" characters";
   $("entropyTxt").textContent="Estimated entropy ≈ "+bits+" bits (assumes each character is chosen uniformly at random from a pool of "+pool+"). No password is guaranteed secure.";}
 function generate(){
   $("err").textContent="";
   const len=Math.max(8,Math.min(128,parseInt(lenNum.value||"20",10)));
   const count=Math.max(1,Math.min(20,parseInt($("count").value||"1",10)));
   const ss=sets();
   if(!ss.length){$("err").textContent="Select at least one character set.";return;}
   try{current=Array.from({length:count},()=>genOne(len,ss));}
   catch(e){$("err").textContent=e.message;return;}
   $("pwOut").textContent=current[0];
   $("pwList").innerHTML=current.slice(1).map(p=>"<li></li>").join("");
   [...$("pwList").children].forEach((li,i)=>li.textContent=current[i+1]);
   strength(len,ss.join("").length);}
 async function copyText(t,btn){if(!t)return;
   try{await navigator.clipboard.writeText(t);}catch(e){const ta=document.createElement("textarea");ta.value=t;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}
   const old=btn.textContent;btn.textContent="Copied ✓";setTimeout(()=>btn.textContent=old,1400);}
 $("genBtn").onclick=generate;
 $("copyBtn").onclick=e=>copyText(current[0]||$("pwOut").textContent,e.target);
 $("copyAllBtn").onclick=e=>copyText(current.join("\n"),e.target);
 $("clearBtn").onclick=()=>{current=[];$("pwOut").textContent="";$("pwList").innerHTML="";$("strengthTxt").textContent="";$("entropyTxt").textContent="";$("meterBar").style.width="0";};
 generate();
}