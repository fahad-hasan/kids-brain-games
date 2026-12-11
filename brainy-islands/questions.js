/* Brainy Islands question bank.
   Most questions are built from rules and checked word lists (so every answer is worked out, not typed by hand),
   plus hand-written questions and reading passages. Every question has a stable id so the app can remember
   which ones each player has already answered. Run `node check-questions.js` after any change. */
(function(){
/* ---------- helpers ---------- */
const h32=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rngFor=s=>{let a=h32(s);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const shuf=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pickOne=(a,r)=>a[Math.floor(r()*a.length)];
const cap1=s=>s[0].toUpperCase()+s.slice(1);
const and=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];

const range=(a,b)=>{const o=[];for(let i=a;i<=b;i++)o.push(i);return o};
const OUT={maths:[],verbal:[],nonverbal:[],writing:[]};
// keep at most n items of a family, chosen the same way every time
function family(subj,tpl,list,n){const r=rngFor("cap:"+tpl);shuf(list.filter(Boolean),r).slice(0,n).forEach(it=>{it.tpl=tpl;OUT[subj].push(it)})}
// multiple choice: correct first, then the first three different wrong answers
function MC(id,q,correct,wrong,e,h,v){correct=String(correct);const w=[];for(const x of wrong){if(x==null)continue;const s=String(x);if(s!==correct&&!w.includes(s))w.push(s);if(w.length===3)break}if(w.length<3)return null;const o={id,t:"mc",q,opts:[correct,...w],e,h};if(v)o.v=v;return o}
function NUM(id,q,a,e,h,v){const o={id,t:"num",q,a:String(a),e,h};if(v)o.v=v;return o}
// wrong number answers near the right one, never negative
const near=(ans,r,traps=[])=>[...traps,...shuf([ans+1,ans-1,ans+2,ans-2,ans+3,...(ans>=12?[ans+10,ans-10]:[])],r)].filter(x=>x>0&&x!==ans);
const either=(id,q,ans,traps,e,h,v,numShare=.3)=>{const r=rngFor("fmt:"+id);return r()<numShare?NUM(id,q,ans,e,h,v):MC(id,q,ans,near(ans,r,traps),e,h,v)};
const NAMES=[["Sam","he","his"],["Mia","she","her"],["Ben","he","his"],["Ava","she","her"],["Leo","he","his"],["Zara","she","her"],["Max","he","his"],["Ella","she","her"],["Noah","he","his"],["Ruby","she","her"],["Omar","he","his"],["Isla","she","her"],["Kai","he","his"],["Priya","she","her"],["Jack","he","his"],["Lily","she","her"],["Ari","he","his"],["Chloe","she","her"],["Tom","he","his"],["Grace","she","her"]];
const THINGS=["stickers","marbles","shells","cards","crayons","stamps","beads","apples","lollies","toy cars","books","balloons","pencils","rocks","buttons","feathers"];
const who=(r)=>{const n=pickOne(NAMES,r);return{N:n[0],p:n[1],P:cap1(n[1]),pos:n[2],obj:n[1]==="he"?"him":"her"}};
const two=(r)=>{const a=pickOne(NAMES,r);let b;do{b=pickOne(NAMES,r)}while(b===a);return[{N:a[0],p:a[1]},{N:b[0],p:b[1]}]};
const ORD=["","1st","2nd","3rd","4th","5th","6th","7th","8th","9th","10th"];
const DAYS=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const ICONS=["book","apple","star","fish","balloon","pencil"];
const PLUR={book:"books",apple:"apples",star:"stars",fish:"fish",balloon:"balloons",pencil:"pencils"};
const grp=(i,n)=>n<1||n>8?null:`@n-${i}-${n}`;

/* ---------- MATHS ---------- */
(function(){
const L=[];let T;
// adding across ten
T=[];for(const a of range(6,12))for(const b of range(4,9)){const s=a+b;if(s<=10||s>20)continue;const id=`m-add:${a}+${b}`;
 const e=a<10?`${a} + ${10-a} = 10, then ${b-(10-a)} more makes ${s}.`:`Count on ${b} from ${a}: ${s}.`;
 T.push(either(id,`What is ${a} + ${b}?`,s,[s-10],e,a<10?"Make 10 first, then add what is left.":"Count on from the bigger number."))}
family("maths","m-add",T,30);
// taking away across ten
T=[];for(const a of range(11,19))for(const b of range(3,9)){if(a%10>=b)continue;const d=a-b,id=`m-sub:${a}-${b}`;
 T.push(either(id,`What is ${a} − ${b}?`,d,[d+10],`${a} − ${a-10} = 10, then take away ${b-(a-10)} more to get ${d}.`,"Take away to get to 10 first, then take away the rest."))}
family("maths","m-sub",T,30);
// missing numbers
T=[];for(const a of range(3,12))for(const c of range(11,20)){const k=c-a;if(k<2||k>9)continue;const id=`m-miss+:${a}:${c}`;
 T.push(either(id,`${a} + ? = ${c}\nWhat is the missing number?`,k,[c],`${a} + ${k} = ${c}.`,`Count on from ${a} until you reach ${c}.`,null,.4))}
family("maths","m-miss+",T,30);
T=[];for(const c of range(11,20))for(const k of range(3,9)){const d=c-k,id=`m-miss-:${c}:${k}`;
 T.push(either(id,`${c} − ? = ${d}\nWhat is the missing number?`,k,[d,c],`${d} + ${k} = ${c}, so ${c} − ${k} = ${d}.`,`Count up from ${d} to ${c}.`,null,.4))}
family("maths","m-miss-",T,25);
// word problems
T=[];for(const a of range(5,14))for(const b of range(3,9)){const id=`m-wadd:${a}:${b}`,r=rngFor(id),w=who(r),o=pickOne(THINGS,r);
 T.push(either(id,`${w.N} has ${a} ${o}. ${w.P} gets ${b} more. How many ${o} does ${w.p} have now?`,a+b,[a-b>0?a-b:a+b+1],`${a} + ${b} = ${a+b}.`,"Getting more means add."))}
family("maths","m-wadd",T,30);
T=[];for(const a of range(9,18))for(const b of range(3,8)){if(a-b<2)continue;const id=`m-wsub:${a}:${b}`,r=rngFor(id),w=who(r),o=pickOne(THINGS,r);
 T.push(either(id,`${w.N} had ${a} ${o}. ${w.P} gave ${b} to a friend. How many ${o} does ${w.p} have left?`,a-b,[a+b],`${a} − ${b} = ${a-b}.`,"Giving some away means take away."))}
family("maths","m-wsub",T,30);
T=[];for(const a of range(6,14))for(const b of range(2,6))for(const c of range(2,8)){const res=a+b-c;if(res<1||c===b)continue;const id=`m-w2:${a}:${b}:${c}`,r=rngFor(id),w=who(r),o=pickOne(THINGS,r);
 T.push(either(id,`${w.N} has ${a} ${o}. ${w.P} gets ${b} more, then gives ${c} away. How many ${o} does ${w.p} have now?`,res,[a+b,a-c],`${a} + ${b} = ${a+b}, then ${a+b} − ${c} = ${res}.`,"Do it in two steps: add first, then take away."))}
family("maths","m-w2",T,30);
T=[];for(const a of range(8,18))for(const b of range(3,a-2)){const id=`m-diff:${a}:${b}`,r=rngFor(id),[x,y]=two(r),o=pickOne(THINGS,r);
 T.push(either(id,`${x.N} has ${a} ${o}. ${y.N} has ${b} ${o}. How many more ${o} does ${x.N} have than ${y.N}?`,a-b,[a+b],`${a} − ${b} = ${a-b}.`,"Find the difference: count up from the smaller number to the bigger one."))}
family("maths","m-diff",T,30);
T=[];for(const a of range(4,10))for(const b of range(2,5)){let id=`m-more:${a}:${b}`,r=rngFor(id),[x,y]=two(r),o=pickOne(THINGS,r);
 T.push(either(id,`${x.N} has ${a} ${o}. ${y.N} has ${b} more than ${x.N}. How many ${o} does ${y.N} have?`,a+b,[a-b,b],`${a} + ${b} = ${a+b}.`,`${y.N} has the same as ${x.N}, and then ${b} more.`));
 id=`m-tog:${a}:${b}`;r=rngFor(id);[x,y]=two(r);o=pickOne(THINGS,r);
 T.push(either(id,`${x.N} has ${a} ${o}. ${y.N} has ${b} more than ${x.N}. How many ${o} do they have altogether?`,2*a+b,[a+b,2*a],`${y.N} has ${a} + ${b} = ${a+b}. Together: ${a} + ${a+b} = ${2*a+b}.`,`First work out how many ${y.N} has.`))}
family("maths","m-more",T,35);
// doubles and halves
T=[];for(const n of range(6,20))T.push(either(`m-dbl:${n}`,`What is double ${n}?`,2*n,[n+2,n<10?11*n:2*n+10],`Double ${n} means ${n} + ${n} = ${2*n}.`,"Double means add the number to itself."));
for(const n of range(3,15))T.push(either(`m-half:${n}`,`What is half of ${2*n}?`,n,[2*n-n-1>0?n-1:n+2,2*n],`${n} + ${n} = ${2*n}, so half of ${2*n} is ${n}.`,`Which number added to itself makes ${2*n}?`));
family("maths","m-dblhalf",T,28);
// equal groups and sharing
const CONT=[["bags","apples"],["boxes","cakes"],["plates","biscuits"],["vases","flowers"],["nests","eggs"],["bowls","fish"],["trees","birds"],["packets","stickers"]];
T=[];for(const [c,o] of CONT)for(const g of range(2,5))for(const k of [2,3,4,5,10]){if(g*k>30)continue;const id=`m-grp:${c}:${g}:${k}`;
 T.push(either(id,`There are ${g} ${c}. Each one has ${k} ${o}. How many ${o} are there altogether?`,g*k,[g+k,g*k+k],`${Array(g).fill(k).join(" + ")} = ${g*k}.`,`Count in ${k}s, ${g} times.`))}
family("maths","m-groups",T,30);
T=[];for(const g of range(2,4))for(const each of range(2,6)){for(const o of ["sweets","stickers","grapes","cards","marbles"]){const tot=g*each,id=`m-share:${o}:${g}:${each}`;
 T.push(either(id,`${tot} ${o} are shared equally between ${g} friends. How many ${o} does each friend get?`,each,[tot-g,g],`${Array(g).fill(each).join(" + ")} = ${tot}, so each friend gets ${each}.`,"Share them out one at a time, like dealing cards."))}}
family("maths","m-share",T,25);
// number patterns
T=[];for(const step of [2,3,4,5,10,-2,-3,-5,-10])for(const start of range(1,60)){const t=[0,1,2,3].map(i=>start+i*step),nx=start+4*step;if(Math.min(...t,nx)<0||Math.max(...t,nx)>100)continue;
 if(step===10&&start>9)continue;if(Math.abs(step)===5&&start%5!==0&&start>20)continue;
 const id=`m-seq:${start}:${step}`,r=rngFor(id),mid=r()<.35,s=Math.abs(step),word=step>0?"Add":"Take away";
 if(mid){const seq=[0,1,2,3,4].map(i=>start+i*step),ans=seq[2];T.push(either(id,`What number is missing?\n${seq[0]}, ${seq[1]}, ?, ${seq[3]}, ${seq[4]}`,ans,[ans+s],`${word} ${s} each time: ${seq.join(", ")}.`,"How much does it go up or down each time?"))}
 else T.push(either(id,`What number comes next?\n${t.join(", ")}, ?`,nx,[t[3]-step],`${word} ${s} each time: ${t[3]} ${step>0?"+":"−"} ${s} = ${nx}.`,"How much does it go up or down each time?"))}
family("maths","m-seq",T,50);
// place value
T=[];for(const t of range(2,9))for(const o of range(1,9)){if(t===o)continue;const n=10*t+o;
 T.push(MC(`m-pv:${t}:${o}`,`Which number has ${t} tens and ${o} ${o===1?"one":"ones"}?`,n,[10*o+t,`${t}0${o}`,t+o],`${t} tens is ${10*t}, plus ${o} ${o===1?"one":"ones"} makes ${n}.`,"The tens digit comes first, then the ones."))}
family("maths","m-pv",T,30);
T=[];for(const n of range(21,89)){const up=rngFor("m-10:"+n)()<.5,ans=up?n+10:n-10;
 T.push(either(`m-10:${n}`,`What number is 10 ${up?"more":"less"} than ${n}?`,ans,[up?n+1:n-1,up?n-10:n+10,up?n+11:n-11],`Only the tens digit changes: ${n} becomes ${ans}.`,`When you ${up?"add":"take away"} 10, only the tens digit changes.`))}
family("maths","m-ten",T,35);
// comparing numbers
T=[];for(const a of range(1,9))for(const b of range(1,9)){if(a===b)continue;const nums=[10*a+b,10*b+a,10*a,10*b];if(new Set(nums).size<4)continue;
 const big=Math.max(...nums),small=Math.min(...nums);
 T.push(MC(`m-big:${a}:${b}`,"Which number is the biggest?",big,nums.filter(x=>x!==big),`${big} is the biggest. Compare the tens first. If the tens are the same, compare the ones.`,"Look at the tens first."));
 T.push(MC(`m-small:${a}:${b}`,"Which number is the smallest?",small,nums.filter(x=>x!==small),`${small} is the smallest. Compare the tens first. If the tens are the same, compare the ones.`,"Look at the tens first."))}
family("maths","m-compare",T,30);
// odd and even
T=[];for(let i=0;i<40;i++){const id=`m-oe:${i}`,r=rngFor(id),odd=r()<.5;const mk=wantOdd=>{let n;do{n=10+Math.floor(r()*80)}while((n%2===1)!==wantOdd);return n};
 const ans=mk(odd),others=[];while(others.length<3){const n=mk(!odd);if(!others.includes(n))others.push(n)}
 T.push(MC(id,`Which number is ${odd?"odd":"even"}?`,ans,others,`${odd?"Odd":"Even"} numbers end in ${odd?"1, 3, 5, 7 or 9":"0, 2, 4, 6 or 8"}. ${ans} ends in ${ans%10}.`,"Look at the last digit of each number."))}
family("maths","m-oddeven",T,25);
// money
const fmt=c=>c===100?"$1":c>100?`$${(c/100).toFixed(2)}`:`${c}c`;
T=[];for(const c1 of [50,20,10,5])for(const c2 of [20,10,5])for(const k of [2,3]){const tot=c1+k*c2;if(tot>100||c1===c2)continue;
 T.push(MC(`m-coins:${c1}:${c2}:${k}`,`You have a ${c1}c coin and ${["","","two","three"][k]} ${c2}c coins. How much money is that altogether?`,fmt(tot),[fmt(c1+c2),fmt(c1+(k+1)*c2),fmt(tot+5),fmt(tot-5)],`${c1} + ${Array(k).fill(c2).join(" + ")} = ${tot} cents.${tot===100?" 100 cents is $1.":""}`,`Start at ${c1}, then count on in ${c2}s.`))}
family("maths","m-coins",T,25);
const ITEMS=[["pencil","pencils"],["rubber","rubbers"],["sticker","stickers"],["lolly","lollies"],["apple","apples"],["balloon","balloons"]];
T=[];for(const [s,p] of ITEMS)for(const c of [5,10,20,30])for(const k of [2,3,4]){const tot=c*k;if(tot>100)continue;
 T.push(MC(`m-buy:${s}:${c}:${k}`,`A ${s} costs ${c}c. How much do ${k} ${p} cost?`,fmt(tot),[fmt(c+k),fmt(tot+c),fmt(tot-c)],`${Array(k).fill(c).join(" + ")} = ${tot} cents.${tot===100?" That is $1.":""}`,`Count in ${c}s, ${k} times.`))}
for(const [s] of ITEMS)for(const c of [15,20,25,30,35,40,45]){const ch=50-c;
 T.push(MC(`m-change:${s}:${c}`,`You buy a ${s} for ${c}c and pay with a 50c coin. How much change do you get?`,fmt(ch),[fmt(c),fmt(ch+5),fmt(ch+10),fmt(100-c)],`${c} + ${ch} = 50, so the change is ${ch}c.`,`Count up from ${c} to 50.`))}
family("maths","m-shop",T,35);
// clocks
T=[];for(const h of range(1,12)){const nx=h%12+1,pv=(h+10)%12+1;
 T.push(MC(`m-clk0:${h}`,"What time does this clock show?",`${h} o'clock`,[h===12?"6 o'clock":"12 o'clock",`Half past ${h}`,`${nx} o'clock`,`${pv} o'clock`],`The long hand points to 12, so it is o'clock. The short hand points to ${h}.`,"The short hand shows the hour. The long hand on 12 means o'clock.",{clock:[h,0]}));
 T.push(MC(`m-clk30:${h}`,"What time does this clock show?",`Half past ${h}`,[`Half past ${nx}`,`${h} o'clock`,`${nx} o'clock`,`Half past ${pv}`],`The long hand on 6 means half past. The short hand is between ${h} and ${nx}, so it is half past ${h}.`,"The long hand on 6 means half past. Which number has the short hand just gone past?",{clock:[h,30]}));
 T.push(MC(`m-clk15:${h}`,"What time does this clock show?",`Quarter past ${h}`,[`Quarter to ${h}`,`Half past ${h}`,`Quarter past ${nx}`,`3 o'clock`],`The long hand on 3 means quarter past. The short hand has just gone past ${h}.`,"The long hand on 3 means quarter past.",{clock:[h,15]}))}
family("maths","m-clock",T,36);
// days of the week
T=[];DAYS.forEach((d,i)=>{for(const k of range(1,5)){const ans=DAYS[(i+k)%7];
 T.push(MC(`m-dayf:${i}:${k}`,`Today is ${d}. What day will it be in ${k} day${k>1?"s":""}?`,ans,[DAYS[(i+k+1)%7],DAYS[(i+k+6)%7],DAYS[(i+7-k)%7]],`Count on ${k} from ${d}: ${range(1,k).map(j=>DAYS[(i+j)%7]).join(", ")}.`,`Say the days after ${d} and count ${k}.`))}
 for(const k of [1,2,3]){const ans=DAYS[(i+7-k)%7];
 T.push(MC(`m-dayb:${i}:${k}`,`Today is ${d}. What day was it ${k} day${k>1?"s":""} ago?`,ans,[DAYS[(i+k)%7],DAYS[(i+8-k)%7],DAYS[(i+6-k)%7]],`Count back ${k} from ${d}: ${range(1,k).map(j=>DAYS[(i+7-j)%7]).join(", ")}.`,"Say the days backwards."))}
 T.push(MC(`m-dayty:${i}`,`Tomorrow is ${d}. What day was yesterday?`,DAYS[(i+5)%7],[DAYS[(i+6)%7],DAYS[(i+1)%7],DAYS[(i+4)%7]],`If tomorrow is ${d}, today is ${DAYS[(i+6)%7]}, so yesterday was ${DAYS[(i+5)%7]}.`,`If tomorrow is ${d}, what day is today?`))});
family("maths","m-days",T,30);
// picture problems
T=[];for(const ic of ICONS){const pl=PLUR[ic];
 for(const b of [2,3,4]){const id=`m-pdbl:${ic}:${b}`,r=rngFor(id),w=who(r);T.push(MC(id,`${w.N} has these ${pl}. ${w.P} gets the same number again. Which picture shows how many ${w.p} has now?`,grp(ic,2*b),[grp(ic,2*b-1),grp(ic,2*b+1),grp(ic,b)],`${w.N} had ${b}. The same again is ${b} + ${b} = ${2*b}.`,"The same number again means double.",{seq:[`n-${ic}-${b}`]}))}
 for(const b of [4,6,8]){T.push(MC(`m-phalf:${ic}:${b}`,`Which picture shows half of these ${pl}?`,grp(ic,b/2),[grp(ic,b/2+1),grp(ic,b/2-1),grp(ic,b)],`There are ${b}. Half of ${b} is ${b/2}.`,`Which number added to itself makes ${b}?`,{seq:[`n-${ic}-${b}`]}))}
 for(const b of range(2,5))for(const k of range(1,3)){if(b+k>8)continue;const id=`m-padd:${ic}:${b}:${k}`,r=rngFor(id),w=who(r);T.push(MC(id,`${w.N} has these ${pl}. ${w.P} gets ${k} more. Which picture shows how many ${w.p} has now?`,grp(ic,b+k),[grp(ic,b+k+1),grp(ic,b),grp(ic,b+k-1),grp(ic,b-k)],`${b} + ${k} = ${b+k}.`,`Count the ${pl}, then count on ${k}.`,{seq:[`n-${ic}-${b}`]}))}
 for(const b of range(4,8))for(const k of range(1,3)){const id=`m-psub:${ic}:${b}:${k}`,r=rngFor(id),w=who(r);T.push(MC(id,`${w.N} had these ${pl}. ${w.P} gave ${k} away. Which picture shows how many ${w.p} has left?`,grp(ic,b-k),[grp(ic,b-k+1),grp(ic,b-k-1),grp(ic,b),grp(ic,Math.min(8,b+k))],`${b} − ${k} = ${b-k}.`,`Count the ${pl}, then take away ${k}.`,{seq:[`n-${ic}-${b}`]}))}
 const r=rngFor("m-pmost:"+ic);for(const most of [true,false]){const c=shuf(range(3,8),r).slice(0,4),ans=most?Math.max(...c):Math.min(...c);T.push(MC(`m-pmost:${ic}:${most}`,`Which picture has the ${most?"most":"fewest"} ${pl}?`,grp(ic,ans),c.filter(x=>x!==ans).map(x=>grp(ic,x)),`${ans} is the ${most?"biggest":"smallest"} number of ${pl}.`,"Count each group carefully, then compare."))}}
family("maths","m-pic",T,55);
T=[];for(const a of range(4,8))for(const b of range(2,a-1)){const id=`m-pdiff:${a}:${b}`,r=rngFor(id),[i1,i2]=shuf(ICONS,r);
 T.push(NUM(id,`How many more ${PLUR[i1]} are there than ${PLUR[i2]}?`,a-b,`${a} ${PLUR[i1]} and ${b} ${PLUR[i2]}. ${a} − ${b} = ${a-b}.`,`Count the ${PLUR[i1]}, count the ${PLUR[i2]}, then find the difference.`,{seq:[`n-${i1}-${a}`,`n-${i2}-${b}`]}))}
family("maths","m-picdiff",T,20);
T=[];for(let i=0;i<30;i++){const id=`m-porder:${i}`,r=rngFor(id),ic=pickOne(ICONS,r),c=shuf(range(1,8),r).slice(0,r()<.5?3:4).sort((x,y)=>x-y);
 T.push({id,t:"order",q:`Put the groups in order, fewest ${PLUR[ic]} first.`,items:c.map(n=>grp(ic,n)),h:"Count each group, then start with the smallest number.",e:`${c.join(", ")}.`})}
family("maths","m-picorder",T,15);
// weighing
const PAIRS=[["melon","melons","apple","apples"],["pumpkin","pumpkins","potato","potatoes"],["pineapple","pineapples","banana","bananas"],["cake","cakes","cupcake","cupcakes"],["dog","dogs","cat","cats"]];
T=[];for(const [b1,bp,s1,sp] of PAIRS)for(const k of [2,3])for(const m of [2,3,4]){const ans=k*m;
 T.push(MC(`m-weigh:${b1}:${k}:${m}`,`1 ${b1} weighs the same as ${k} ${sp}. How many ${sp} weigh the same as ${m} ${bp}?`,ans,[k+m,ans+1,ans-1,ans+k],`Each ${b1} matches ${k} ${sp}: ${Array(m).fill(k).join(" + ")} = ${ans}.`,`Each ${b1} is the same as ${k} ${sp}.`))}
family("maths","m-weigh",T,20);
// corners and sides
const SH=[["triangle",3],["square",4],["rectangle",4]];
T=[];for(const [s1,c1] of SH)for(const [s2,c2] of SH)for(const n1 of [1,2,3])for(const n2 of [1,2]){if(s1===s2)continue;const prop=rngFor(`m-cs:${s1}${s2}${n1}${n2}`)()<.5?"corners":"sides",ans=n1*c1+n2*c2,pl=(s,n)=>`${n} ${s}${n>1?"s":""}`;
 T.push(either(`m-cs:${s1}:${s2}:${n1}:${n2}:${prop}`,`How many ${prop} do ${pl(s1,n1)} and ${pl(s2,n2)} have altogether?`,ans,[c1+c2],`A ${s1} has ${c1} ${prop} and a ${s2} has ${c2}. ${Array(n1).fill(c1).concat(Array(n2).fill(c2)).join(" + ")} = ${ans}.`,`Count the ${prop} on one of each shape first.`))}
family("maths","m-corners",T,20);
// lines of people
T=[];for(const k of range(2,6))for(const b of range(1,5)){const id=`m-line:${k}:${b}`,r=rngFor(id),w=who(r);
 T.push(either(id,`${w.N} is ${ORD[k]} in a line. There are ${b} people behind ${w.obj}. How many people are in the line?`,k+b,[k+b-1,b+1],`${k-1} in front, then ${w.N}, then ${b} behind: ${k-1} + 1 + ${b} = ${k+b}.`,`Draw it: ${k-1} people, then ${w.N}, then ${b} more.`))}
for(const f of range(2,6))for(const bk of range(2,5)){const id=`m-fb:${f}:${bk}`,r=rngFor(id),w=who(r),ans=f+bk-1;
 T.push(MC(id,`${w.N} is ${ORD[f]} from the front and ${ORD[bk]} from the back of a line. How many people are in the line?`,ans,[f+bk,f+bk+1,ans-1],`If you add ${f} and ${bk}, ${w.N} is counted twice. So ${f} + ${bk} − 1 = ${ans}.`,`Draw the line. Don't count ${w.N} twice!`))}
family("maths","m-line",T,25);
// ages
T=[];for(const a of range(4,8))for(const d of range(2,4))for(const y of range(1,3)){const id=`m-age:${a}:${d}:${y}`,r=rngFor(id),w=who(r),sis=r()<.5,sib=sis?"sister":"brother",sp=sis?"she":"he",ans=a+d+y;
 T.push(either(id,`${w.N} is ${a}. ${cap1(w.pos)} ${sib} is ${d} years older. How old will ${w.pos} ${sib} be in ${y} year${y>1?"s":""}?`,ans,[a+d,a+y],`${cap1(sp)} is ${a} + ${d} = ${a+d} now. In ${y} year${y>1?"s":""}: ${a+d} + ${y} = ${ans}.`,`First work out how old ${w.pos} ${sib} is now.`))}
family("maths","m-age",T,20);
// shape codes
T=[];for(const a of range(2,6))for(const b of range(2,6)){if(a===b)continue;
 for(const [ex,val] of [["▲ + ● + ●",a+2*b],["▲ + ▲ + ●",2*a+b],["● + ● + ●",3*b],["▲ + ▲ + ▲ + ●",3*a+b]]){const id=`m-sym:${a}:${b}:${ex}`;
 T.push(either(id,`If ▲ = ${a} and ● = ${b}, what is ${ex}?`,val,[a+b],`Swap each shape for its number: ${ex.replace(/▲/g,a).replace(/●/g,b)} = ${val}.`,"Swap each shape for its number, then add."))}}
family("maths","m-symbol",T,25);
// fact families
T=[];for(const a of range(4,9))for(const b of range(5,9)){const c=a+b;
 T.push(MC(`m-fact:${a}:${b}`,`If ${a} + ${b} = ${c}, what is ${c} − ${b}?`,a,[b,c,a+1,a-1],`Adding and taking away undo each other. ${c} − ${b} = ${a}.`,`Look at the sum you already know.`))}
family("maths","m-fact",T,20);
// tap and order
T=[];for(const tot of [10,12,15])for(let i=0;i<8;i++){const id=`m-msum:${tot}:${i}`,r=rngFor(id),yes=[],no=[];
 while(yes.length<3){const a=1+Math.floor(r()*(tot-2)),s=`${a} + ${tot-a}`;if(tot-a>0&&!yes.includes(s))yes.push(s)}
 while(no.length<3){const a=1+Math.floor(r()*(tot-1)),b=1+Math.floor(r()*9),s=`${a} + ${b}`;if(a+b!==tot&&!no.includes(s))no.push(s)}
 const items=shuf([...yes.map(s=>[s,1]),...no.map(s=>[s,0])],r);
 T.push({id,t:"multi",q:`Tap every sum that makes ${tot}.`,items:items.map(x=>x[0]),ok:items.map((x,j)=>x[1]?j:-1).filter(j=>j>=0),h:"Work out each sum one at a time.",e:`${and(yes)} all make ${tot}. ${and(no.map(s=>`${s} = ${s.split(" + ").reduce((a,b)=>a+ +b,0)}`))}, so they don't.`})}
family("maths","m-multisum",T,18);
T=[];for(let i=0;i<30;i++){const id=`m-ord:${i}`,r=rngFor(id),desc=r()<.35,s=new Set();const t0=1+Math.floor(r()*8),want=r()<.5?4:5;
 while(s.size<want){const t=r()<.5?t0:1+Math.floor(r()*9);s.add(10*t+Math.floor(r()*10))}
 const n=[...s].sort((x,y)=>desc?y-x:x-y);
 T.push({id,t:"order",q:`Put these numbers in order, ${desc?"biggest":"smallest"} first.`,items:n.map(String),h:"Compare the tens first. If the tens are the same, look at the ones.",e:`${n.join(", ")}.`})}
family("maths","m-order",T,25);
T=[];for(let i=0;i<30;i++){const id=`m-moe:${i}`,r=rngFor(id),odd=r()<.5,s=new Set(),items=[];
 while(items.length<6){const n=1+Math.floor(r()*60);if(s.has(n))continue;const isO=n%2===1;if(items.filter(x=>(x%2===1)===odd).length>=3&&isO===odd)continue;if(items.filter(x=>(x%2===1)!==odd).length>=3&&isO!==odd)continue;s.add(n);items.push(n)}
 T.push({id,t:"multi",q:`Tap every ${odd?"odd":"even"} number.`,items:items.map(String),ok:items.map((x,j)=>(x%2===1)===odd?j:-1).filter(j=>j>=0),h:`${odd?"Odd":"Even"} numbers end in ${odd?"1, 3, 5, 7 or 9":"0, 2, 4, 6 or 8"}.`,e:`${and(items.filter(x=>(x%2===1)===odd))} are ${odd?"odd":"even"}: they end in ${odd?"1, 3, 5, 7 or 9":"0, 2, 4, 6 or 8"}. ${and(items.filter(x=>(x%2===1)!==odd))} are ${odd?"even":"odd"}.`})}
family("maths","m-multioe",T,18);
})();

/* ---------- NON-VERBAL ---------- */
(function(){
const CN={r:"red",b:"blue",y:"yellow",g:"green",k:"black",o:"white"},SN={c:"circle",s:"square",t:"triangle",d:"diamond",a:"arrow"},DIR=["up","right","down","left"];
const COLS=["r","b","y","g"],SHP=["c","s","t","d"];
const tk=(c,s,r=0,small=false)=>`${c}${s}${r?r:""}${small?".":""}`;
const nm=t=>{const small=t.endsWith(".");if(small)t=t.slice(0,-1);const c=t[0],s=t[1],r=+(t[2]||0);return `${small?"small ":""}${CN[c]} ${SN[s]}${s==="a"?" pointing "+DIR[r]:""}`};
const at=t=>"@"+t;
const L=(subj,tpl,list,n)=>family("nonverbal",tpl,list,n);
let T;
// repeating patterns
const PAT={AB:[0,1],AAB:[0,0,1],ABB:[0,1,1],ABC:[0,1,2],AABB:[0,0,1,1],ABAC:[0,1,0,2]};
T=[];for(const [pn,cyc] of Object.entries(PAT))for(let i=0;i<24;i++){const id=`n-pat:${pn}:${i}`,r=rngFor(id),k=Math.max(...cyc)+1;
 const all=shuf(COLS.flatMap(c=>SHP.map(s=>tk(c,s))),r),toks=all.slice(0,k);
 const shown=cyc.length*2+Math.floor(r()*cyc.length),seq=range(0,shown-1).map(j=>toks[cyc[j%cyc.length]]),ans=toks[cyc[shown%cyc.length]];
 const near=all.slice(k).filter(x=>x[0]===ans[0]||x[1]===ans[1]);
 T.push(MC(id,"What comes next?",at(ans),[...toks.filter(x=>x!==ans).map(at),...near.map(at)],`The pattern repeats: ${cyc.map(j=>nm(toks[j])).join(", ")}. Next is the ${nm(ans)}.`,"Find the group of shapes that repeats, then say it out loud.",{seq:[...seq,"?"]}))}
L(0,"n-pattern",T,90);
// size and colour-fill patterns
T=[];for(const s of SHP)for(const kind of ["size","fill","both"])for(const off of [0,1]){const id=`n-pat2:${s}:${kind}:${off}`;
 const A=kind==="size"?tk("o",s):kind==="fill"?tk("k",s):tk("k",s),B=kind==="size"?tk("o",s,0,true):kind==="fill"?tk("o",s):tk("o",s,0,true);
 const n=5+off,seq=range(0,n-1).map(j=>j%2?B:A),ans=n%2?B:A,other=ans===A?B:A;
 const wrong=[other,kind==="size"?tk("k",s,0,ans.endsWith(".")):tk(ans[0],s,0,!ans.endsWith(".")),tk(ans[0]==="k"?"o":"k",s,0,ans.endsWith(".")),tk(ans[0],s==="c"?"s":"c",0,ans.endsWith("."))];
 T.push(MC(id,"What comes next?",at(ans),wrong.map(at),`The shapes take turns: ${nm(A)}, then ${nm(B)}. Next is the ${nm(ans)}.`,kind==="size"?"Look at the size of each shape.":kind==="fill"?"Look at whether each shape is black or white.":"Look at the colour and the size of each shape.",{seq:[...seq,"?"]}))}
L(0,"n-pattern2",T,20);
// turning patterns
T=[];for(const s of ["a","t"])for(const st of [0,1,2,3])for(const step of [1,3,2]){const id=`n-turn:${s}:${st}:${step}`,r=rngFor(id),c=pickOne(s==="a"?COLS:["k","r","b","g"],r);
 const seq=[0,1,2,3].map(j=>tk(c,s,(st+j*step)%4)),ans=tk(c,s,(st+4*step)%4);
 const how=step===1?"a quarter turn the way clock hands go":step===3?"a quarter turn the opposite way to clock hands":"a half turn";
 T.push(MC(id,"What comes next?",at(ans),[0,1,2,3].map(x=>at(tk(c,s,x))),`The ${SN[s]} makes ${how} each time. Next it points ${DIR[(st+4*step)%4]}.`,`Watch which way the ${s==="a"?"arrow":"point of the triangle"} faces each time.`,{seq:[...seq,"?"]}))}
L(0,"n-turns",T,24);
// odd one out with 5 pictures (like the sample paper)
T=[];for(const s of SHP)for(const c1 of COLS)for(const c2 of COLS){if(c1===c2)continue;const id=`n-oddc:${s}:${c1}:${c2}`;T.push(ODD(id,"Which shape does not belong with the others?",at(tk(c2,s)),[at(tk(c1,s))],`This one is ${CN[c2]}. All the others are ${CN[c1]}.`,"Look closely at the colours."))}
L(0,"n-odd-colour",T,15);
T=[];for(const c of COLS)for(const s1 of SHP)for(const s2 of SHP){if(s1===s2)continue;T.push(ODD(`n-odds:${c}:${s1}:${s2}`,"Which shape does not belong with the others?",at(tk(c,s2)),[at(tk(c,s1))],`This one is a ${SN[s2]}. All the others are ${SN[s1]}s.`,"Look closely at each shape."))}
L(0,"n-odd-shape",T,15);
T=[];for(const c of ["k","o",...COLS])for(const s of SHP)for(const small of [true,false]){T.push(ODD(`n-oddz:${c}:${s}:${small}`,"Which shape does not belong with the others?",at(tk(c,s,0,small)),[at(tk(c,s,0,!small))],`This ${SN[s]} is ${small?"smaller":"bigger"} than the others.`,"Look at the size of each shape."))}
L(0,"n-odd-size",T,10);
T=[];for(const s of SHP)for(const odd of ["k","o"]){T.push(ODD(`n-oddf:${s}:${odd}`,"Which shape does not belong with the others?",at(tk(odd,s)),[at(tk(odd==="k"?"o":"k",s))],`This ${SN[s]} is ${odd==="k"?"coloured in black":"white inside"}. The others are ${odd==="k"?"white inside":"black"}.`,"Look at the inside of each shape."))}
L(0,"n-odd-fill",T,8);
T=[];for(const s of ["a","t"])for(const base of [0,1,2,3])for(const d of [1,2,3]){const c=s==="a"?"b":"k",odd=(base+d)%4;T.push(ODD(`n-oddr:${s}:${base}:${d}`,`Which ${SN[s]} does not belong with the others?`,at(tk(c,s,odd)),[at(tk(c,s,base))],`This ${SN[s]} points ${DIR[odd]}. All the others point ${DIR[base]}.`,`Which way does each ${SN[s]} point?`))}
L(0,"n-odd-turn",T,12);
// odd one out where the other things change (harder, 4 pictures)
T=[];for(let i=0;i<40;i++){const id=`n-oddmix:${i}`,r=rngFor(id),kind=["shape","colour","dir"][i%3];let ans,others,e,h;
 if(kind==="shape"){const cs=shuf(COLS,r),[s1,s2]=shuf(SHP,r);others=cs.slice(0,3).map(c=>tk(c,s1));ans=tk(cs[3],s2);e=`The colours are all different, so colour doesn't matter. Three are ${SN[s1]}s and this one is a ${SN[s2]}.`;h="The colours are all different. What else could be the same?"}
 else if(kind==="colour"){const ss=shuf(SHP,r),[c1,c2]=shuf(COLS,r);others=ss.slice(0,3).map(s=>tk(c1,s));ans=tk(c2,ss[3]);e=`The shapes are all different, so shape doesn't matter. Three are ${CN[c1]} and this one is ${CN[c2]}.`;h="The shapes are all different. What else could be the same?"}
 else{const cs=shuf(COLS,r),d1=Math.floor(r()*4),d2=(d1+1+Math.floor(r()*3))%4;others=cs.slice(0,3).map(c=>tk(c,"a",d1));ans=tk(cs[3],"a",d2);e=`The colours don't matter. Three arrows point ${DIR[d1]} and this one points ${DIR[d2]}.`;h="Look at which way each arrow points, not the colour."}
 T.push(MC(id,"Which one is the odd one out?",at(ans),others.map(at),e,h))}
L(0,"n-odd-mixed",T,30);
// two-by-two grids: "they go together in the same way"
const Q2="Look at the top row. Do the same thing to the bottom row. What goes in the empty box?";
T=[];for(let i=0;i<200;i++){const id=`n-mx:${i}`,r=rngFor(id),kind=["shrink","grow","colour","shape","fill","turn","shrinkfill","flip"][i%8];
 const [c1,c2,c3]=shuf(COLS,r),[s1,s2,s3]=shuf(SHP,r);let A,A2,B,B2,wrong,e,h;
 if(kind==="shrink"||kind==="grow"){const sm=kind==="shrink";A=tk(c1,s1,0,!sm);A2=tk(c1,s1,0,sm);B=tk(c2,s2,0,!sm);B2=tk(c2,s2,0,sm);wrong=[B,A2,tk(c3,s2,0,sm)];e=`In the top row the ${SN[s1]} gets ${sm?"smaller":"bigger"} and stays ${CN[c1]}. So the ${CN[c2]} ${SN[s2]} gets ${sm?"smaller":"bigger"} too.`;h="What changes from the first box to the second? Only the size?"}
 else if(kind==="colour"){A=tk(c1,s1);A2=tk(c2,s1);B=tk(c1,s2);B2=tk(c2,s2);wrong=[B,A2,tk(c3,s2)];e=`${cap1(CN[c1])} changes to ${CN[c2]}, but the shape stays the same. So the ${CN[c1]} ${SN[s2]} becomes a ${CN[c2]} ${SN[s2]}.`;h="Does the colour change, or the shape?"}
 else if(kind==="shape"){A=tk(c1,s1);A2=tk(c1,s2);B=tk(c2,s1);B2=tk(c2,s2);wrong=[B,tk(c1,s2),tk(c2,s3)];e=`The ${SN[s1]} turns into a ${SN[s2]} and keeps its colour. So the ${CN[c2]} ${SN[s1]} becomes a ${CN[c2]} ${SN[s2]}.`;h="Does the colour change, or the shape?"}
 else if(kind==="fill"){const f=r()<.5?["k","o"]:["o","k"];A=tk(f[0],s1);A2=tk(f[1],s1);B=tk(f[0],s2);B2=tk(f[1],s2);wrong=[B,A2,tk(f[1],s2,0,true)];e=`The ${f[0]==="k"?"black":"white"} ${SN[s1]} becomes ${f[1]==="k"?"black":"white"}. So the ${SN[s2]} becomes ${f[1]==="k"?"black":"white"} too, and stays the same size.`;h="Look at the inside of the shapes."}
 else if(kind==="turn"){const s=r()<.5?"a":"t",c=s==="a"?c1:"k",cB=s==="a"?c2:"o",ra=Math.floor(r()*4),rb=(ra+1+Math.floor(r()*3))%4,step=r()<.5?2:1;A=tk(c,s,ra);A2=tk(c,s,(ra+step)%4);B=tk(cB,s,rb);B2=tk(cB,s,(rb+step)%4);wrong=[B,tk(cB,s,(rb+(step===2?1:3))%4),tk(c,s,(rb+step)%4)];e=`The first ${SN[s]} makes ${step===2?"a half turn":"a quarter turn the way clock hands go"}. So the bottom ${SN[s]} turns the same way: from ${DIR[rb]} to ${DIR[(rb+step)%4]}.`;h="Which way does it point before and after?"}
 else if(kind==="shrinkfill"){A=tk("o",s1);A2=tk("k",s1,0,true);B=tk("o",s2);B2=tk("k",s2,0,true);wrong=[tk("k",s2),tk("o",s2,0,true),tk("k",s1,0,true)];e=`The big white ${SN[s1]} becomes a small black ${SN[s1]}. So the big white ${SN[s2]} becomes a small black ${SN[s2]}.`;h="Two things change: the size and the colour."}
 else{A=tk("k","t");A2=tk("k","t",2);B=tk(c2,"a",0);B2=tk(c2,"a",2);if(r()<.5){A=tk(c1,"a",1);A2=tk(c1,"a",3);B=tk("o","t");B2=tk("o","t",2)}wrong=[B,A2,B2.replace(/[0-3](\.?)$/,"1$1")];e=`The top shape turns upside down. So the bottom shape turns upside down too.`;h="What happens to the first shape?"}
 T.push(MC(id,Q2,at(B2),wrong.map(at),e,h,{matrix:[A,A2,B,"?"]}))}
L(0,"n-matrix",T,150);
// three-by-three shape sudoku
T=[];for(let i=0;i<80;i++){const id=`n-lat:${i}`,r=rngFor(id),kind=i%4;let sym,out;
 if(kind===0){const c=pickOne(COLS,r),ss=shuf(SHP,r);sym=ss.slice(0,3).map(s=>tk(c,s));out=tk(c,ss[3])}
 else if(kind===1){const s=pickOne(SHP,r),cs=shuf(COLS,r);sym=cs.slice(0,3).map(c=>tk(c,s));out=tk(cs[3],s)}
 else if(kind===2){const c=pickOne(COLS,r),ds=shuf([0,1,2,3],r);sym=ds.slice(0,3).map(d=>tk(c,"a",d));out=tk(c,"a",ds[3])}
 else{const cs=shuf(COLS,r),ss=shuf(SHP,r);sym=[0,1,2].map(j=>tk(cs[j],ss[j]));out=tk(cs[3],ss[3])}
 const rp=shuf([0,1,2],r),cp=shuf([0,1,2],r),g=rp.map(a=>cp.map(b=>sym[(a+b)%3])),br=Math.floor(r()*3),bc=Math.floor(r()*3),ans=g[br][bc];
 const rowOthers=g[br].filter((_,j)=>j!==bc);g[br][bc]="?";
 T.push(MC(id,"Each row and each column has the same three shapes, one of each. What goes in the empty box?",at(ans),[...sym.filter(x=>x!==ans).map(at),at(out)],`That row already has the ${nm(rowOthers[0])} and the ${nm(rowOthers[1])}, so it needs the ${nm(ans)}.`,"Look along the row with the empty box. Which one is missing?",{latin:g}))}
L(0,"n-latin",T,60);
// counting
T=[];for(let i=0;i<80;i++){const id=`n-count:${i}`,r=rngFor(id),n=7+Math.floor(r()*3),seq=range(1,n).map(()=>tk(pickOne(COLS,r),pickOne(SHP,r)));const kind=i%3;let q,ok,e;
 if(kind===0){const s=pickOne(SHP,r);ok=seq.filter(x=>x[1]===s).length;q=`How many ${SN[s]}s can you see?`;e=`There are ${ok} ${SN[s]}s.`}
 else if(kind===1){const c=pickOne(COLS,r);ok=seq.filter(x=>x[0]===c).length;q=`How many ${CN[c]} shapes can you see?`;e=`There are ${ok} ${CN[c]} shapes.`}
 else{const s=pickOne(SHP,r);ok=seq.filter(x=>x[1]!==s).length;q=`How many shapes are NOT ${SN[s]}s?`;e=`${n} shapes, and ${n-ok} of them are ${SN[s]}s. ${n} − ${n-ok} = ${ok}.`}
 if(ok<2||ok>6)continue;
 T.push(either(id,q,ok,[],e,"Point at each one as you count it.",{seq},.4))}
L(0,"n-count",T,50);
// one arrow: turning and mirrors
T=[];for(const s of ["a","t"])for(const st of [0,1,2,3])for(const op of ["half","cw","ccw","mirror"]){const id=`n-move:${s}:${st}:${op}`,r=rngFor(id),c=s==="a"?pickOne(COLS,r):"k";
 const end=op==="half"?(st+2)%4:op==="cw"?(st+1)%4:op==="ccw"?(st+3)%4:(st%2?(st+2)%4:st);
 const q=op==="half"?`This ${SN[s]} makes a half turn. Which way does it point now?`:op==="cw"?`This ${SN[s]} makes a quarter turn the way clock hands go. Which way does it point now?`:op==="ccw"?`This ${SN[s]} makes a quarter turn the opposite way to clock hands. Which way does it point now?`:`A mirror stands beside this ${SN[s]}. What does it look like in the mirror?`;
 const e=op==="mirror"?(st%2?`A mirror at the side swaps left and right, so ${DIR[st]} becomes ${DIR[end]}.`:`A mirror at the side swaps left and right, but this ${SN[s]} points ${DIR[st]}, so it looks the same.`):`It started pointing ${DIR[st]}. After ${op==="half"?"a half turn":"a quarter turn"} it points ${DIR[end]}.`;
 T.push(MC(id,q,at(tk(c,s,end)),[0,1,2,3].filter(x=>x!==end).map(x=>at(tk(c,s,x))),e,op==="mirror"?"Hold your hand up to a mirror and point. What changes?":"Turn your body the same way to check.",{seq:[tk(c,s,st)]}))}
L(0,"n-move",T,30);
// faces
const EX=["happy","sad","neutral","surprised"];
T=[];for(const b of EX)for(const o of [...EX,"wink"]){if(o===b||(o==="wink"&&b!=="happy"))continue;
 T.push(ODD(`n-face:${b}:${o}`,"Which face does not belong with the others?",`@face-${o}`,[`@face-${b}`],o==="wink"?"This face has one eye closed. The others have both eyes open.":`This face is ${o==="neutral"?"not smiling or frowning":o}. The others are ${b==="neutral"?"not smiling or frowning":b}.`,o==="wink"?"Look closely at the eyes.":"Look closely at each mouth."))}
L(0,"n-faces",T,12);
T=[];for(const [pn,cyc] of [["AB",[0,1]],["AAB",[0,0,1]],["ABB",[0,1,1]],["ABC",[0,1,2]]])for(let i=0;i<8;i++){const id=`n-fpat:${pn}:${i}`,r=rngFor(id),f=shuf(EX,r),shown=cyc.length*2+Math.floor(r()*cyc.length);
 const seq=range(0,shown-1).map(j=>`face-${f[cyc[j%cyc.length]]}`),ans=`face-${f[cyc[shown%cyc.length]]}`;
 T.push(MC(id,"What comes next?","@"+ans,f.map(x=>"@face-"+x),`The faces repeat: ${cyc.map(j=>f[j]).join(", ")}. Next is a ${ans.slice(5)} face.`,"Say each face out loud and listen for the pattern.",{seq:[...seq,"?"]}))}
L(0,"n-facepat",T,16);
// logic grids
const PEOPLE=[["Amy","Ben","Cal"],["Zoe","Max","Ivy"],["Tom","Ana","Raj"],["Mia","Leo","Sam"],["Ella","Finn","Rosa"]];
const SETS=[{intro:"each have one pet: a cat, a dog or a fish",it:["cat","dog","fish"],has:(n,x)=>`${n} does not have the ${x}`,hasOr:(n,x,y)=>`${n} does not have the ${x} or the ${y}`,q:n=>`Which pet does ${n} have?`,a:x=>`the ${x}`},
 {intro:"each wear one T-shirt: red, blue or green",it:["red","blue","green"],hasOr:(n,x,y)=>`${n} is not wearing ${x} or ${y}`,has:(n,x)=>`${n} is not wearing ${x}`,q:n=>`What colour is ${n} wearing?`,a:x=>x},
 {intro:"each pick one fruit: an apple, a banana or a pear",it:["apple","banana","pear"],hasOr:(n,x,y)=>`${n} did not pick the ${x} or the ${y}`,has:(n,x)=>`${n} did not pick the ${x}`,q:n=>`Which fruit did ${n} pick?`,a:x=>`the ${x}`},
 {intro:"each play one sport: soccer, tennis or cricket",it:["soccer","tennis","cricket"],hasOr:(n,x,y)=>`${n} does not play ${x} or ${y}`,has:(n,x)=>`${n} does not play ${x}`,q:n=>`Which sport does ${n} play?`,a:x=>x}];
T=[];PEOPLE.forEach((P,pi)=>SETS.forEach((S,si)=>{for(let k=0;k<6;k++){const id=`n-logic:${pi}:${si}:${k}`,r=rngFor(id),perm=shuf([0,1,2],r),[A,B,C]=P,g=perm.map(j=>S.it[j]);
 const askC=r()<.6,target=askC?C:B,ans=askC?g[2]:g[1];
 const q=`${A}, ${B} and ${C} ${S.intro}.\n${S.hasOr(A,g[1],g[2])}.\n${S.has(B,g[2])}.\n${S.q(target)}`;
 const e=`${A} must have ${S.a(g[0])}. ${B} can't have ${S.a(g[2])} and ${S.a(g[0])} is taken, so ${B} has ${S.a(g[1])}. That leaves ${S.a(g[2])} for ${C}.`;
 T.push(MC(id,q,S.a(ans),[...S.it.filter(x=>x!==ans).map(S.a),"We can't tell"],e,`Work out ${A}'s first.`))}}));
L(0,"n-logic",T,40);
// tap all
T=[];for(let i=0;i<60;i++){const id=`n-tap:${i}`,r=rngFor(id),kind=i%4,items=[];let test,q,lab;
 if(kind===0){const s=pickOne(SHP,r);test=x=>x[1]===s;q=`Tap every ${SN[s]}.`;lab=`${SN[s]}s`}
 else if(kind===1){const c=pickOne(COLS,r);test=x=>x[0]===c;q=`Tap every ${CN[c]} shape.`;lab=`${CN[c]} shapes`}
 else if(kind===2){const d=Math.floor(r()*4);test=x=>x[1]==="a"&&+(x[2]||0)===d;q=`Tap every arrow that points ${DIR[d]}.`;lab=`arrows pointing ${DIR[d]}`}
 else{test=x=>x.endsWith(".");q="Tap every small shape.";lab="small shapes"}
 const want=2+Math.floor(r()*3);let guard=0;
 while(items.length<7&&guard++<500){let t;if(kind===2)t=tk(pickOne(COLS,r),"a",Math.floor(r()*4));else if(kind===3)t=tk(pickOne(COLS,r),pickOne(SHP,r),0,r()<.45);else t=tk(pickOne(COLS,r),pickOne(SHP,r));
  if(items.includes(t))continue;const yes=test(t),cnt=items.filter(test).length;if(yes&&cnt>=want)continue;if(!yes&&items.length-cnt>=7-want)continue;items.push(t)}
 const ok=items.map((x,j)=>test(x)?j:-1).filter(j=>j>=0);if(ok.length<2)continue;
 T.push({id,t:"multi",q,items:items.map(at),ok,h:"Check each picture one at a time.",e:`There are ${ok.length} ${lab}. The others don't match.`})}
L(0,"n-tap",T,40);
function ODD(id,q,odd,same,e,h){return{id,t:"mc",q,opts:[odd,same[0],same[0],same[0],same[0]],e,h,odd:1}}
})();

/* ---------- VERBAL ---------- */
(function(){
const V=(tpl,list,n)=>family("verbal",tpl,list,n);
let T;
// synonyms and opposites
const SYN=[["big","large","huge"],["small","tiny","little"],["happy","glad","cheerful"],["sad","unhappy","upset"],["fast","quick","speedy"],["angry","cross","mad"],["scared","afraid","frightened"],["clever","smart","brainy"],["shut","close"],["begin","start"],["shout","yell"],["rock","stone"],["gift","present"],["pretty","lovely","beautiful"],["tired","sleepy"],["noisy","loud"],["quiet","silent"],["easy","simple"],["shiny","sparkly"],["laugh","giggle"],["sick","ill"],["kind","caring","friendly"],["end","finish"],["fix","mend","repair"],["choose","pick"],["throw","toss"],["under","below"],["middle","centre"],["build","make"],["cold","chilly"],["wet","soaked"],["dirty","messy"],["rubbish","garbage"],["hurry","rush"],["grab","snatch"],["look","peek"],["jump","leap"],["walk","stroll"],["talk","chat"],["mum","mother"]];
const ANT=[["hot","cold"],["up","down"],["full","empty"],["happy","sad"],["open","shut"],["early","late"],["light","heavy"],["day","night"],["wet","dry"],["push","pull"],["loud","quiet"],["fast","slow"],["win","lose"],["old","new"],["young","old"],["above","below"],["in","out"],["tall","short"],["long","short"],["thick","thin"],["hard","soft"],["rich","poor"],["clean","dirty"],["first","last"],["remember","forget"],["arrive","leave"],["laugh","cry"],["give","take"],["buy","sell"],["front","back"],["top","bottom"],["asleep","awake"],["sweet","sour"],["rough","smooth"],["strong","weak"],["near","far"],["always","never"],["start","finish"],["question","answer"],["inside","outside"],["left","right"],["brave","scared"],["easy","hard"],["safe","dangerous"],["wide","narrow"],["catch","throw"],["true","false"],["sink","float"]];
const synOf=w=>SYN.find(s=>s.includes(w))||[w];
const antOf=w=>ANT.filter(p=>p.includes(w)).map(p=>p[0]===w?p[1]:p[0]);
const POOL=[...new Set([...SYN.flat(),...ANT.flat()])];
// loosely related words: never offered as a "wrong" answer when they could be argued to be right
const RELG=[["small","tiny","little","short","thin","narrow","light","weak"],["big","large","huge","tall","thick","wide","long","heavy","strong"],["happy","glad","cheerful","friendly","kind","caring"],["fast","quick","speedy","hurry","rush","early"],["shut","close","end","finish","stop","last"],["begin","start","first"],["quiet","silent","soft"],["noisy","loud"],["tired","sleepy","asleep","weak"],["fix","mend","repair","build","make"],["dirty","messy","rough"],["under","below","bottom","down"],["up","above","top"],["in","inside"],["out","outside"],["look","peek"],["wet","soaked"],["sad","unhappy","upset","cry"],["laugh","giggle"],["throw","toss"],["grab","snatch","catch","take"],["easy","simple"],["scared","afraid","frightened"],["angry","cross","mad"],["clever","smart","brainy"],["talk","chat","shout","yell"],["cold","chilly"],["walk","stroll"],["jump","leap"]];
const rel=w=>new Set(RELG.filter(g=>g.includes(w)).flat().concat([w]));
T=[];SYN.forEach(set=>set.forEach(w=>set.forEach(c=>{if(w===c)return;const id=`v-syn:${w}:${c}`,r=rngFor(id);
 const bad=new Set([...synOf(w),...synOf(c)]);const trap=antOf(w).filter(x=>!bad.has(x));
 const R2=new Set([...rel(w),...rel(c)]);const wrong=[...trap,...shuf(POOL,r)].filter(x=>!bad.has(x)&&!R2.has(x));
 T.push(MC(id,`Which word means the same as ${w}?`,c,wrong,`${cap1(w)} and ${c} mean the same thing.`,`Which word could you swap in for '${w}' in a sentence?`))})));
V("v-synonym",T,70);
T=[];ANT.forEach(([a,b])=>[[a,b],[b,a]].forEach(([w,c])=>{const id=`v-ant:${w}:${c}`,r=rngFor(id);
 const bad=new Set([...antOf(w).flatMap(synOf),w]);
 const trap=synOf(w).filter(x=>x!==w);
 const R2=new Set([...antOf(w).flatMap(a=>[...rel(a)])]);const wrong=[...trap,...shuf(POOL,r)].filter(x=>!bad.has(x)&&!R2.has(x));
 T.push(MC(id,`What is the opposite of ${w}?`,c,wrong,`${cap1(w)} and ${c} are opposites.`,`Opposites are as different as they can be. Which word is the opposite of '${w}'?`))}));
V("v-opposite",T,70);
// odd one out: three mean the same
T=[];SYN.filter(s=>s.length===3).forEach(set=>antOf(set[0]).concat(antOf(set[1]),antOf(set[2])).forEach(o=>{if(synOf(o).some(x=>set.includes(x)))return;const id=`v-oddsyn:${set.join("-")}:${o}`,r=rngFor(id),list=shuf([...set,o],r);
 T.push(MC(id,`Which word is the odd one out?\n${list.join(", ")}`,o,set,`${cap1(set[0])}, ${set[1]} and ${set[2]} mean nearly the same. ${cap1(o)} means the opposite.`,"Three of these words mean nearly the same thing."))}));
V("v-oddsyn",T,15);
// analogies
const FAM={baby:[["dog","puppy"],["cat","kitten"],["cow","calf"],["sheep","lamb"],["horse","foal"],["frog","tadpole"],["duck","duckling"],["kangaroo","joey"],["bear","cub"],["hen","chick"],["pig","piglet"]],
home:[["bird","nest"],["bee","hive"],["dog","kennel"],["horse","stable"],["rabbit","burrow"],["spider","web"],["lion","den"]],
wear:[["glove","hand"],["sock","foot"],["hat","head"],["ring","finger"],["scarf","neck"],["watch","wrist"]],
sound:[["dog","bark"],["cat","meow"],["cow","moo"],["duck","quack"],["lion","roar"],["snake","hiss"],["bee","buzz"],["sheep","baa"],["horse","neigh"],["owl","hoot"]],
work:[["doctor","hospital"],["teacher","school"],["chef","kitchen"],["farmer","farm"],["librarian","library"],["baker","bakery"],["pilot","plane"]],
opp:ANT.slice(0,30)};
const REL={baby:"is the baby of",home:"lives in",wear:"goes on",sound:"says",work:"works in"};
T=[];for(const [f,pairs] of Object.entries(FAM))for(const [A,B] of pairs)for(const [C,D] of pairs){if(A===C||B===D||[A,B].some(x=>x===C||x===D))continue;const id=`v-ana:${f}:${A}:${C}`,r=rngFor(id);
 const cross=Object.entries(FAM).filter(([g])=>g!==f&&g!=="opp").flatMap(([,ps])=>ps.filter(p=>p[0]===C).map(p=>p[1]));
 const same=shuf(pairs.filter(p=>p[0]!==C&&p[1]!==D).map(p=>p[1]),r);
 const bad=new Set(f==="opp"?antOf(C).flatMap(a=>[...rel(a)]):pairs.filter(p=>p[0]===C).map(p=>p[1]));
 const wrong=[...cross,...same].filter(x=>!bad.has(x));
 const e=f==="opp"?`${cap1(A)} and ${B} are opposites. ${cap1(C)} and ${D} are opposites.`:f==="baby"?`A ${B} is a baby ${A}. A ${D} is a baby ${C}.`:f==="home"?`A ${A} lives in a ${B}. A ${C} lives in a ${D}.`:f==="wear"?`A ${A} goes on your ${B}. A ${C} goes on your ${D}.`:f==="sound"?`A ${A} says ${B}. A ${C} says ${D}.`:`A ${A} works in a ${B}. A ${C} works in a ${D}.`;
 const h=f==="opp"?`How are ${A} and ${B} linked? Do the same with ${C}.`:`How is a ${A} linked to ${f==="baby"?"a ":f==="sound"?"":"a "}${B}? Do the same with ${C}.`;
 T.push(MC(id,`${cap1(A)} is to ${B} as ${C} is to ___`,D,wrong,e,h))}
V("v-analogy",T,150);
// odd one out by group
const CAT={fruits:["apple","banana","grape","pear","mango","peach","cherry","plum","lemon"],vegetables:["carrot","potato","pea","onion","cabbage","broccoli","lettuce","celery"],
"farm animals":["cow","sheep","pig","goat","horse"],birds:["robin","eagle","parrot","owl","magpie","pigeon"],"sea animals":["whale","shark","octopus","crab","dolphin","jellyfish"],
colours:["red","blue","green","yellow","purple","pink","brown"],shapes:["circle","square","triangle","rectangle","oval"],"parts of the body":["arm","leg","nose","ear","hand","foot","knee","elbow"],
clothes:["shirt","sock","hat","coat","dress","scarf","jumper"],vehicles:["car","bus","train","truck","bike","boat","plane","tram"],furniture:["chair","table","bed","sofa","desk","cupboard"],
"kinds of weather":["rain","snow","wind","fog","hail","storm"],"musical instruments":["drum","piano","guitar","violin","flute","trumpet"],"number words":["two","five","nine","ten","three","seven","eight"],drinks:["milk","juice","water","tea","lemonade"]};
const near2={fruits:"vegetables",vegetables:"fruits","farm animals":"birds",birds:"farm animals","sea animals":"farm animals",vehicles:"furniture"};
// fruit names like plum, peach and lemon are also colours, so fruits and colours never share a question
const clash=(x,y)=>(x==="fruits"&&y==="colours")||(x==="colours"&&y==="fruits");
T=[];const cats=Object.keys(CAT);for(let i=0;i<300;i++){const id=`v-odd:${i}`,r=rngFor(id),A=pickOne(cats,r),B=r()<.5&&near2[A]?near2[A]:pickOne(cats.filter(c=>c!==A&&!clash(A,c)),r);
 const three=shuf(CAT[A],r).slice(0,3),odd=pickOne(CAT[B],r),list=shuf([...three,odd],r);
 T.push(MC(id,`Which word does not belong?\n${list.join(", ")}`,odd,three,`${cap1(three[0])}, ${three[1]} and ${three[2]} are all ${A}. ${cap1(odd)} is not.`,"Three of these belong in the same group. What is the group?"))}
V("v-oddgroup",T,110);
T=[];for(let i=0;i<60;i++){const id=`v-tapgrp:${i}`,r=rngFor(id),A=pickOne(cats,r),yes=shuf(CAT[A],r).slice(0,3),no=shuf(cats.filter(c=>c!==A&&!clash(A,c)),r).slice(0,3).map(c=>pickOne(CAT[c],r)),items=shuf([...yes,...no],r);
 T.push({id,t:"multi",q:`Tap every word that belongs with ${A}.`,items,ok:items.map((x,j)=>yes.includes(x)?j:-1).filter(j=>j>=0),h:`Which ones are ${A}?`,e:`${cap1(yes[0])}, ${yes[1]} and ${yes[2]} are ${A}. ${cap1(and(no))} are not.`})}
V("v-tapgroup",T,25);
// compound words
const PRE=[["snow",["ball","man","flake","storm"]],["sun",["flower","shine","glasses","set"]],["rain",["bow","coat","drop","fall"]],["foot",["ball","print","path","step"]],["book",["shelf","worm","case","mark"]],["tooth",["brush","paste","ache"]],["sea",["shell","side","weed","horse"]],["hand",["bag","shake","stand"]],["butter",["fly","cup","milk"]],["tea",["pot","cup","spoon"]],["sand",["castle","pit","box"]],["bed",["room","time","side"]],["play",["ground","time","room"]],["door",["bell","mat","step"]]];
const SUF=[["fish",["star","gold","sword","jelly"]],["ball",["foot","snow","basket","net"]],["light",["star","moon","sun","torch"]],["fly",["butter","dragon","fire"]],["house",["green","tree","light"]],["room",["bed","bath","play","class"]]];
const COMP=new Set([...PRE.flatMap(([p,e])=>e.map(x=>p+x)),...SUF.flatMap(([s,b])=>b.map(x=>x+s)),"footman","sandman","seaman","sunbed","playmat","bookworm","sunfish","moonfish","sunroom","butterfish","dragonfish","firefish","greenfly","footlight","fireball","butterball"]);
T=[];for(const [p,ends] of PRE){for(let skip=0;skip<ends.length;skip++){const three=ends.length===3?ends:ends.filter((_,j)=>j!==skip);if(ends.length===3&&skip>0)break;
 const id=`v-pre:${p}:${three.join("-")}`,r=rngFor(id),wrong=shuf(PRE.map(x=>x[0]).filter(x=>x!==p),r).filter(x=>!three.every(e=>COMP.has(x+e)));
 T.push(MC(id,`Which word fits in front of all of these?\n${three.map(e=>"___"+e).join(", ")}`,p,wrong,`${three.map(e=>cap1(p+e)).join(", ")}.`,"Try each word in front of all three."))}}
for(const [sf,begs] of SUF){for(let skip=0;skip<begs.length;skip++){const three=begs.length===3?begs:begs.filter((_,j)=>j!==skip);if(begs.length===3&&skip>0)break;
 const id=`v-suf:${sf}:${three.join("-")}`,r=rngFor(id),wrong=shuf(SUF.map(x=>x[0]).filter(x=>x!==sf).concat(["man","cake","box"]),r).filter(x=>!three.every(b=>COMP.has(b+x)));
 T.push(MC(id,`Which word fits after all of these?\n${three.map(b=>b+"___").join(", ")}`,sf,wrong,`${three.map(b=>cap1(b+sf)).join(", ")}.`,"Try each word on the end of all three."))}}
V("v-compound",T,40);
const CW=["rainbow","sunflower","football","toothbrush","cupcake","starfish","butterfly","snowman","bedroom","playground","popcorn","sandcastle","ladybird","pancake","goldfish","doorbell","teapot","raincoat","bookcase","seashell"];
const NOTC=["rabbit","pencil","tiger","apple","river","lemon","spider","zebra","pocket","basket","monster","doctor","kitchen","purple"];
T=[];CW.forEach(w=>{const id=`v-iscomp:${w}`,r=rngFor(id);T.push(MC(id,"Which is a compound word (two words joined together)?",w,shuf(NOTC,r),`${cap1(w)} is made of two words joined together.`,"Can you split one of them into two real words?"))});
V("v-iscompound",T,20);
// rhymes
const RHY=[["cake","lake","bake","snake","make","rake"],["cat","hat","bat","mat","rat","sat"],["light","night","kite","bite","white","right"],["ring","sing","king","wing","swing","thing"],["bee","tree","sea","key","three","knee"],["coat","boat","goat","note","float"],["moon","spoon","soon","balloon"],["bell","shell","well","smell","tell","spell"],["fish","dish","wish","swish"],["dog","frog","log","fog","jog"],["pig","dig","wig","big","twig"],["sun","run","fun","bun","one","done"],["bear","chair","hair","pear","square","stair"],["book","cook","look","hook","took"],["rain","train","chain","plane","brain","lane"],["bed","red","bread","said","head"],["shop","mop","top","hop","stop"],["ball","wall","tall","call","fall"],["sock","clock","rock","lock","block"],["car","star","jar","far"]];
const RW=RHY.flat();
T=[];RHY.forEach((fam,fi)=>fam.forEach(w=>fam.forEach(c=>{if(w===c)return;const id=`v-rhy:${w}:${c}`,r=rngFor(id),others=RW.filter(x=>!fam.includes(x));
 const trap=others.filter(x=>x[0]===w[0]||x.slice(-1)===w.slice(-1));
 T.push(MC(id,`Which word rhymes with ${w}?`,c,[...shuf(trap,r),...shuf(others,r)],`${cap1(w)} and ${c} end with the same sound.`,`Say '${w}', then say each word. Which one ends the same way?`))})));
V("v-rhyme",T,60);
T=[];RHY.forEach(fam=>{if(fam.length<4)return;for(let k=0;k<3;k++){const id=`v-taprhy:${fam[0]}:${k}`,r=rngFor(id),w=fam[k],yes=shuf(fam.filter(x=>x!==w),r).slice(0,3),no=shuf(RW.filter(x=>!fam.includes(x)),r).slice(0,3),items=shuf([...yes,...no],r);
 T.push({id,t:"multi",q:`Tap every word that rhymes with ${w}.`,items,ok:items.map((x,j)=>yes.includes(x)?j:-1).filter(j=>j>=0),h:`Say '${w}', then say each word after it.`,e:`${cap1(yes[0])}, ${yes[1]} and ${yes[2]} rhyme with ${w}. ${cap1(and(no))} end with a different sound.`})}});
V("v-taprhyme",T,25);
// alphabetical order
const AW=["ant","bat","bed","big","box","bus","cake","cat","cup","dog","duck","egg","fish","fox","goat","hat","hen","ice","jam","kite","lamp","lion","map","moon","nest","owl","pig","pen","queen","rain","ring","sun","sock","tree","tap","umbrella","van","web","yak","zip","apple","banana","cherry","drum","frog","grape","house","jelly","kiwi","mouse"];
T=[];for(let i=0;i<120;i++){const id=`v-abc:${i}`,r=rngFor(id),hard=i%3===0;let ws;
 if(hard){const L=pickOne([..."bcfhlmpst"],r),g=AW.filter(w=>w[0]===L);if(g.length<3)continue;ws=shuf(g,r).slice(0,Math.min(4,g.length));if(new Set(ws.map(w=>w[1])).size<ws.length)continue}
 else{ws=[];for(const w of shuf(AW,r)){if(!ws.some(x=>x[0]===w[0]))ws.push(w);if(ws.length===4)break}}
 const sorted=ws.slice().sort();
 if(i%2)T.push(MC(id,"Which word comes first in alphabetical order?",sorted[0],sorted.slice(1),hard?`They all start with ${ws[0][0]}, so look at the second letter. ${sorted[0]} comes first.`:`${sorted[0][0]} comes before ${sorted.slice(1).map(w=>w[0]).join(", ")} in the alphabet, so ${sorted[0]} comes first.`,hard?"They all start with the same letter. Look at the second letter.":"Look at the first letter of each word."));
 else T.push({id,t:"order",q:"Put these words in alphabetical order.",items:sorted,h:hard?"They all start with the same letter. Look at the second letter.":"Look at the first letter of each word.",e:`${sorted.join(", ")}.`})}
V("v-alphabet",T,45);
// hidden words
const HID=[["carpet",["car","pet"]],["pancake",["pan","cake"]],["football",["foot","ball"]],["sandwich",["sand","and"]],["shoelace",["shoe","lace"]],["starfish",["star","fish"]],["hamster",["ham"]],["monkey",["key"]],["button",["ton"]],["carrot",["car","rot"]],["window",["win","wind"]],["heart",["ear","art"]],["spot",["pot"]],["clock",["lock"]],["brain",["rain"]],["plant",["plan","ant"]],["scar",["car"]],["spin",["pin"]],["stop",["top"]],["smile",["mile"]],["glove",["love"]],["wheat",["heat","eat"]],["stand",["and"]],["planet",["plan","net"]],["pigeon",["pig"]],["parent",["rent","are"]],["seat",["sea","eat"]],["bread",["read"]]];
const SHORT=["dog","cat","sun","cup","hen","box","fox","bed","red","map","pig","bus","egg","jam","owl","toy","ice","sky","log","nut","van","web","zip","hat"];
T=[];for(const [w,hs] of HID)for(const hw of hs){const id=`v-hid:${w}:${hw}`,r=rngFor(id),wrong=shuf(SHORT,r).filter(x=>!w.includes(x));
 T.push(MC(id,`Which small word is hidden inside ${w}?`,hw,wrong,`${w.replace(hw,hw.toUpperCase())}: the word '${hw}' is hidden inside.`,"Cover up some letters at the start or the end."))}
V("v-hidden",T,35);
// anagrams
const ANA=[["pot","top"],["tap","pat"],["pan","nap"],["net","ten"],["bat","tab"],["was","saw"],["tea","eat"],["arm","ram"],["pit","tip"],["pin","nip"],["mug","gum"],["tub","but"],["ear","are"],["now","own"],["star","rats"],["stop","pots"],["lime","mile"],["meat","team"],["note","tone"],["east","seat"],["dear","read"],["post","spot"],["evil","live"],["cat","act"],["bus","sub"]];
const sorted=w=>[...w].sort().join("");
const AP=[...new Set([...ANA.flat(),"pet","tip","tan","pin","cup","map","hat","bet","pen","sun","bit","cot","ten","top","mat","rat","pot","sat","nap","jam","mop","bag","tag","cap","lip","dot","ant","rope","tame","mint","pear","rest","shop","meal","toes"])];
T=[];ANA.forEach(([a,b])=>[[a,b],[b,a]].forEach(([x,y])=>{const id=`v-ana2:${x}:${y}`,r=rngFor(id),wrong=shuf(AP,r).filter(w=>sorted(w)!==sorted(x)&&w.length===x.length);
 T.push(MC(id,`Mix up the letters of ${x}. Which word can you make?`,y,wrong,`${x} uses the letters ${[...x].join(", ")}. So does ${y}.`,`Use only the letters ${[...x].join(", ")}, once each.`))}));
V("v-anagram",T,30);
// codes
const AB="abcdefghijklmnopqrstuvwxyz";
const CODEW=["bad","bed","cab","dab","bee","ace","fed","dig","hid","big","bag","egg","age","head","face","cage","deaf","chef","beef","bead"];
T=[];CODEW.forEach(w=>{const nums=[...w].map(c=>AB.indexOf(c)+1),maxL=Math.max(...nums),letters=[...AB.slice(0,Math.max(5,maxL))].map((c,i)=>`${c.toUpperCase()} = ${i+1}`).join(", ");const id=`v-code:${w}`,r=rngFor(id);
 const wrong=shuf(CODEW.filter(x=>x!==w&&x.length===w.length),r).map(s=>s.toUpperCase());
 T.push(MC(id,`If ${letters}, what does ${nums.join(" ")} spell?`,w.toUpperCase(),wrong,`${nums.map((n,i)=>`${n} is ${w[i].toUpperCase()}`).join(", ")}: ${w.toUpperCase()}.`,"Swap each number for its letter, one at a time."))});
const SHW=["cat","dog","pig","sun","hat","bed","cup","box","fox","hen","map","bus","jam","pen"];
const shift=(w,k)=>[...w].map(c=>AB[(AB.indexOf(c)+k+26)%26]).join("").toUpperCase();
SHW.forEach(w=>{const id=`v-shift:${w}`,ex=SHW.find(x=>x!==w&&rngFor(id+x)()<.5)||"cat";
 T.push(MC(id,`In a secret code, each letter moves one step along the alphabet. ${ex.toUpperCase()} becomes ${shift(ex,1)}. What does ${w.toUpperCase()} become?`,shift(w,1),[shift(w,-1),shift(w,2),shift(w,1).slice(0,-1)+w.slice(-1).toUpperCase(),w.toUpperCase()[0]+shift(w,1).slice(1)],`Each letter moves one step on: ${[...w].map(c=>`${c.toUpperCase()} → ${shift(c,1)}`).join(", ")}.`,`Do one letter at a time. What letter comes after ${w[0].toUpperCase()}?`))});
V("v-code",T,30);
// ordering logic
const REL2=[["taller","shorter","tallest","shortest"],["older","younger","oldest","youngest"],["faster","slower","fastest","slowest"],["heavier","lighter","heaviest","lightest"]];
const NM=["Ann","Bo","Cy","Dev","Eli","Fay","Gus","Hana","Ivan","Jo","Kit","Lou"];
T=[];for(let i=0;i<120;i++){const id=`v-ord:${i}`,r=rngFor(id),[more,less,most,least]=pickOne(REL2,r),[X,Y,Z]=shuf(NM,r);// X > Y > Z
 const s1=r()<.5?`${X} is ${more} than ${Y}.`:`${Y} is ${less} than ${X}.`,s2=r()<.5?`${Y} is ${more} than ${Z}.`:`${Z} is ${less} than ${Y}.`;
 const ask=["most","least","middle"][i%3],ans=ask==="most"?X:ask==="least"?Z:Y,q=`${s1} ${s2}\n${ask==="middle"?`Who is in the middle?`:`Who is the ${ask==="most"?most:least}?`}`;
 T.push(MC(id,q,ans,[X,Y,Z].filter(x=>x!==ans).concat(["We can't tell"]),`In order: ${X}, then ${Y}, then ${Z}. ${X} is the ${most} and ${Z} is the ${least}.`,`Line them up from ${most} to ${least}.`))}
V("v-logic",T,40);
const MADE=["bloop","zib","flonk","wug","tiv","snarp","glim","drib"],PROP=[["blue","red","green","yellow"],["spotty","stripy","plain","fluffy"],["tiny","huge","round","flat"]];
T=[];for(let i=0;i<30;i++){const id=`v-syl:${i}`,r=rngFor(id),m=pickOne(MADE,r),props=pickOne(PROP,r),[p,...rest]=shuf(props,r),n=pickOne(["Zed","Pip","Bix","Tam","Quin"],r);
 T.push(MC(id,`All ${m}s are ${p}. ${n} is a ${m}. What is ${n} like?`,p,[...rest.slice(0,2),"We can't tell"],`Every ${m} is ${p}, and ${n} is a ${m}, so ${n} must be ${p}.`,`Is ${n} one of the ${m}s?`))}
V("v-syllogism",T,15);
// meanings
const VOC=[["What is a baby frog called?",["a tadpole","a foal","a cub","a chick"],"A baby frog is a tadpole."],["What is a baby horse called?",["a foal","a calf","a kitten","a joey"],"A baby horse is a foal."],["What is a baby cow called?",["a calf","a lamb","a cub","a piglet"],"A baby cow is a calf."],["What is a baby kangaroo called?",["a joey","a puppy","a calf","a chick"],"A baby kangaroo is a joey."],["What is a baby sheep called?",["a lamb","a foal","a kid","a cub"],"A baby sheep is a lamb."],["What is a baby bear called?",["a cub","a calf","a lamb","a duckling"],"A baby bear is a cub."],["What is a baby duck called?",["a duckling","a chick","a piglet","a joey"],"A baby duck is a duckling."],
["A group of fish swimming together is called a ___",["school","herd","flock","pack"],"A group of fish is a school."],["A group of cows is called a ___",["herd","school","swarm","pack"],"A group of cows is a herd."],["A group of birds flying together is called a ___",["flock","herd","school","pride"],"A group of birds is a flock."],["A group of wolves is called a ___",["pack","flock","school","herd"],"A group of wolves is a pack."],["A group of bees is called a ___",["swarm","herd","pride","school"],"A group of bees is a swarm."],["A group of lions is called a ___",["pride","flock","swarm","school"],"A group of lions is a pride."],
["Sam was so ___ that he ate three sandwiches.",["hungry","sleepy","tidy","quiet"],"Eating lots of food shows Sam was hungry."],["The baby was ___, so she had a long nap.",["tired","hungry","noisy","wet"],"A long nap shows the baby was tired."],["Mia put on her coat because it was ___ outside.",["cold","sunny","quiet","bright"],"You wear a coat when it is cold."],["The library was so ___ that you could hear a pin drop.",["quiet","busy","noisy","bright"],"Hearing a pin drop means it was very quiet."],["Leo ___ the ball as far as he could.",["threw","ate","read","slept"],"You throw a ball."],["The ice cream ___ in the hot sun.",["melted","froze","grew","jumped"],"Ice cream melts when it is hot."],["We ___ our teeth before bed.",["brush","comb","sweep","paint"],"We brush our teeth."],["The ___ dog wagged its tail and licked my hand.",["friendly","angry","sleepy","scary"],"Wagging and licking shows the dog was friendly."],["Ruby was ___ to see her grandma after a long time.",["delighted","bored","grumpy","sleepy"],"Seeing someone you miss makes you delighted."],["The tiny mouse ___ under the door.",["squeezed","stomped","flew","swam"],"Something tiny can squeeze through a small gap."],["Thunder ___ across the sky.",["rumbled","whispered","sparkled","tiptoed"],"Thunder makes a deep rumbling sound."],["A ___ is a person who looks after your teeth.",["dentist","farmer","pilot","baker"],"A dentist looks after teeth."],["A ___ is a person who flies a plane.",["pilot","chef","nurse","builder"],"A pilot flies planes."],["You can see stars in the sky at ___.",["night","lunchtime","breakfast","noon"],"Stars show up when it is dark, at night."]];
T=VOC.map((x,i)=>MC(`v-voc:${i}`,x[0],x[1][0],x[1].slice(1),x[2],x[0].includes("___")&&!/^A group/.test(x[0])?"Read the whole sentence, then try each word in the gap.":"Think about the special words we use for animals."));
V("v-vocab",T,40);
const SND=[["phone","fish",["pin","hop","van"],"'ph' makes an 'f' sound."],["knee","nose",["kite","king","key"],"The 'k' in knee is silent, so it starts with an 'n' sound."],["write","rabbit",["wet","wind","web"],"The 'w' in write is silent, so it starts with an 'r' sound."],["cat","kite",["sun","chip","ship"],"'c' in cat makes the same sound as 'k'."],["city","sun",["cat","cup","king"],"'c' in city makes an 's' sound."],["giant","jelly",["goat","gate","girl"],"'g' in giant makes a 'j' sound."],["chip","cheese",["ship","sock","kite"],"Chip and cheese both start with 'ch'."],["ship","shell",["sun","chip","sock"],"Ship and shell both start with 'sh'."],["knot","nest",["kite","key","cot"],"The 'k' in knot is silent."],["wrap","red",["wet","win","map"],"The 'w' in wrap is silent."]];
T=SND.map(([a,c,w,e])=>MC(`v-snd:${a}`,`Which word starts with the same sound as ${a}?`,c,w,e,`Say '${a}' slowly. What is the very first sound you hear?`));
V("v-sounds",T,10);
const GRAD=[["tiny","small","big","huge","smallest to biggest"],["freezing","cold","warm","hot","coldest to hottest"],["whisper","talk","shout","quietest to loudest"],["walk","jog","run","sprint","slowest to fastest"],["egg","caterpillar","chrysalis","butterfly","the order a butterfly grows"],["baby","child","adult","youngest to oldest"],["drop","puddle","pond","lake","smallest to biggest"],["minute","hour","day","week","shortest to longest"],["morning","afternoon","evening","night","the order they come in a day"],["breakfast","lunch","dinner","the order you eat them in a day"]].map(g=>({w:g.slice(0,-1),how:g[g.length-1]}));
T=GRAD.map(({w:g,how},i)=>({id:`v-grad:${i}`,t:"order",q:`Put these words in order: ${how}.`,items:g,h:"Which word is the smallest or earliest? Start there.",e:`${g.join(", ")}.`}));
V("v-gradient",T,10);
})();

/* ---------- WRITING TOOLKIT ---------- */
(function(){
const W=(tpl,list,n)=>family("writing",tpl,list,n);
let T;
// plurals
const PL=[["cat","cats","s"],["dog","dogs","s"],["book","books","s"],["tree","trees","s"],["apple","apples","s"],["bird","birds","s"],["fox","foxes","es"],["box","boxes","es"],["bus","buses","es"],["dish","dishes","es"],["brush","brushes","es"],["watch","watches","es"],["glass","glasses","es"],["lunch","lunches","es"],["baby","babies","ies"],["puppy","puppies","ies"],["party","parties","ies"],["berry","berries","ies"],["story","stories","ies"],["city","cities","ies"],["fly","flies","ies"],["child","children","x"],["mouse","mice","x"],["man","men","x"],["foot","feet","x"],["tooth","teeth","x"],["sheep","sheep","x"],["goose","geese","x"],["woman","women","x"]];
const why={s:"Most words just add s.",es:"Words ending in s, x, sh or ch add es.",ies:"Words ending in a consonant and y change the y to ies.",x:"This is a tricky word that doesn't follow the usual rule."};
T=PL.map(([w,p,k])=>{const yw=w.endsWith("y")?w.slice(0,-1):w;return MC(`w-pl:${w}`,`What is the plural of ${w} (more than one)?`,p,[w+"s",w+"es",yw+"ies",w,k==="x"?w+"s":p+"s"],`${why[k]} One ${w}, two ${p}.`,k==="x"?"This is a tricky word that doesn't follow the usual rule. What do people say?":why[k])});
W("w-plural",T,25);
// past tense
const PT=[["jump","jumped"],["play","played"],["walk","walked"],["hop","hopped"],["stop","stopped"],["smile","smiled"],["clap","clapped"],["run","ran"],["go","went"],["see","saw"],["eat","ate"],["swim","swam"],["sing","sang"],["sit","sat"],["write","wrote"],["take","took"],["come","came"],["give","gave"],["make","made"],["drink","drank"],["fly","flew"],["catch","caught"],["buy","bought"],["think","thought"],["find","found"],["draw","drew"],["sleep","slept"],["fall","fell"]];
const ed=v=>v.endsWith("e")?v+"d":v+"ed";
const s3=v=>/(s|x|sh|ch|o)$/.test(v)?v+"es":v+"s";
T=PT.map(([v,p])=>{const dbl=v+v.slice(-1)+"ed",reg=p===ed(v)||p===dbl;const wrong=reg?[v,s3(v),v+"ing",p===dbl?ed(v):dbl]:[ed(v),s3(v),v+"ing",v];
 return MC(`w-past:${v}`,`Yesterday I ___. (${v})\nWhich word fits?`,p,wrong,reg?`${cap1(v)} becomes ${p} when it already happened.`:`${cap1(v)} is a tricky word. Yesterday I ${p}.`,reg?"Things that already happened often end in -ed.":"This one doesn't just add -ed. What would you say?")});
W("w-past",T,25);
// tricky spellings
const SP=[["because",["becaus","becuse","bekause"]],["friend",["frend","freind","frient"]],["said",["sed","sayd","siad"]],["people",["peeple","pepole","peopel"]],["could",["cood","culd","coud"]],["would",["wood","wuld","woud"]],["school",["skool","scool","shcool"]],["little",["littel","litle","lettle"]],["again",["agen","agian","agin"]],["house",["hous","howse","huose"]],["laugh",["laff","larf","lauhg"]],["once",["wuns","wonce","onse"]],["were",["wer","whir","wur"]],["there",["thair","ther","thier"]],["they",["thay","thei","tey"]],["come",["cum","comm","kome"]],["some",["sum","som","somm"]],["many",["meny","manny","mene"]],["pretty",["pritty","prety","prittey"]],["water",["warter","wotter","watir"]],["animal",["aminal","animel","anamal"]],["birthday",["berthday","birfday","brithday"]],["what",["wot","whot","wat"]],["where",["wear","wair","whare"]],["beautiful",["beutiful","bootiful","beautifull"]],["shoe",["shoo","shue","sho"]],["eyes",["iys","eyse","ies"]],["half",["haf","harf","halph"]],["money",["muny","mony","monee"]],["clothes",["cloths","cloaths","clouths"]]];
T=SP.map(([w,bad])=>MC(`w-sp:${w}`,"Which word is spelled correctly?",w,bad,`${cap1(w)} is spelled ${[...w].join("-")}.`,`Picture the word '${w}' in a book. Which one looks right?`));
W("w-spell",T,30);
// end punctuation (no '!' offered on telling sentences and no '.' on exclamations, so there's only one right answer)
const ASK=["Where is my hat","Can you help me","What is your name","Do you like apples","How old are you","Is it raining","Who ate the cake","Why is the sky blue","When does school start","Can I have a turn","Which one is yours","Are we there yet"];
const TELL=["I have a red bike","The cat sat on the mat","We went to the park","My brother is seven","Dad made pancakes","The bus is late","Birds have feathers","Mia likes to paint","The shop opens at nine","It is my turn next"];
const WOW=["What a huge wave","Watch out","Ouch, that hurts","Hooray, we won","Look out for the ball","What a mess","Wow, that's amazing","Help me"];
T=[...ASK.map(x=>MC(`w-end?:${x}`,`Which mark goes at the end?\n${x}`,"?",[".",",","'"],"It is asking something, so it needs a question mark.","Is it asking or telling?")),
...TELL.map(x=>MC(`w-end.:${x}`,`Which mark goes at the end?\n${x}`,".",["?",",","'"],"It is telling you something, so it ends with a full stop.","Is it asking or telling?")),
...WOW.map(x=>MC(`w-end!:${x}`,`Which mark goes at the end?\n${x}`,"!",["?",",","'"],"It shows a strong feeling or a warning, so it needs an exclamation mark.","Is it asking something, or saying something loudly?"))];
W("w-endmark",T,30);
// capital letters
const PROP=[["sam","name"],["mia","name"],["ben","name"],["zara","name"],["sydney","place"],["australia","place"],["bondi","place"],["melbourne","place"],["monday","day"],["friday","day"],["saturday","day"],["july","month"],["march","month"],["december","month"]];
const FRAME={name:["Yesterday {p} went to the park.","My friend {p} has a big dog.","We played tag with {p} at lunch."],place:["We drove to {p} for a holiday.","My aunt lives in {p} near the sea.","Last week we visited {p} with Grandpa."],day:["On {p} we have sport at school.","My party is on {p} after lunch.","We go swimming every {p} morning."],month:["My birthday is in {p} every year.","It was very cold in {p} last year.","We go camping in {p} with our cousins."]};
const kindWord={name:"a person's name",place:"the name of a place",day:"a day of the week",month:"a month"};
T=[];PROP.forEach(([p,k])=>FRAME[k].forEach((f,fi)=>{const sent=f.replace("{p}",p),words=sent.replace(/[.,]/g,"").split(" ").slice(1).filter(w=>w!==p&&w.length>2&&w===w.toLowerCase());const id=`w-cap:${p}:${fi}`,r=rngFor(id);
 T.push(MC(id,`Which word in this sentence should start with a capital letter?\n${sent}`,p,shuf(words,r),`${cap1(p)} is ${kindWord[k]}, so it always starts with a capital letter: ${cap1(p)}.`,"Names of people, places, days and months always start with a capital letter."))}));
W("w-capital",T,30);
// word types
const NOUN=["apple","teacher","school","chair","river","pencil","rabbit","castle","bicycle","garden","doctor","window","beach","jumper"],VERB=["jumped","laughed","shouted","climbed","sang","wrote","ate","swam","danced","hopped"],ADJ=["happy","tall","shiny","tiny","fluffy","noisy","sleepy","enormous","brave","gentle"],ADV=["quickly","slowly","loudly","softly","under","behind","very","often"];
T=[];for(let i=0;i<90;i++){const id=`w-type:${i}`,r=rngFor(id),k=i%3,[name,list,others,def,e2]=k===0?["a noun (a naming word)",NOUN,[VERB,ADJ,ADV],"A noun names a person, place or thing.","person, place or thing"]:k===1?["a verb (a doing word)",VERB,[NOUN,ADJ,ADV],"A verb is something you do.","doing"]:["an adjective (a describing word)",ADJ,[NOUN,VERB,ADV],"An adjective describes a noun, like big or red.","describing"];
 const ans=pickOne(list,r),wrong=others.map(l=>pickOne(l,r));
 T.push(MC(id,`Which word is ${name}?`,ans,wrong,`${def} '${cap1(ans)}' is ${name.split(" (")[0]}.`,def))}
W("w-wordtype",T,40);
T=[];for(let i=0;i<36;i++){const id=`w-taptype:${i}`,r=rngFor(id),k=i%3,[lab,list,others]=k===0?["noun (naming word)",NOUN,[...VERB,...ADJ,...ADV]]:k===1?["verb (doing word)",VERB,[...NOUN,...ADJ,...ADV]]:["describing word",ADJ,[...NOUN,...VERB,...ADV]];
 const yes=shuf(list,r).slice(0,3),no=shuf(others,r).slice(0,3),items=shuf([...yes,...no],r);
 T.push({id,t:"multi",q:`Tap every ${lab}.`,items,ok:items.map((x,j)=>yes.includes(x)?j:-1).filter(j=>j>=0),h:k===0?"A noun is a person, a place or a thing.":k===1?"Which ones are things you can do?":"Which ones describe what something is like?",e:`${cap1(yes[0])}, ${yes[1]} and ${yes[2]} are ${k===0?"nouns":k===1?"verbs":"describing words"}. ${cap1(and(no))} are not.`})}
W("w-taptype",T,20);
// syllables
const SYL=[["cat",1],["sun",1],["frog",1],["school",1],["rabbit",2],["pencil",2],["tiger",2],["monkey",2],["apple",2],["window",2],["banana",3],["elephant",3],["butterfly",3],["dinosaur",3],["kangaroo",3],["umbrella",3],["computer",3],["crocodile",3],["octopus",3],["caterpillar",4],["helicopter",4],["watermelon",4],["alligator",4],["macaroni",4]];
T=SYL.map(([w,n])=>NUM(`w-syl:${w}`,`How many syllables (beats) are in ${w}?`,n,`${cap1(w)} has ${n} beat${n>1?"s":""}.`,"Clap as you say the word slowly."));
W("w-syllable",T,20);
// contractions
const CON=[["do not","don't",["dont","do'nt","d'not"]],["can not","can't",["cant","ca'nt","can'not"]],["I am","I'm",["Im","Iam'","I'am"]],["it is","it's",["its'","i'ts","itis"]],["you are","you're",["your","youre","you'are"]],["we are","we're",["were","wer'e","we'are"]],["is not","isn't",["isnt","is'nt","isn'ot"]],["did not","didn't",["didnt","did'nt","di'dnt"]],["I will","I'll",["Ill","Iwill'","I'wll"]],["she is","she's",["shes","she'is","sh'es"]],["let us","let's",["lets","le'ts","letus'"]],["was not","wasn't",["wasnt","was'nt","wa'snt"]],["have not","haven't",["havent","have'nt","ha'vent"]]];
T=CON.map(([a,c,w])=>MC(`w-con:${a}`,`What is the short way to write ${a}?`,c,w,`The apostrophe goes where letters are missing: ${a} → ${c}.`,"The apostrophe goes where a letter is missing."));
W("w-contraction",T,13);
// joining words
const JOIN=[["I wanted to play outside ___ it was raining.","but"],["I put on my coat ___ it was cold.","because"],["We went to the beach ___ built a sandcastle.","and"],["Sam was tired ___ he went to bed early.","so"],["I like apples ___ I don't like pears.","but"],["Mia laughed ___ the joke was funny.","because"],["Leo fed the cat ___ gave it a cuddle.","and"],["It was hot ___ we had ice cream.","so"],["The dog barked ___ it heard a noise.","because"],["I can swim ___ I can't dive yet.","but"],["We packed a picnic ___ walked to the park.","and"],["The road was wet ___ we walked carefully.","so"]];
T=JOIN.map(([s,a],i)=>MC(`w-join:${i}`,`Which joining word fits best?\n${s}`,a,["and","but","because","so"].filter(x=>x!==a),`'${a}' joins the two ideas: ${s.replace("___",a)}`,a==="because"?"Does the second part explain why?":a==="but"?"Do the two parts go against each other?":a==="so"?"Does the second part happen as a result?":"Are you just adding another idea?"));
W("w-join",T,12);
// feelings and saying words
const SAID=[["sad","sobbed"],["angry","snapped"],["happy","giggled"],["scared","whimpered"],["surprised","gasped"],["quiet","whispered"],["excited","cheered"]];
T=SAID.map(([m,w])=>MC(`w-said:${m}`,`Which word could replace 'said' to show someone is ${m}?`,w,SAID.filter(x=>x[0]!==m).map(x=>x[1]),`'${cap1(w)}' shows that the person is ${m}.`,"Try saying 'said' in that way. Which word matches?"));
const SET=[["a scary forest","dark",["happy","pink","tidy"]],["a sunny beach","golden",["gloomy","frozen","muddy"]],["a cosy bedroom","warm",["icy","scary","noisy"]],["a stormy sea","wild",["calm","dry","gentle"]],["a busy market","noisy",["silent","empty","sleepy"]],["a snowy mountain","freezing",["sandy","boiling","sunny"]],["a haunted house","creepy",["cheerful","sparkly","sunny"]],["a birthday party","exciting",["boring","gloomy","lonely"]]];
SET.forEach(([p,a,w],i)=>T.push(MC(`w-set:${i}`,`Which is the best describing word for ${p}?`,a,w,`'${cap1(a)}' helps the reader picture ${p}.`,`Close your eyes and picture ${p}.`)));
const OPEN=[["Crash! A spaceship landed in my backyard.",["This is my story.","The end.","I like cats."]],["\"Run!\" shouted Mum as the wave came closer.",["Once there was a day.","My story is about a wave.","It was a day."]],["Deep in the forest, something was glowing.",["The forest.","I went to a forest.","This story is good."]],["Splash! The puppy jumped straight into the pool.",["There was a puppy.","Puppies are dogs.","The end of the story."]]];
OPEN.forEach(([a,w],i)=>T.push(MC(`w-open:${i}`,"Which is the most exciting way to start a story?",a,w,"A sound word, speech or a mystery makes the reader want to keep going.","Which one makes you want to know what happens next?")));
const FEEL=["nervous","delighted","furious","lonely","proud","terrified","excited","grumpy"],NOTF=["table","quickly","under","pencil","jumped","blue","garden","slowly"];
FEEL.forEach((f,i)=>{const r=rngFor("w-feel:"+f);T.push(MC(`w-feel:${f}`,"Which word tells us how a character feels?",f,shuf(NOTF,r),`'${cap1(f)}' is a feeling word.`,"Which word could describe how you feel?"))});
W("w-craft",T,30);
// putting sentences and stories in order
const SENT=[["The","dog","ran","to","the","park."],["My","mum","made","a","big","cake."],["We","saw","a","whale","at","the","beach."],["Leo","kicked","the","ball","very","high."],["The","cat","is","asleep","on","my","bed."],["I","can","ride","my","bike","fast."],["Mia","read","a","book","about","sharks."],["Dad","planted","seeds","in","the","garden."],["A","frog","jumped","into","the","pond."],["The","bus","stopped","at","our","school."]];
T=SENT.map((s,i)=>({id:`w-sent:${i}`,t:"order",q:"Put the words in order to make a sentence.",items:s,h:"Which word has the capital letter? Which has the full stop?",e:s.join(" ")}));
const STORY=[["Sam planted a seed.","He watered it every day.","A little shoot came up.","It grew into a tall sunflower."],["Mia got out the bread.","She spread butter on it.","She added sprinkles.","She ate her fairy bread."],["The sky went dark.","Thunder rumbled.","Rain poured down.","A rainbow came out."],["Leo woke up.","He got dressed.","He ate breakfast.","He walked to school."],["Ava lost her tooth.","She put it under her pillow.","She fell asleep.","In the morning there was a coin."],["We packed the car.","We drove to the beach.","We built a sandcastle.","The waves washed it away."],["The egg cracked.","A chick poked its head out.","It wriggled free.","It ran to its mother."],["Ben mixed the paint.","He painted a rocket.","He let it dry.","He hung it on the wall."]];
STORY.forEach((s,i)=>T.push({id:`w-story:${i}`,t:"order",q:"Put the story in order.",items:s,h:"What has to happen first?",e:s.join(" ")}));
W("w-order",T,18);
})();

/* ---------- NEW READING PASSAGES ---------- */
const NEW_PASSAGES=[
{title:"The Platypus",kind:"Non-fiction",text:"The platypus is one of Australia's strangest animals. It has a bill like a duck, a flat tail like a beaver and webbed feet for swimming.\nPlatypuses live in rivers and creeks in eastern Australia. When a platypus dives, it closes its eyes, ears and nose. It finds food by feeling with its soft bill. It eats worms, insect larvae and tiny shrimps.\nThe platypus is a mammal, but it does something most mammals never do. It lays eggs!",qs:[
["Where do platypuses live?",["in rivers and creeks","in the desert","up in trees","in the snow"],"The text says platypuses live in rivers and creeks.","Look at the second paragraph."],
["How does a platypus find food underwater?",["by feeling with its bill","by looking with its eyes","by listening carefully","by smelling the water"],"It closes its eyes, ears and nose, so it feels for food with its soft bill.","What does it close when it dives?"],
["What is unusual about the platypus for a mammal?",["It lays eggs.","It has fur.","It can swim.","It eats worms."],"Most mammals don't lay eggs, but the platypus does.","Look at the last paragraph."],
["Which part of a platypus is like a duck's?",["its bill","its tail","its fur","its eyes"],"It has a bill like a duck.","Look at the first sentence about what it looks like."],
["What are webbed feet good for?",["swimming","climbing trees","flying","jumping"],"The text says it has webbed feet for swimming.","Find the words 'webbed feet'."]]},
{title:"Kookaburras",kind:"Non-fiction",text:"Kookaburras are large birds found all over eastern Australia. They are famous for their loud call, which sounds like someone laughing. You often hear them early in the morning and just before dark.\nKookaburras live in family groups. The whole family helps to look after the chicks.\nKookaburras eat insects, worms, lizards and even small snakes. A kookaburra sits very still on a branch, then swoops down to grab its food.",qs:[
["What does a kookaburra's call sound like?",["someone laughing","a dog barking","a bell ringing","someone crying"],"Their call sounds like someone laughing.","Look at the first paragraph."],
["When do you often hear kookaburras?",["early in the morning and just before dark","only at lunchtime","in the middle of the night","never"],"The text says early in the morning and just before dark.","Find the word 'often'."],
["Who helps look after the chicks?",["the whole family","only the mother","nobody","other kinds of birds"],"Kookaburras live in family groups, and the whole family helps.","Look at the middle paragraph."],
["How does a kookaburra catch its food?",["It waits on a branch, then swoops down.","It chases food along the ground all day.","It digs holes.","It dives deep under the water."],"It sits very still on a branch, then swoops down.","Look at the very last sentence."],
["Which of these would a kookaburra eat?",["a lizard","a banana","grass","bread"],"The text lists insects, worms, lizards and small snakes.","Look at the list of foods in the last paragraph."]]},
{title:"Octopus Tricks",kind:"Non-fiction",text:"An octopus has eight arms and no bones at all. Because it has no bones, it can squeeze through a gap as small as a coin!\nAn octopus is a master of hiding. It can change the colour of its skin in less than a second to match the rocks around it.\nIf a hungry shark comes too close, the octopus squirts a cloud of dark ink into the water. While the shark is confused, the octopus zooms away.\nDid you know an octopus has three hearts?",qs:[
["How many arms does an octopus have?",["eight","six","ten","four"],"The first sentence says an octopus has eight arms.","Look at the first sentence."],
["Why can an octopus squeeze through tiny gaps?",["It has no bones.","It is very small.","It has eight arms.","It has three hearts."],"Because it has no bones, it can squeeze through small gaps.","Find the word 'Because'."],
["Why does an octopus change colour?",["to hide","to look pretty","because it is cold","to make friends"],"It changes colour to match the rocks, which helps it hide.","Look at the second paragraph."],
["What does an octopus do when a shark comes close?",["squirts ink and zooms away","fights the shark","sings a song","falls asleep"],"It squirts dark ink, then zooms away while the shark is confused.","Look at the third paragraph."],
["What does 'confused' mean in this text?",["mixed up and not sure what is happening","very happy","very fast","very hungry"],"The ink makes the shark mixed up, so it doesn't know where the octopus went.","Why would ink make it hard for the shark?"]]},
{title:"The Moon",kind:"Non-fiction",text:"The Moon is our closest neighbour in space. It does not make its own light. It shines because sunlight bounces off it.\nThere is no air or water on the Moon, and the sky there is always black. Nothing lives on the Moon.\nIn 1969, two astronauts became the first people to walk on the Moon. Their footprints are probably still there, because there is no wind or rain to blow them away.",qs:[
["Why does the Moon shine?",["Sunlight bounces off it.","It makes its own light.","It is on fire.","It has lamps on it."],"The Moon doesn't make light. Sunlight bounces off it.","Look at the first paragraph."],
["What colour is the sky on the Moon?",["black","blue","pink","white"],"The text says the sky on the Moon is always black.","Look at the second paragraph."],
["When did people first walk on the Moon?",["1969","1869","2019","1999"],"In 1969 two astronauts walked on the Moon.","Look for a year in the text."],
["Why are the astronauts' footprints probably still there?",["There is no wind or rain.","The astronauts came back to fix them.","They are made of stone.","Moon animals guard them."],"There is no wind or rain to blow them away.","Find the word 'because' in the last paragraph."],
["Which words best describe the Moon?",["quiet and empty","busy and noisy","hot and wet","green and leafy"],"There is no air, no water and nothing living there.","What does the text say is NOT on the Moon?"]]},
{title:"How to Make Fairy Bread",kind:"Instructions",text:"You will need: white bread, soft butter, hundreds and thousands (tiny coloured sprinkles), a butter knife and a plate.\n1. Lay a slice of bread on the plate.\n2. Spread butter all over the bread with the knife.\n3. Shake hundreds and thousands over the butter until it is covered.\n4. Cut the bread into four triangles.\n5. Share your fairy bread at a party!",qs:[
["What are hundreds and thousands?",["tiny coloured sprinkles","a type of bread","a kind of knife","very big numbers"],"The text explains in brackets: tiny coloured sprinkles.","Look at the 'You will need' list."],
["What do you do straight after spreading the butter?",["shake on the sprinkles","cut the bread","eat it","toast it"],"Step 3 comes after step 2: shake on the sprinkles.","Look at step 3."],
["What shape do you cut the bread into?",["triangles","circles","squares","stars"],"Step 4 says to cut it into four triangles.","Look at step 4."],
["Why do you spread butter on before the sprinkles?",["so the sprinkles stick to the bread","to make the bread hot","to colour the bread","to make the bread hard"],"Soft butter is sticky, so the sprinkles stay on the bread.","What would happen to the sprinkles without butter?"],
{t:"order",q:"Put the steps in order.",items:["Lay the bread on the plate.","Spread on the butter.","Shake on the sprinkles.","Cut it into triangles."],h:"Look back at the numbered steps.",e:"Bread, butter, sprinkles, then cut."}]},
{title:"A Letter from Zoe",kind:"Letter",text:"Dear Grandpa,\nLast Saturday our class went to the zoo. My favourite animal was the giraffe. It was so tall that it could eat leaves from the top of a tree! We also saw a sleepy lion and two noisy monkeys.\nAt lunch a cheeky bird tried to steal my sandwich. Everyone laughed, even me.\nI wish you could have come. Can we go to the zoo together in the holidays?\nLove from Zoe",qs:[
["Who is the letter written to?",["Grandpa","Zoe","the teacher","a giraffe"],"It starts 'Dear Grandpa'.","Look at the very first line."],
["What was Zoe's favourite animal?",["the giraffe","the lion","the monkeys","the bird"],"Zoe says her favourite animal was the giraffe.","Find the word 'favourite'."],
["What did the bird try to do?",["steal Zoe's sandwich","sing a song","sit on her head","eat leaves"],"A cheeky bird tried to steal her sandwich.","Look at what happened at lunch."],
["Which word describes the lion?",["sleepy","noisy","cheeky","tall"],"Zoe saw a sleepy lion.","Find the word 'lion'."],
["What does Zoe want to do in the holidays?",["go to the zoo with Grandpa","stay at school","buy a giraffe","visit the beach"],"She asks if they can go to the zoo together in the holidays.","Look at the question near the end."]]},
{title:"Patch Goes Missing",kind:"Fiction",text:"Ollie took his old teddy, Patch, everywhere. One Sunday they went to the park. Ollie played on the slide, then on the swings, then raced Dad home for dinner.\nAt bedtime Ollie reached for Patch. His bed was empty. 'Patch is still at the park!' he cried.\nDad grabbed a torch, and they hurried back in the dark. There, under the swings, sat Patch, a little damp from the grass. Ollie squeezed him tight. 'You'll never get left behind again,' he whispered.",qs:[
["What is the name of Ollie's teddy?",["Patch","Ollie","Teddy","Sunday"],"His teddy is called Patch.","Look at the first sentence."],
["What did Ollie play on last before going home?",["the swings","the slide","the sandpit","the seesaw"],"He played on the slide, then the swings, then went home.","Look at the order of things he played on."],
["Why did they take a torch?",["It was dark.","The teddy was hiding.","Dad wanted to read.","It was raining."],"They hurried back to the park in the dark.","When did they go back?"],
["Where did they find Patch?",["under the swings","on the slide","in the car","at home"],"Patch was sitting under the swings.","Look at the last paragraph."],
["How did Ollie feel when he found Patch?",["happy","angry","bored","sleepy"],"He squeezed Patch tight, which shows he was happy to have him back.","What did Ollie do with Patch?"]]},
{title:"The School Play",kind:"Fiction",text:"It was the night of the school play. Amara was playing the moon. Her costume was silver and sparkly, but her tummy felt full of butterflies.\nShe peeked through the curtain. So many people! Her legs felt wobbly. Then she spotted her mum in the second row, giving her a thumbs up.\nAmara took a deep breath and stepped onto the stage. She remembered every word. When the play finished, the crowd clapped so loudly that Amara grinned from ear to ear.",qs:[
["What part was Amara playing?",["the moon","the sun","a star","a tree"],"Amara was playing the moon.","Look at the second sentence."],
["Her tummy felt 'full of butterflies'. What does that mean?",["She felt nervous.","She had eaten butterflies.","She was hungry.","She felt sleepy."],"Butterflies in your tummy is a way of saying you feel nervous.","How would you feel before going on stage?"],
["What helped Amara feel braver?",["seeing her mum give a thumbs up","eating a snack","looking at her costume","going home"],"She saw her mum giving her a thumbs up, then took a deep breath.","What did she see in the second row?"],
["What happened at the end?",["The crowd clapped loudly.","Amara forgot her words.","The curtain fell down.","Everyone went home early."],"The crowd clapped so loudly that Amara grinned.","Look at the last sentence."],
["'Grinned from ear to ear' means Amara was…",["very happy","very cross","very tired","very scared"],"A grin that big means a very happy smile.","Picture a smile that stretches from one ear to the other."]]},
{title:"Grandma's Vegetable Patch",kind:"Fiction",text:"Every Saturday, Kai helps Grandma in her vegetable patch. First they pull out the weeds. Then Kai fills the watering can and gives every plant a drink.\nToday Grandma pointed to a big orange shape hiding under some leaves. 'Our pumpkin is ready!' she said. It was so heavy that Kai had to roll it to the kitchen.\nThat night they made pumpkin soup. Kai thought it was the best soup in the whole world, because they had grown it themselves.",qs:[
["When does Kai help Grandma?",["every Saturday","every Monday","only at Christmas","every night"],"The first words are 'Every Saturday'.","Look at the first sentence."],
["What do they do first in the garden?",["pull out the weeds","water the plants","pick pumpkins","make soup"],"First they pull out the weeds.","Find the word 'First'."],
["How did Kai get the pumpkin to the kitchen?",["He rolled it.","He carried it on his head.","Grandma threw it.","He drove it in a car."],"It was so heavy that Kai had to roll it.","Why couldn't Kai carry it?"],
["What did they make with the pumpkin?",["soup","cake","a lantern","juice"],"That night they made pumpkin soup.","Look at the last paragraph."],
["Why did Kai think it was the best soup ever?",["They grew the pumpkin themselves.","It was very spicy.","Grandma bought it at the shop.","It was served cold."],"The text says it was the best because they had grown it themselves.","Find the word 'because'."]]},
{title:"Rainbows",kind:"Non-fiction",text:"Have you ever seen a rainbow after a shower of rain? Rainbows happen when sunlight shines through tiny drops of water in the air.\nSunlight looks white, but it is really made of many colours mixed together. When it passes through a raindrop, the colours spread out into a curved band.\nTo see a rainbow, you need the sun behind you and the rain in front of you. The colours always go in the same order: red, orange, yellow, green, blue, indigo and violet.",qs:[
["What makes a rainbow?",["sunlight shining through drops of water","snow and wind","clouds and thunder","the moon at night"],"Rainbows happen when sunlight shines through tiny drops of water.","Look at the first paragraph."],
["Where should the sun be when you look at a rainbow?",["behind you","in front of you","under your feet","right above the rainbow"],"You need the sun behind you and the rain in front of you.","Look at the last paragraph."],
["Which colour comes first in a rainbow?",["red","blue","green","violet"],"The order starts with red.","Look at the list of colours."],
["What is sunlight really made of?",["many colours mixed together","only yellow","only white","tiny raindrops"],"Sunlight looks white but is really many colours mixed together.","Look at the second paragraph."],
["What shape is a rainbow?",["a curved band","a square","a straight line","a star"],"The colours spread out into a curved band.","Find the word 'curved'."]]},
{title:"Little Penguins",kind:"Non-fiction",text:"Little penguins are the smallest penguins in the world. They are only about as tall as a ruler. They live along the southern coast of Australia.\nDuring the day, little penguins swim out to sea to catch small fish. They are excellent swimmers, but they cannot fly.\nWhen the sun goes down, they waddle up the beach together in a group called a parade. Then they go back to their burrows to feed their chicks.",qs:[
["What is special about little penguins?",["They are the smallest penguins.","They are the biggest penguins.","They can fly.","They live in the desert."],"Little penguins are the smallest penguins in the world.","Look at the first sentence."],
["What do little penguins eat?",["small fish","leaves","seeds","bread"],"They swim out to sea to catch small fish.","Look at the second paragraph."],
["When do the penguins come back up the beach?",["when the sun goes down","at breakfast time","at midday","never"],"When the sun goes down, they waddle up the beach.","Look at the last paragraph."],
["What is the group of penguins walking up the beach called?",["a parade","a herd","a school","a pack"],"The group is called a parade.","Find the word 'called'."],
["Why do the penguins go back to their burrows?",["to feed their chicks","to catch fish","to learn to fly","to play in the sand"],"They go back to their burrows to feed their chicks.","Look at the very last sentence."]]},
{title:"Honey Bees",kind:"Non-fiction",text:"Honey bees live together in a hive. Each hive has one queen bee, and her job is to lay eggs. Thousands of worker bees do everything else.\nWorker bees fly from flower to flower, collecting a sweet juice called nectar. Back at the hive, they turn the nectar into honey.\nWhen a bee finds lots of flowers, it does a special waggle dance. The dance tells the other bees which way to fly to find the food.",qs:[
["What is the queen bee's job?",["to lay eggs","to make honey","to guard the door","to dance"],"Her job is to lay eggs.","Look at the first paragraph."],
["What is nectar?",["a sweet juice from flowers","a kind of bee","honey in a jar","a type of hive"],"Nectar is a sweet juice that bees collect from flowers.","Find the word 'nectar'."],
["What do worker bees turn nectar into?",["honey","milk","water","jam"],"Back at the hive, they turn nectar into honey.","Look at the second paragraph."],
["Why does a bee do a waggle dance?",["to show other bees where the flowers are","because it is happy","to scare birds away","to wake the queen"],"The dance tells other bees which way to fly to find food.","Look at the last paragraph."],
["How many queen bees live in each hive?",["one","two","hundreds","none"],"Each hive has one queen bee.","Look at the second sentence."]]},
{title:"The Brave Little Boat",kind:"Fiction",text:"Tug was the smallest boat in the harbour. The big ships often laughed at him. 'You're too tiny to be useful,' they honked.\nOne stormy night, a huge ship called Marigold lost power near the rocks. The big boats were too wide to get close. But Tug was small enough to squeeze between the rocks. He threw Marigold a rope and pulled with all his might until she was safe.\nThe next morning, every ship in the harbour honked its horn for Tug.",qs:[
["Why did the big ships laugh at Tug?",["He was the smallest boat.","He was very slow.","He was painted pink.","He was the oldest boat."],"Tug was the smallest boat, and the ships said he was too tiny.","Look at the first paragraph."],
["What went wrong one stormy night?",["A huge ship lost power near the rocks.","Tug sank.","The harbour froze.","The ships ran out of food."],"A ship called Marigold lost power near the rocks.","Look at the second paragraph."],
["Why could Tug help when the big boats couldn't?",["He was small enough to get between the rocks.","He was the fastest boat.","He had the loudest horn.","He could fly."],"The big boats were too wide, but Tug could squeeze between the rocks.","What was different about Tug?"],
["Why did the ships honk their horns the next morning?",["to thank Tug","to laugh at Tug","to wake everyone up","because of the storm"],"They honked to cheer for Tug after he saved Marigold.","What had Tug just done?"],
["What is the lesson of this story?",["Even small ones can do big things.","Big ships are always best.","Never go out at night.","Storms are fun."],"Tug was small, but he saved the day.","Think about how the story starts and ends."]]},
{title:"Sea Turtles",kind:"Non-fiction",text:"Sea turtles spend almost all their lives in the ocean. But every few years, a mother turtle swims back to a beach to lay her eggs.\nShe drags herself up the sand at night and digs a deep hole with her back flippers. She lays around one hundred eggs, covers them with sand, and then returns to the sea.\nAbout two months later, the baby turtles hatch. They dig their way out and scurry down the beach towards the waves.",qs:[
["Where do sea turtles lay their eggs?",["in holes on a beach","in the ocean","in trees","in a nest of sticks"],"The mother digs a hole in the sand and lays her eggs there.","Look at the second paragraph."],
["What does the mother use to dig the hole?",["her back flippers","her mouth","a spade","her shell"],"She digs with her back flippers.","Find the word 'digs'."],
["About how many eggs does she lay?",["about one hundred","about two","about ten","about one thousand"],"She lays around one hundred eggs.","Look for a number in the text."],
["What does the mother do after laying her eggs?",["goes back to the sea","waits for them to hatch","carries them on her back","sits on them"],"She covers them with sand and then returns to the sea.","Look at the end of the second paragraph."],
{t:"order",q:"Put these events in order.",items:["The mother turtle comes up the beach.","She digs a hole and lays her eggs.","The baby turtles hatch.","The babies run to the sea."],h:"What has to happen before the babies can hatch?",e:"Up the beach, lay eggs, hatch, run to the sea."}]},
{title:"Nibbles Escapes",kind:"Fiction",text:"Nibbles was the class hamster. On Friday afternoon, Mr Lee noticed that the cage door was open and Nibbles was gone!\nEveryone searched the classroom. Ella looked in the bookshelf. Noah checked under the desks. Then Priya heard a crunching sound coming from the lunch basket.\nThere was Nibbles, cheeks stuffed with crackers, looking very pleased with himself. 'Mystery solved!' laughed Mr Lee, and he made sure to lock the cage door.",qs:[
["Who is Mr Lee most likely to be?",["the teacher","a student","the hamster","a shopkeeper"],"He is in charge of the classroom and the class hamster, so he is the teacher.","Who looks after a class?"],
["How did Priya find Nibbles?",["She heard a crunching sound.","She saw his tail.","Nibbles called out to her.","She found a map."],"Priya heard a crunching sound coming from the lunch basket.","Look at the second paragraph."],
["Where was Nibbles hiding?",["in the lunch basket","in the bookshelf","under the desks","in his cage"],"He was in the lunch basket.","Where was the crunching sound coming from?"],
["Why were Nibbles' cheeks stuffed?",["He was eating crackers.","He had a sore tooth.","He was holding his breath.","He was blowing bubbles."],"His cheeks were stuffed with crackers.","Look at the last paragraph."],
["What did Mr Lee do at the end?",["locked the cage door","gave Nibbles away","bought more crackers","went home"],"He made sure to lock the cage door.","Look at the very last sentence."]]},
{title:"Ember and the Dark",kind:"Fiction",text:"Ember was a young dragon who could breathe fire, fly over mountains and roar louder than thunder. But Ember had a secret. She was afraid of the dark.\nEach night she hid under her wing until the sun came up. One night her friend Owl flew down beside her. 'The dark is when the stars come out,' Owl said. 'Come and see.'\nEmber peeked out. The sky was full of twinkling lights. She puffed a tiny flame to light the way, and together they flew among the stars.",qs:[
["What was Ember's secret?",["She was afraid of the dark.","She couldn't fly.","She couldn't breathe fire.","She was really an owl."],"Ember's secret was that she was afraid of the dark.","Find the word 'secret'."],
["What did Ember do each night?",["hid under her wing","flew to the moon","roared at the stars","ate dinner"],"Each night she hid under her wing until the sun came up.","Look at the second paragraph."],
["Who helped Ember?",["Owl","the sun","another dragon","a mountain"],"Her friend Owl flew down to help.","Who flew down beside her?"],
["What did Ember see when she peeked out?",["twinkling stars","a storm","a monster","the sun"],"The sky was full of twinkling lights: the stars.","Look at the last paragraph."],
["How was Ember different at the end?",["She was brave enough to fly at night.","She stopped breathing fire.","She fell asleep.","She moved house."],"At the start she hid in the dark. At the end she flew among the stars.","Compare the start and the end."]]},
{title:"Wombats",kind:"Non-fiction",text:"Wombats are short, strong animals that live in Australia. They have stumpy legs and sharp claws, which make them excellent diggers.\nA wombat digs a long tunnel called a burrow, where it sleeps during the day. At night it comes out to eat grass and roots.\nA wombat's pouch faces backwards, towards its back legs. This means dirt doesn't get into the pouch when the mother is digging. Wombats are also famous for their poo, which comes out shaped like little cubes!",qs:[
["What are wombats very good at?",["digging","climbing trees","swimming","flying"],"Their legs and claws make them excellent diggers.","Look at the first paragraph."],
["When do wombats come out to eat?",["at night","in the morning","at midday","all day long"],"At night it comes out to eat grass and roots.","Look at the second paragraph."],
["Why does a wombat's pouch face backwards?",["so dirt doesn't get in when it digs","so the baby can see out","so it can carry food","so it stays cool"],"It faces backwards so dirt doesn't get into the pouch when digging.","Find the words 'This means'."],
["What is a burrow?",["a long tunnel where a wombat sleeps","a type of food","a baby wombat","a kind of claw"],"A wombat digs a long tunnel called a burrow and sleeps there.","Find the word 'burrow'."],
["What shape is wombat poo?",["cubes","balls","stars","triangles"],"Wombat poo comes out shaped like little cubes.","Look at the very last sentence."]]},
{title:"The Lunchbox Swap",kind:"Fiction",text:"Mia and Josh sat next to each other at lunch. Mia had cheese sandwiches every single day. Josh had sushi every single day.\n'I'm so bored of cheese,' sighed Mia. 'I'm so bored of sushi,' sighed Josh. They looked at each other and had the same idea at the same time.\n'Swap?' they both said. Mia loved the sushi, and Josh loved the cheese sandwich. Now, every Friday, they swap lunches.",qs:[
["What did Mia have for lunch every day?",["cheese sandwiches","sushi","pasta","fruit"],"Mia had cheese sandwiches every single day.","Look at the first paragraph."],
["How did Mia and Josh feel about their lunches?",["bored","excited","angry","scared"],"They both sighed and said they were bored.","What word do they both say?"],
["What idea did they both have?",["to swap lunches","to buy lunch","to skip lunch","to cook lunch"],"They both said 'Swap?' at the same time.","Look at the last paragraph."],
["Did they like the swap?",["Yes, they both loved it.","No, they both hated it.","Only Mia liked it.","Only Josh liked it."],"Mia loved the sushi and Josh loved the cheese sandwich.","What did each of them think of the new lunch?"],
["How often do they swap now?",["every Friday","every day","never","once a year"],"Now, every Friday, they swap lunches.","Look at the very last sentence."]]}
];

const HAND={
maths:[
["What is 7 + 8?",["15","14","16","13"],"7 + 3 makes 10, then 5 more makes 15.","Make 10 first: 7 + 3 = 10. How many are left over from the 8?"],
["What is 20 − 6?",["14","16","13","12"],"Count back 6 from 20: 19, 18, 17, 16, 15, 14.","Count back 6 jumps from 20 on your fingers."],
["9 + ? = 17. What is the missing number?",["8","7","9","6"],"9 + 1 makes 10, then 7 more makes 17. 1 + 7 = 8.","Count on from 9 until you reach 17. How many jumps?"],
["Sam has 12 stickers. He gives 5 away, then gets 3 more. How many does he have now?",["10","9","4","20"],"12 − 5 = 7, then 7 + 3 = 10.","Do it in two steps: take away 5 first, then add 3."],
["Count in 5s: 15, 20, 25, ?, 35",["30","26","40","28"],"Counting in fives, 30 comes after 25.","Each number is 5 more than the one before."],
["Which number is the biggest?",["74","47","70","44"],"74 has 7 tens and 4 ones, more than the others.","Look at the tens first. Which numbers have the most tens?"],
["What is half of 18?",["9","8","6","10"],"9 + 9 = 18, so half of 18 is 9.","Which number added to itself makes 18?"],
["What is double 7?",["14","13","12","77"],"Double 7 means 7 + 7 = 14.","Double means add the number to itself."],
["There are 3 bags. Each bag has 4 apples. How many apples altogether?",["12","7","10","16"],"4 + 4 + 4 = 12.","Draw 3 bags with 4 dots in each, then count every dot."],
["What time does this clock show?",["3 o'clock","12 o'clock","Half past 3","9 o'clock"],"The long hand points to 12 and the short hand points to 3.","The short hand shows the hour. The long hand on 12 means o'clock.",{clock:[3,0]}],
["What time does this clock show?",["Half past 7","Half past 6","7 o'clock","6 o'clock"],"The long hand on 6 means half past. The short hand has just gone past 7.","The long hand on 6 means half past. Which number has the short hand just gone past?",{clock:[7,30]}],
["What number is 10 more than 36?",["46","37","26","45"],"Adding 10 makes the tens go up by one: 36 becomes 46.","When you add 10, only the tens digit changes."],
["You have a 50c coin and two 20c coins. How much money is that?",["90c","70c","72c","$1"],"50 + 20 + 20 = 90 cents.","Start at 50, then count on 20, and 20 more."],
["Mia is 4th in a line. There are 3 people behind her. How many people are in the line?",["7","6","8","4"],"3 people in front, then Mia, then 3 behind: 3 + 1 + 3 = 7.","Draw it: 3 people, then Mia, then 3 more."],
["10 lollies are shared equally between 2 friends. How many does each friend get?",["5","4","8","6"],"5 + 5 = 10, so each friend gets 5.","Share them out one at a time, one for you, one for me."],
["Which number is odd?",["15","12","18","20"],"Odd numbers end in 1, 3, 5, 7 or 9. 15 ends in 5.","Look at the last digit of each number."],
["Which number has 6 tens and 3 ones?",["63","36","603","9"],"6 tens is 60, plus 3 ones makes 63.","The tens digit comes first, then the ones."],
["15 − ? = 8. What is the missing number?",["7","8","6","23"],"8 + 7 = 15, so 15 − 7 = 8.","Count up from 8 to 15."],
["A spider has 8 legs. How many legs do 2 spiders have?",["16","10","14","18"],"8 + 8 = 16.","Add 8 and 8."],
["How many corners do a rectangle and a triangle have altogether?",["7","6","8","5"],"A rectangle has 4 corners and a triangle has 3. 4 + 3 = 7.","Count the corners on each shape, then add them."],
["Today is Monday. What day will it be in 3 days?",["Thursday","Wednesday","Friday","Tuesday"],"Tuesday is 1, Wednesday is 2, Thursday is 3.","Say the days after Monday and count 3."],
["Tom is 6. His sister is 3 years older. How old will his sister be in 2 years?",["11","9","8","10"],"His sister is 6 + 3 = 9 now. In 2 years she will be 11.","First work out how old his sister is now."],
["Ben has 9 marbles. Ali has 4 more than Ben. How many marbles do they have together?",["22","13","18","17"],"Ali has 9 + 4 = 13. Together: 9 + 13 = 22.","First work out how many marbles Ali has."],
["What is 5 + 5 + 5 + 5?",["20","25","15","10"],"Four fives: 5, 10, 15, 20.","Count in fives, four times."],
["Which sum is the same as 8 + 6?",["10 + 4","10 + 6","7 + 5","9 + 4"],"8 + 6 = 14, and 10 + 4 = 14 too.","Work out 8 + 6 first, then check each choice."],
["A pencil costs 30c. How much do 3 pencils cost?",["90c","60c","33c","$1"],"30 + 30 + 30 = 90 cents.","Count in 30s three times."],
["What number comes next?\n1, 3, 5, 7, ?",["9","8","10","11"],"Add 2 each time.","How much bigger is each number than the one before?"],
["What number comes next?\n1, 2, 4, 8, ?",["16","10","12","9"],"Each number is doubled: 8 + 8 = 16.","2 is double 1. 4 is double 2…"],
["What number comes next?\n20, 18, 16, 14, ?",["12","13","10","15"],"Take away 2 each time.","How much smaller is each number?"],
["What number is missing?\n3, 6, ?, 12, 15",["9","8","10","7"],"Count in 3s: 3, 6, 9, 12, 15.","How much bigger is each number?"],
["If ▲ = 2 and ● = 3, what is ▲ + ● + ●?",["8","7","5","6"],"2 + 3 + 3 = 8.","Swap each shape for its number, then add."],
["1 apple weighs the same as 2 pears. How many pears weigh the same as 3 apples?",["6","5","3","4"],"Each apple matches 2 pears: 2 + 2 + 2 = 6.","Each apple is the same as 2 pears."],
["A frog jumps 2 steps forward then 1 step back on each go. After 3 goes, how far forward is it?",["3 steps","6 steps","9 steps","2 steps"],"Each go it ends up 1 step further forward. 3 goes = 3 steps.","Where is the frog after just 1 go?"],
["The first picture shows the books I read last week. My friend Jason read twice as many books as I did. Which picture shows how many books Jason read?",["@n-book-4","@n-book-3","@n-book-2","@n-book-1"],"I read 2 books. Twice as many means 2 + 2 = 4.","Twice as many means double.",{seq:["n-book-2"]}],
["Mia had these apples. She ate 2 of them. Which picture shows how many are left?",["@n-apple-3","@n-apple-2","@n-apple-5","@n-apple-7"],"Mia had 5 apples. 5 − 2 = 3.","Count the apples first, then take away 2.",{seq:["n-apple-5"]}],
["Which picture has the most stars?",["@n-star-7","@n-star-5","@n-star-6","@n-star-4"],"7 is more than 6, 5 or 4.","Count each group carefully, then compare."],
["Sam has these balloons. Lily has 3 more than Sam. Which picture shows Lily's balloons?",["@n-balloon-7","@n-balloon-4","@n-balloon-6","@n-balloon-1"],"Sam has 4 balloons. 4 + 3 = 7.","Count Sam's balloons, then count on 3.",{seq:["n-balloon-4"]}],
["These fish are shared equally between 2 bowls. How many fish go in each bowl?",["4","2","6","8"],"There are 8 fish. 4 + 4 = 8, so each bowl gets 4.","Share them out one at a time into two bowls.",{seq:["n-fish-8"]}],
["Which picture shows half of these pencils?",["@n-pencil-3","@n-pencil-2","@n-pencil-4","@n-pencil-6"],"There are 6 pencils. Half of 6 is 3.","Which number added to itself makes 6?",{seq:["n-pencil-6"]}],
["Which picture shows 2 fewer books than this one?",["@n-book-3","@n-book-7","@n-book-5","@n-book-2"],"There are 5 books. 2 fewer is 5 − 2 = 3.","Fewer means less. Take away 2.",{seq:["n-book-5"]}],
["Tom has these stars. He gets the same number again. Which picture shows how many he has now?",["@n-star-6","@n-star-4","@n-star-5","@n-star-3"],"Tom has 3 stars. The same again is 3 + 3 = 6.","The same number again means double.",{seq:["n-star-3"]}],
{t:"num",q:"How many more apples are there than stars?",a:"2",v:{seq:["n-apple-6","n-star-4"]},h:"Count the apples, count the stars, then find the difference.",e:"6 apples and 4 stars. 6 − 4 = 2."},
{t:"num",q:"Each balloon costs 5c. How many cents do these balloons cost altogether?",a:"15",v:{seq:["n-balloon-3"]},h:"Count in 5s, once for each balloon.",e:"3 balloons: 5, 10, 15 cents."},
{t:"num",q:"What is 13 + 9?",a:"22",h:"13 + 7 makes 20. Then add the last 2.",e:"13 + 7 = 20, then 2 more makes 22."},
{t:"num",q:"A box holds 10 eggs. How many eggs are in 4 boxes?",a:"40",h:"Count in tens, 4 times.",e:"10, 20, 30, 40."},
{t:"num",q:"There were 25 birds on a tree. 9 flew away. How many birds are left?",a:"16",h:"Take away 5 to get to 20, then take away 4 more.",e:"25 − 5 = 20, then 20 − 4 = 16."},
{t:"num",q:"What is double 12?",a:"24",h:"Double 10, double 2, then add them together.",e:"Double 10 is 20 and double 2 is 4. 20 + 4 = 24."},
{t:"num",q:"What number comes next?\n2, 5, 8, 11, ?",a:"14",h:"How much is added each time?",e:"Add 3 each time: 11 + 3 = 14."},
{t:"num",q:"Jo has 3 shirts and 2 pairs of shorts. How many different outfits can she make?",a:"6",h:"Each shirt can go with each pair of shorts.",e:"Each of the 3 shirts goes with 2 shorts: 2 + 2 + 2 = 6."},
{t:"order",q:"Put these numbers in order, smallest first.",items:["19","37","61","73","91"],h:"Look at the tens digit first.",e:"19, 37, 61, 73, 91."},
{t:"multi",q:"Tap every number that is even.",items:["14","9","22","35","8","17"],ok:[0,2,4],h:"Even numbers end in 0, 2, 4, 6 or 8.",e:"14, 22 and 8 are even: they end in 4, 2 and 8. 9, 35 and 17 are odd."},
{t:"multi",q:"Tap every sum that makes 10.",items:["6 + 4","3 + 8","7 + 3","5 + 4","2 + 8","9 + 2"],ok:[0,2,4],h:"Work out each sum one at a time.",e:"6 + 4, 7 + 3 and 2 + 8 all make 10. 3 + 8 = 11, 5 + 4 = 9 and 9 + 2 = 11, so they don't."}
],
verbal:[
["Which word rhymes with cake?",["lake","cat","kick","cook"],"Cake and lake both end with the 'ake' sound.","Say each word. Which one ends like c-ake?"],
["What is the opposite of tall?",["short","big","long","thin"],"Tall and short are opposites.","Think of a giraffe next to a mouse."],
["Which word means the same as big?",["large","tiny","quick","soft"],"Big and large mean the same thing.","Which word could swap in for 'big' in 'a big dog'?"],
["Which is a compound word (two words joined together)?",["rainbow","rabbit","river","ribbon"],"Rain + bow = rainbow.","Can you split one of them into two real words?"],
["Which word does not belong?\napple, banana, carrot, grape",["carrot","apple","banana","grape"],"A carrot is a vegetable. The others are fruits.","Which one grows under the ground?"],
["What is the opposite of arrive?",["leave","come","reach","land"],"Arrive means to get somewhere. Leave means to go away.","You arrive at a party. What do you do at the end?"],
["Which word is the odd one out?\nhappy, glad, cheerful, sad",["sad","happy","glad","cheerful"],"Happy, glad and cheerful mean nearly the same. Sad is the opposite.","Three of these are happy feelings."],
["Which word comes first in alphabetical order?",["bat","cat","dog","egg"],"b comes before c, d and e in the alphabet.","Look at the first letter of each word."],
["Bird is to nest as bee is to ___",["hive","honey","flower","tree"],"A bird lives in a nest. A bee lives in a hive.","Where does a bird live? Where does a bee live?"],
["Glove is to hand as sock is to ___",["foot","shoe","leg","toe"],"A glove goes on a hand. A sock goes on a foot.","What does a glove go on? What does a sock go on?"],
["Ann is taller than Bo. Bo is taller than Cy. Who is the shortest?",["Cy","Ann","Bo","They are all the same"],"Ann is tallest, then Bo, then Cy.","Line them up from tallest to shortest."],
["All bloops are blue. Zed is a bloop. What colour is Zed?",["blue","red","green","We can't tell"],"Every bloop is blue, and Zed is a bloop.","Is Zed one of the bloops?"],
["Kim has more apples than Joe. Joe has more apples than Pat. Who has the most?",["Kim","Joe","Pat","Kim and Pat"],"Kim has the most, then Joe, then Pat.","Line them up from most to fewest."],
["Sun is to day as moon is to ___",["night","star","sky","sleep"],"We see the sun in the day and the moon at night.","When do we see the sun? When do we see the moon?"],
["Tim came 2nd in a race. Sue finished just before Tim. What place did Sue come?",["1st","3rd","2nd","4th"],"Just before 2nd is 1st.","Who finishes just before 2nd?"],
["Up is to down as in is to ___",["out","on","under","inside"],"Up and down are opposites. In and out are opposites.","Up and down are opposites."],
["Tomorrow is Saturday. What day was yesterday?",["Thursday","Friday","Sunday","Wednesday"],"If tomorrow is Saturday, today is Friday, so yesterday was Thursday.","If tomorrow is Saturday, what day is today?"],
["Which word means the same as tiny?",["small","huge","loud","fast"],"Tiny and small both mean not very big.","Which word could swap in for 'tiny' in 'a tiny ant'?"],
["What is the opposite of empty?",["full","open","clean","light"],"An empty cup has nothing in it. A full cup is filled up.","Think of a cup of water."],
["Puppy is to dog as kitten is to ___",["cat","mouse","pet","milk"],"A puppy is a baby dog. A kitten is a baby cat.","A puppy is a baby dog. What is a kitten a baby of?"],
["Hot is to cold as wet is to ___",["dry","rain","warm","water"],"Hot and cold are opposites. Wet and dry are opposites.","Hot and cold are opposites. What is the opposite of wet?"],
["Which word fits in front of all of these?\n___ball, ___man, ___flake",["snow","foot","rain","sun"],"Snowball, snowman and snowflake.","Think of winter."],
["Which small word is hidden inside carpet?",["pet","cap","tar","apt"],"car-PET. (The word car is hidden there too!)","Cover up the first three letters."],
["Which word does not belong?\nlion, tiger, cheetah, goldfish",["goldfish","lion","tiger","cheetah"],"Lions, tigers and cheetahs are big wild cats. A goldfish is not.","Three of these are big cats."],
["Which word belongs with these?\nhammer, saw, spanner",["drill","apple","sock","cloud"],"A hammer, saw, spanner and drill are all tools.","What are a hammer, a saw and a spanner?"],
["Mix up the letters of pot. Which word can you make?",["top","pet","tap","pit"],"p-o-t can be rearranged into t-o-p.","Use only the letters p, o and t."],
["Which word makes a new word with all of these?\nstar___, gold___, sword___",["fish","ball","light","man"],"Starfish, goldfish and swordfish are all sea animals.","They are all things that swim."],
["If A = 1, B = 2 and C = 3, what does 3 1 2 spell?",["CAB","BAD","ACE","CAT"],"3 is C, 1 is A, 2 is B: CAB.","Swap each number for its letter."],
["In a secret code, each letter moves one step along the alphabet. CAT becomes DBU. What does DOG become?",["EPH","CNF","EOG","DPH"],"D moves to E, O moves to P, G moves to H: EPH.","Do one letter at a time. What letter comes after D?"],
["Sam was so ___ that he ate three sandwiches.",["hungry","sleepy","tidy","quiet"],"Eating lots of food shows Sam was hungry.","Why would someone eat three sandwiches?"],
["What is a baby frog called?",["a tadpole","a foal","a cub","a chick"],"A baby frog is a tadpole. It lives in water and grows legs later.","It wiggles in ponds before it grows legs."],
["A group of fish swimming together is called a ___",["school","herd","flock","pack"],"A group of fish is a school. A flock is birds, a herd is cows.","It is the same word as a place you go to learn!"],
{t:"multi",q:"Tap every word that means happy.",items:["glad","joyful","cross","cheerful","grumpy","upset"],ok:[0,1,3],h:"Imagine a smiley face. Which words go with it?",e:"Glad, joyful and cheerful all mean happy. Cross, grumpy and upset do not."},
{t:"multi",q:"Tap every word that rhymes with light.",items:["kite","bite","lit","night","late","white"],ok:[0,1,3,5],h:"Say 'light', then say each word after it.",e:"Kite, bite, night and white all end with the 'ite' sound. Lit and late sound different."},
{t:"multi",q:"Tap every animal that lives in water.",items:["whale","shark","camel","octopus","horse","owl"],ok:[0,1,3],h:"Which ones could you see at the aquarium?",e:"Whales, sharks and octopuses live in the sea. Camels, horses and owls live on land."},
{t:"order",q:"Put these words in order, smallest size first.",items:["tiny","small","big","huge"],h:"Which word means really, really small?",e:"Tiny, small, big, huge."},
{t:"order",q:"Put these words in alphabetical order.",items:["bat","bed","big","box","bus"],h:"They all start with b. Look at the second letter: a, e, i, o, u.",e:"bat, bed, big, box, bus."}
],
nonverbal:[
["What comes next?",["@bs","@rc","@yt","@gs"],"The pattern repeats: red circle, blue square.","Say the colours out loud: red, blue, red, blue…",{seq:["rc","bs","rc","bs","rc","?"]}],
["What comes next?",["@yt","@bc","@ys","@rt"],"Each group is two yellow triangles then a blue circle. The second triangle is missing.","Find the group of shapes that repeats.",{seq:["yt","yt","bc","yt","yt","bc","yt","?"]}],
["What comes next?",["@yt","@yc","@bt","@rs"],"Each colour has a circle, then a square, then a triangle. Yellow needs its triangle.","Look at the colours first, then the shapes inside each colour.",{seq:["rc","rs","rt","bc","bs","bt","yc","ys","?"]}],
["Which shape is the odd one out?",["@gs","@rt","@bt","@yt"],"All the others are triangles.","Count the corners on each shape."],
["How many triangles can you see?",["4","3","5","2"],"There are 4 triangles: red, yellow, red and blue.","Triangles have 3 corners. Point and count.",{seq:["rt","bs","yt","gc","rt","bt","ys"]}],
["A mirror stands beside each letter. Which letter looks the same in the mirror?",["A","B","R","F"],"A is the same on its left and right sides, so a mirror at the side does not change it. B, R and F would face the other way.","Imagine folding each letter down the middle, from top to bottom."],
["How many faces (flat sides) does a cube have?",["6","4","8","12"],"A cube has 6 faces, like a dice.","Think of a dice. Count its sides."],
["You face the door, then turn right two times. Which way are you facing now?",["Away from the door","Towards the door","Towards your left","Towards your right"],"Two right turns make a half turn, so you face the opposite way.","Stand up and try it!"],
["The arrow turns each time. What comes next?",["@ra0","@ra2","@ra1","@ba0"],"The arrow makes a quarter turn clockwise each time: up, right, down, left, then up again.","Watch which way the arrow points each time.",{seq:["ra0","ra1","ra2","ra3","?"]}],
["What comes next?",["@ba0","@ba2","@ba1","@ba3"],"The pattern is up, up, down. After one up arrow comes another up arrow.","Find the group of arrows that repeats.",{seq:["ba0","ba0","ba2","ba0","ba0","ba2","ba0","?"]}],
["Look at the top row. Do the same to the bottom row. What goes in the empty box?",["@bs.","@bs","@rs.","@bc."],"In the top row the big shape becomes small. So the big blue square becomes a small blue square.","What changes from the first box to the second?",{matrix:["rc","rc.","bs","?"]}],
["Look at the top row. Do the same to the bottom row. What goes in the empty box?",["@ga3","@ga1","@ga0","@ra3"],"The arrow turns to face the opposite way. A green arrow pointing right becomes a green arrow pointing left.","Which way does the arrow point in each box on the top row?",{matrix:["ra0","ra2","ga1","?"]}],
["Look at the top row. Do the same to the bottom row. What goes in the empty box?",["@bs","@ys","@bt","@rs"],"Yellow changes to blue but the shape stays the same. The yellow square becomes a blue square.","Does the colour change or the shape change?",{matrix:["yt","bt","ys","?"]}],
["Which arrow is the odd one out?",["@ya3","@ra1","@ba1","@ga1"],"The other arrows all point right. The yellow one points left.","Look at which way each arrow points, not the colour."],
["A mirror stands beside this arrow. What does the arrow look like in the mirror?",["@ba3","@ba1","@ba0","@ba2"],"A mirror at the side swaps left and right, so a right arrow looks like a left arrow.","Hold your hand up to a mirror and point right.",{seq:["ba1"]}],
["This arrow makes a half turn. Which way does it point now?",["@ra2","@ra0","@ra1","@ra3"],"A half turn makes it face the opposite way: up becomes down.","A half turn is like turning around to face behind you.",{seq:["ra0"]}],
["A square piece of paper is cut from one corner to the opposite corner. What shapes do you get?",["2 triangles","2 squares","2 circles","4 triangles"],"Cutting a square from corner to corner makes 2 triangles.","Draw a square, then draw a line from corner to corner."],
["How many shapes are NOT circles?",["3","4","2","7"],"The square, triangle and diamond are not circles: 3.","Point at every shape that is round. Then count the others.",{seq:["bc","rs","gc","yt","bc","rd","yc"]}],
["Each row and each column has one of each shape. What goes in the empty box?",["@bs","@rc","@yt","@gd"],"The bottom row already has a yellow triangle and a red circle, so it needs the blue square.","Look at the bottom row. Which shape is missing?",{latin:[["rc","bs","yt"],["bs","yt","rc"],["yt","rc","?"]]}],
["Each row and each column has the same three arrows. What goes in the empty box?",["@ga0","@ga1","@ga2","@ra0"],"The bottom row already has a down arrow and a right arrow, so it needs the up arrow.","Look at the middle column too. Which arrow is missing?",{latin:[["ga0","ga1","ga2"],["ga1","ga2","ga0"],["ga2","?","ga1"]]}],
["Amy, Ben and Cal each have one pet: a cat, a dog or a fish. Amy does not have the cat or the dog. Ben does not have the cat. Which pet does Cal have?",["the cat","the dog","the fish","no pet"],"Amy must have the fish. Ben can't have the cat, so he has the dog. That leaves the cat for Cal.","Work out Amy's pet first."],
["Which face does not belong with the others?",["@face-neutral","@face-happy","@face-happy","@face-happy","@face-happy"],"All the other faces are smiling. This one has a straight mouth.","Look closely at each mouth."],
["Which face does not belong with the others?",["@face-wink","@face-happy","@face-happy","@face-happy","@face-happy"],"This face has one eye closed. The others have both eyes open.","Look closely at the eyes."],
["Which face does not belong with the others?",["@face-surprised","@face-sad","@face-sad","@face-sad","@face-sad"],"The other faces are sad. This one has a round open mouth because it is surprised.","Look at each mouth carefully."],
["Which shape does not belong with the others?",["@oc","@kc","@kc","@kc","@kc"],"This circle is white inside. The others are coloured in black.","Look at the inside of each circle."],
["Which shape does not belong with the others?",["@ot.","@ot","@ot","@ot","@ot"],"This triangle is smaller than the others.","Look at the size of each triangle."],
["Which shape does not belong with the others?",["@kt2","@kt","@kt","@kt","@kt"],"This triangle is upside down. The others point up.","Which way does each triangle point?"],
["The two circles at the top go together in a certain way. Which shape goes in the empty box so the triangles go together in the same way?",["@kt.","@kt2.","@ot.","@kt"],"The big white circle becomes a small black circle. So the big white triangle becomes a small black triangle, still pointing up.","What changes from the first circle to the second: the size, the colour, or both?",{matrix:["oc","kc.","ot","?"]}],
["The two squares at the top go together in a certain way. Which shape goes in the empty box so the diamonds go together in the same way?",["@od.","@kd.","@od","@os."],"The big black square becomes a small white square. So the big black diamond becomes a small white diamond.","What changes: the size, the colour, or both?",{matrix:["ks","os.","kd","?"]}],
["The two triangles at the top go together in a certain way. Which shape goes in the empty box so the bottom row goes together in the same way?",["@ot2","@ot","@kt2","@ot."],"The black triangle turns upside down. So the white triangle turns upside down too, and stays white.","What happens to the first triangle?",{matrix:["kt","kt2","ot","?"]}],
["The two squares at the top go together in a certain way. Which shape goes in the empty box so the circles go together in the same way?",["@kc","@oc","@kc.","@ks"],"The small square becomes big and stays the same colour. So the small black circle becomes a big black circle.","Does the size change? Does the colour change?",{matrix:["os.","os","kc.","?"]}],
["What comes next?",["@oc.","@oc","@kc.","@kc"],"The pattern goes big, small, big, small. Next is a small white circle.","Look at the size of each circle.",{seq:["oc","oc.","oc","oc.","oc","?"]}],
["What comes next?",["@ks","@os","@kc","@ks."],"The pattern goes black, white, black, white. Next is a big black square.","Look at the colours: black, white…",{seq:["ks","os","ks","os","ks","os","?"]}],
["What comes next?",["@face-sad","@face-happy","@face-neutral","@face-wink"],"The faces go happy, sad, happy, sad. Next is a sad face.","Say each face out loud: happy, sad…",{seq:["face-happy","face-sad","face-happy","face-sad","face-happy","?"]}],
["What comes next?",["@kt3","@kt1","@kt2","@kt0"],"The triangle makes a quarter turn each time: up, right, down, then left.","Watch which way the point of the triangle faces.",{seq:["kt0","kt1","kt2","?"]}],
{t:"num",q:"How many smiling faces can you see?",a:"4",v:{seq:["face-happy","face-sad","face-happy","face-neutral","face-happy","face-sad","face-happy"]},h:"Look for the mouths that curve up.",e:"There are 4 smiling faces."},
{t:"multi",q:"Tap every triangle.",items:["@rt","@bs","@yt","@gc","@bt","@rd","@gt"],ok:[0,2,4,6],h:"Triangles have 3 corners and 3 sides.",e:"There are 4 triangles: red, yellow, blue and green. The others are a square, a circle and a diamond."},
{t:"multi",q:"Tap every arrow that points up.",items:["@ra0","@ba1","@ga0","@ya2","@ba0","@ra3"],ok:[0,2,4],h:"Up means towards the top of the screen.",e:"Three arrows point up: red, green and blue. The others point right, down or left."},
{t:"order",q:"Put the shapes in order, fewest corners first.",items:["@bc","@rt","@gs"],h:"Count the corners. A circle has none!",e:"Circle (0), triangle (3), square (4)."},
{t:"num",q:"How many squares can you see?",a:"5",v:{grid:1},h:"Don't forget the big square around the outside!",e:"4 small squares plus 1 big square = 5."},
{t:"num",q:"How many sides do 3 triangles have altogether?",a:"9",h:"Each triangle has 3 sides.",e:"3 + 3 + 3 = 9."}
],
writing:[
["Which word is a noun (a naming word)?",["dog","happy","quickly","under"],"A dog is a thing you can name.","A noun is a person, place or thing. Which one could you pat?"],
["Which word is spelled correctly?",["because","becaus","becuse","bekause"],"Because is spelled b-e-c-a-u-s-e.","Say it slowly: be-cause. Listen for the 'au' and the 'se' at the end."],
["What is the plural of fox (more than one)?",["foxes","foxs","foxies","fox"],"Words ending in x add 'es': foxes.","Say 'two foxes' out loud. Hear the extra sound at the end?"],
["Which sentence is written correctly?",["The cat sat on the mat.","the cat sat on the mat.","The cat sat on the mat","the Cat sat on the mat"],"A sentence starts with a capital letter and ends with a full stop.","Check how each sentence starts and how it ends."],
["Yesterday I ___ to school. Which word fits?",["ran","runned","runs","running"],"Run is a tricky word. Yesterday I ran.","This one does not just add -ed. What would you say?"],
["Choose the word that fits: I ___ a red ball.",["have","has","haves","having"],"We say 'I have'. 'Has' goes with he, she or it.","Say each one out loud with 'I' at the front."],
["Which mark goes at the end?\nWhere is my hat",["?",".",",","'"],"The sentence is asking something, so it needs a question mark.","Is the person telling you something or asking you something?"],
["Which word is a verb (a doing word)?",["swim","blue","chair","soft"],"Swim is something you can do.","Which one could you do right now?"],
["The hot sun shone on the beach. Which word describes the sun?",["hot","shone","beach","the"],"'Hot' tells us what the sun was like.","Which word tells you what the sun was like?"],
["Which word is spelled correctly?",["friend","frend","freind","frient"],"Friend has 'ie' in the middle: f-r-i-e-n-d.","A friend is there to the END. The word ends in 'end'."],
["What is the short way to write do not?",["don't","dont","do'nt","d'not"],"The apostrophe takes the place of the missing 'o'.","The apostrophe goes where a letter is missing."],
["Which word should always start with a capital letter?",["sydney","park","tree","bird"],"Sydney is the name of a place, so it always starts with a capital letter.","Names of people and places always get a capital."],
["Add -ing to hop. Which is correct?",["hopping","hoping","hopeing","hoppying"],"Short words like hop double the last letter: hopping.","Hop is short, with one vowel and one letter after it. Double that last letter!"],
["Which is the best describing word for a scary forest?",["dark","happy","pink","tidy"],"A dark forest sounds spooky. The other words don't make it scary.","Which word would make you feel a bit nervous?"],
["Which sentence uses 'and' to join two ideas?",["I ate my lunch and then I played.","I ate my lunch.","Then I played.","Lunch and."],"'And' joins 'I ate my lunch' with 'then I played'.","Look for two ideas in one sentence."],
["Which is the most exciting way to start a story?",["Crash! A spaceship landed in my backyard.","This is my story.","The end.","I like cats."],"Starting with a sound word and some action makes the reader want to keep going.","Which one makes you want to know what happens next?"],
["Which word tells us how a character feels?",["nervous","table","quickly","under"],"Nervous is a feeling word.","Which one could describe you before a test?"],
["Which word could replace 'said' to show someone is sad?",["sobbed","giggled","cheered","sang"],"Sobbed means crying hard, so it shows sadness.","Which word sounds like crying?"],
["A story needs a beginning, a middle and an ___",["end","title","picture","page"],"Every story has a beginning, a middle and an end.","What comes last in a story?"],
["What usually happens in the middle of a story?",["A problem happens.","Everyone says goodbye.","The title is written.","Nothing happens."],"The middle is where the problem or adventure happens. The end fixes it.","What makes a story exciting?"],
["Which word in the middle of this sentence needs a capital letter?\nOn saturday we went to the zoo.",["saturday","went","zoo","we"],"Days of the week always start with a capital letter: Saturday.","Which word is the name of a day?"],
{t:"order",q:"Put the words in order to make a sentence.",items:["The","dog","ran","to","the","park."],h:"Which word has the capital letter? Which has the full stop?",e:"The dog ran to the park."},
{t:"order",q:"Put the story in order.",items:["Sam planted a seed.","He watered it every day.","A little shoot came up.","It grew into a tall sunflower."],h:"What has to happen before anything can grow?",e:"Plant, water, shoot, sunflower."},
{t:"multi",q:"Tap every noun (naming word).",items:["teacher","jumped","apple","quickly","school","loudly"],ok:[0,2,4],h:"A noun is a person, a place or a thing.",e:"Teacher (a person), apple (a thing) and school (a place) are nouns. Jumped is a doing word, and quickly and loudly describe how something is done."},
{t:"num",q:"How many syllables (beats) are in elephant?",a:"3",h:"Clap it out slowly.",e:"El-e-phant has 3 beats."},
{t:"num",q:"How many words in this sentence start with a capital letter?\nOn Monday, Ella and Tom went to Bondi Beach.",a:"6",h:"Point at each word and check its first letter.",e:"On, Monday, Ella, Tom, Bondi and Beach: 6 words."}
]};
const HPASS=[
{title:"The Lost Kite",kind:"Fiction",text:"Ella and her grandpa took her red kite to the beach. The wind was strong, and the kite flew higher than the seagulls.\nSuddenly the string slipped through Ella's fingers. The kite floated away over the sand dunes. Ella's eyes filled with tears.\nGrandpa held her hand and they walked along the shore. Behind the dunes they found the kite tangled in a bush. 'It just wanted to explore,' Grandpa said with a wink. Ella laughed and hugged the kite all the way home.",qs:[
["Who went to the beach with Ella?",["her grandpa","her mum","her brother","her friend"],"The first sentence says Ella went with her grandpa.","Look at the very first sentence."],
["Why did the kite fly away?",["The string slipped through Ella's fingers.","A seagull grabbed it.","Grandpa let it go.","It broke in half."],"The story says the string slipped through Ella's fingers.","Find the word 'Suddenly'. What happened next?"],
["How did Ella feel when the kite flew away?",["sad","excited","angry","sleepy"],"Her eyes filled with tears, which shows she was sad.","What happens to your eyes when you are upset?"],
["What does 'tangled' mean in this story?",["caught and twisted up","broken into pieces","painted","folded neatly"],"The kite's string was caught and twisted in the bush.","Think about a kite string stuck in a bush."],
["Why do you think Grandpa winked?",["He was making a joke to cheer Ella up.","He had sand in his eye.","He was very tired.","He wanted to go home."],"Kites can't really want to explore. Grandpa was joking to make Ella smile.","Can a kite really want to explore?"]]},
{title:"Koalas",kind:"Non-fiction",text:"Koalas live in eucalyptus forests in eastern Australia. They spend most of their lives up in the trees.\nKoalas eat eucalyptus leaves and almost nothing else. The leaves give them very little energy, so koalas sleep for up to 20 hours a day!\nA baby koala is called a joey. When it is born, it is about the size of a jellybean. It lives in its mother's pouch for about six months. Koalas are not bears. They are marsupials, like kangaroos.",qs:[
["What do koalas eat?",["eucalyptus leaves","grass","insects","fish"],"Koalas eat eucalyptus leaves and almost nothing else.","Look at the second paragraph."],
["Why do koalas sleep so much?",["Their food gives them very little energy.","They are bored.","It is always night-time.","They are scared."],"The leaves give koalas very little energy, so they sleep a lot.","Find the word 'so' in the second paragraph."],
["What is a baby koala called?",["a joey","a cub","a kit","a calf"],"A baby koala is called a joey, just like a baby kangaroo.","Look at the last paragraph."],
["How big is a koala joey when it is born?",["about the size of a jellybean","as big as a cat","as big as its mother","as big as a football"],"The text says a newborn joey is about the size of a jellybean.","Find the part about when the joey is born."],
["Which sentence is TRUE?",["Koalas are marsupials.","Koalas are bears.","Koalas live in the desert.","Koalas sleep for 2 hours a day."],"The text says koalas are not bears. They are marsupials.","Check each sentence against the text."]]},
{title:"The Big Splash",kind:"Fiction",text:"Max had new white shoes. 'Please keep them clean,' said Mum as they walked to school.\nMax stepped around the first puddle. He jumped over the second puddle. But the third puddle was as big as a pond. Max took a deep breath and leapt.\nSPLASH! He landed right in the middle. Muddy water covered his shoes and socks. Max looked at Mum. Mum looked at Max. Then they both started to giggle. 'At least they're not boring white shoes anymore,' said Mum.",qs:[
["What colour were Max's shoes at the start?",["white","brown","black","red"],"The first sentence says Max had new white shoes.","Look at the first sentence."],
["How many puddles did Max get past without getting wet?",["2","1","3","0"],"He stepped around the first one and jumped over the second one. That's 2.","What did Max do at the first and second puddles?"],
["The puddle was 'as big as a pond'. What does that tell us?",["It was very big.","It had fish in it.","It was very small.","It was blue."],"Saying it was as big as a pond shows it was very large.","How big is a pond compared to a puddle?"],
["How did Mum react at the end?",["She laughed.","She shouted.","She cried.","She walked away."],"Max and Mum both started to giggle.","Look at what Max and Mum did after they looked at each other."],
["What is the best title for this story?",["The Big Splash","Max Goes Shopping","The Lost Shoes","A Rainy Night"],"The most important moment is Max splashing into the puddle.","What is the main thing that happens?"]]},
{title:"How a Butterfly Grows",kind:"Non-fiction",text:"A butterfly starts life as a tiny egg on a leaf. Out of the egg comes a hungry caterpillar. The caterpillar eats and eats, and grows bigger every day.\nWhen it is big enough, it makes a hard case around itself called a chrysalis. Inside, something amazing happens. The caterpillar changes.\nAfter a few weeks, the chrysalis opens and a butterfly crawls out. It waits for its wings to dry, then flies away to find flowers.",qs:[
["What comes out of the egg?",["a caterpillar","a butterfly","a chrysalis","a flower"],"A hungry caterpillar comes out of the egg.","Look at the second sentence."],
["What is a chrysalis?",["a hard case the caterpillar makes","a kind of leaf","a baby butterfly's food","a type of flower"],"The text says the caterpillar makes a hard case called a chrysalis.","Find the word 'chrysalis'. What comes just before it?"],
{t:"order",q:"Put the butterfly's life in order.",items:["egg","caterpillar","chrysalis","butterfly"],h:"What does it start as? Look back at the text.",e:"Egg, caterpillar, chrysalis, butterfly."},
["What does the butterfly do before it flies away?",["waits for its wings to dry","eats the leaf","lays an egg","sleeps for a year"],"It waits for its wings to dry, then flies away.","Look at the very last sentence."],
["Why does the writer say 'something amazing happens'?",["The caterpillar turns into a butterfly.","The leaf grows.","The egg breaks.","It starts to rain."],"Inside the chrysalis the caterpillar changes into a butterfly, which is amazing!","What changes inside the chrysalis?"]]},
{title:"The New Girl",kind:"Fiction",text:"On Monday a new girl named Priya joined Ben's class. She stood by the door, holding her bag very tightly. She didn't say a word.\nAt lunch, Priya sat alone under the big tree. Ben remembered his own first day at school, when he had felt the same way.\nHe walked over and held out half of his orange. 'Do you want to play tag?' he asked. Priya smiled for the first time all day. By home time, they were best friends.",qs:[
["When did Priya join the class?",["Monday","Friday","Sunday","Wednesday"],"The first words are 'On Monday'.","Look at the first two words."],
["How was Priya feeling at the start?",["nervous","cross","silly","sleepy"],"Holding her bag tightly and not speaking shows she was nervous.","Why would someone hold their bag tightly and not talk?"],
["Why did Ben understand how Priya felt?",["He had felt the same on his first day.","His mum told him.","Priya told him.","He saw it on TV."],"Ben remembered his own first day, when he felt the same way.","Find the word 'remembered'."],
["What did Ben share with Priya?",["half of his orange","his sandwich","his hat","his ball"],"He held out half of his orange.","Look at the last paragraph."],
["Which word best describes Ben?",["kind","lazy","shy","rude"],"Ben shared his food and invited Priya to play, which is kind.","What did Ben do to help Priya?"]]},
{title:"Where Does Rubbish Go?",kind:"Non-fiction",text:"Every week, families put out their bins. But where does the rubbish go?\nThings in the yellow-lid bin, like bottles, cans and paper, go to a recycling centre. There, machines sort them, and they are turned into new things. An old drink bottle might become a new bottle, or even part of a jumper!\nThings in the red-lid bin go to the tip, where they are buried in the ground. Recycling means less rubbish in the ground and fewer trees cut down for paper.",qs:[
["Which bin do bottles and cans go in?",["the yellow-lid bin","the red-lid bin","the green-lid bin","the blue box"],"Bottles, cans and paper go in the yellow-lid bin.","Look at the second paragraph."],
["What could an old drink bottle become?",["part of a jumper","a sandwich","a tree","a rock"],"The text says a drink bottle might become part of a jumper.","Find the words 'drink bottle'."],
["Where does rubbish from the red-lid bin go?",["to the tip","to the recycling centre","to the ocean","back to the shop"],"Red-lid bin rubbish goes to the tip and is buried.","Look at the last paragraph."],
["Why is recycling good?",["Less rubbish goes into the ground.","It makes bins heavier.","It uses more paper.","It makes rubbish smell nice."],"Recycling means less rubbish in the ground and fewer trees cut down.","Look at the very last sentence."],
["What is this text mostly about?",["where our rubbish goes","how to make a jumper","cutting down trees","buying new bins"],"The whole text explains where rubbish goes after we put out the bins.","Look at the title and the first paragraph."]]}
];

/* ---------- assemble ---------- */
const plain=r=>{if(!Array.isArray(r))return{...r};const o={t:"mc",q:r[0],opts:r[1],e:r[2],h:r[3]};if(r[4])o.v=r[4];if(o.opts.length===5&&new Set(o.opts.slice(1)).size===1)o.odd=1;return o};
const keyOf=o=>o.q+"|"+(o.t==="mc"?o.opts[0]:o.t==="num"?o.a:(o.items||[]).join(","))+"|"+JSON.stringify(o.v||"");
const bank={};
for(const s of ["maths","verbal","nonverbal","writing"]){const seen=new Set(),list=[];
 for(const r of HAND[s]){const o=plain(r);o.id="h:"+h32(keyOf(o)).toString(36);o.hand=1;const k=keyOf(o);if(!seen.has(k)){seen.add(k);list.push(o)}}
 for(const o of OUT[s]){const k=keyOf(o);if(!seen.has(k)){seen.add(k);list.push(o)}}
 bank[s]=list}
const passages=[...HPASS,...NEW_PASSAGES].map(P=>{const pid="p:"+h32(P.title).toString(36);return{id:pid,title:P.title,kind:P.kind,text:P.text,qs:P.qs.map((r,i)=>{const o=plain(r);o.id=pid+":"+i;return o})}});
window.BRAINY={bank,passages};
})();
