(function(root){
'use strict';
const COLORS={lavender:{name:'Lavender',bg:'#eee8fa',fg:'#7762b3'},teal:{name:'Teal',bg:'#e3f2ef',fg:'#4e9589'},blue:{name:'Blue',bg:'#e6edf9',fg:'#6586bf'},amber:{name:'Amber',bg:'#fcf0df',fg:'#b98a4a'},rose:{name:'Rose',bg:'#f7e8ef',fg:'#bb7390'},slate:{name:'Slate',bg:'#eaeaf0',fg:'#7c789e'}};
const GRADES=['Again','Hard','Good','Easy'];
function uid(){return typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)}
function dateKey(d=new Date()){d=d instanceof Date?d:new Date(d);return String(d.getFullYear()).padStart(4,'0')+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function parseDate(s){return new Date(s+'T12:00:00')}
function validDate(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(parseDate(s).getTime())&&dateKey(parseDate(s))===s}
function addDays(s,n){let d=parseDate(s);d.setDate(d.getDate()+n);return dateKey(d)}
function diffDays(a,b){const u=s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10));return Math.round((u(a)-u(b))/86400000)}
function formatDate(s,opts={month:'short',day:'numeric',year:'numeric'}){return validDate(s)?parseDate(s).toLocaleDateString('en-GB',opts):'—'}
function clamp(n,min,max){return Math.min(max,Math.max(min,n))}
function norm(s){return String(s).trim().replace(/\s+/g,' ').toLowerCase()}
function text(s,max){return typeof s==='string'?s.trim().slice(0,max):''}
function shuffle(arr,rng=Math.random){let a=[...arr];for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function fresh(name='Student'){return{schema:1,demo:false,profile:{name,goal:20},decks:[],cards:[],notes:[],reviews:[],quizzes:[]}}
function newDeck(title,subject,desc,color='lavender',exam='',today=dateKey()){return{id:uid(),title,subject,description:desc,color,exam,created:today}}
function newCard(deckId,front,back,today=dateKey()){return{id:uid(),deckId,front,back,created:today,due:today,interval:0,ease:2.5,reps:0,lapses:0,reviews:0,last:''}}
function demo(today=dateKey()){
 let s=fresh(),y=addDays(today,-1),d2=addDays(today,-2),d3=addDays(today,-3);s.demo=true;
 let d1=newDeck('Clustering & ML','Machine Learning','Fundamental unsupervised learning concepts and evaluation.','lavender',addDays(today,3),today),d2k=newDeck('Networks essentials','Computer Networks','Routing, delays and protocol concepts.','teal',addDays(today,7),today),d3k=newDeck('Algorithm design','DAA','Recall core algorithms and where they apply.','blue','',today);s.decks=[d1,d2k,d3k];
 const pairs=[
 [d1,[['What is clustering?','An unsupervised learning task that groups objects based on similarity without using labelled target classes.'],['What is the objective of K-means?','Minimize the sum of squared distances between points and their assigned cluster centroids.'],['What does the parameter K represent in K-means?','The number of clusters to form.'],['Why is feature scaling often important before distance-based clustering?','Features measured on larger numeric scales can dominate distance calculations. Scaling helps features contribute more comparably.'],['What is the role of a centroid?','A representative mean position of the points assigned to a K-means cluster.'],['How does hierarchical agglomerative clustering work?','Start with each point in its own cluster, then repeatedly merge the closest clusters according to a linkage criterion.'],['What does a high silhouette score generally indicate?','A point is relatively similar to its own cluster and well separated from other clusters.']]],
 [d2k,[['What is propagation delay?','Time for a signal to travel across the physical link: distance divided by propagation speed.'],['What is transmission delay?','Time to push all packet bits onto a link: packet length in bits divided by transmission rate.'],['What is the goal of a routing algorithm?','Find suitable paths between nodes according to a routing metric and network state.'],['What does TTL help prevent?','A routed packet circulating indefinitely in a network loop.'],['How does distance-vector routing update a route?','Compare direct neighbor link cost plus the neighbor’s advertised cost to the destination, and choose the lowest total.']]],
 [d3k,[['Which graph algorithm finds shortest paths in an unweighted graph?','Breadth-first search (BFS).'],['When is Bellman–Ford preferable to Dijkstra?','When a graph may have negative edge weights; Bellman–Ford can also detect reachable negative-weight cycles.'],['What does Kruskal’s algorithm produce?','A minimum spanning tree for a connected, undirected weighted graph.'],['What is the primary idea of dynamic programming?','Solve overlapping subproblems once and reuse their results.'],['What is the purpose of a prefix-free code?','Allow unambiguous decoding because no complete codeword is a prefix of another.']]]
 ];
 for(let [deck,rows] of pairs)for(let [q,a] of rows)s.cards.push(newCard(deck.id,q,a,today));
 // A few illustrative review records, not real study data.
 const exampleHistory=[[[14,'Good'],[13,'Good'],[10,'Good'],[2,'Good']],[[10,'Easy'],[7,'Easy'],[1,'Good']],[[3,'Hard'],[2,'Good']],[[2,'Good']],[[1,'Hard']],[[1,'Good']]];
 for(let i=0;i<exampleHistory.length;i++){let c=s.cards[i];c.created=addDays(today,-exampleHistory[i][0][0]);c.due=c.created;for(let [ago,g] of exampleHistory[i]){let day=addDays(today,-ago);Object.assign(c,gradeCard(c,g,day));s.reviews.push({id:uid(),cardId:c.id,deckId:c.deckId,grade:g,date:day,time:new Date(day+'T14:00:00').getTime(),scheduled:true,front:c.front})}}
 let demoQuiz={deckId:d1.id,mode:'mcq',answers:s.cards.slice(0,4).map((c,i)=>({...c,cardId:c.id,response:i===2?s.cards[3].back:c.back,correct:i!==2}))};resultQuiz(s,demoQuiz,y,new Date(y+'T16:00:00').getTime());
 s.notes=[{id:uid(),deckId:d1.id,title:'Clustering quick revision',body:"# Clustering\nClustering groups similar data points without pre-defined labels.\n\nK-means: Assign points to the nearest centroid and update centroids iteratively.\nCentroid: The mean position of the points assigned to a cluster.\n\nQ: Why do we scale features before K-means?\nA: To reduce the effect of features with larger numeric scales on distance.",tags:'ML, revision',updated:today},{id:uid(),deckId:d2k.id,title:'Network delay formulas',body:'Transmission delay: Packet length / transmission rate.\nPropagation delay: Link distance / propagation speed.\nQueuing delay: Time spent waiting in the router queue.',tags:'formulas',updated:today}];return s
}
function isDue(c,today=dateKey()){return c.due<=today}
function strength(c){return c.interval>=7&&c.reps>=2}
function cardStatus(c,today=dateKey()){return c.reviews===0?'New':isDue(c,today)?'Due':strength(c)?'Strengthened':'Learning'}
function dueCards(s,deckId=null,today=dateKey()){return s.cards.filter(c=>(!deckId||c.deckId===deckId)&&isDue(c,today)).sort((a,b)=>a.due.localeCompare(b.due)||b.lapses-a.lapses||b.reviews-a.reviews||a.created.localeCompare(b.created))}
function gradeCard(card,grade,today=dateKey()){
 if(!GRADES.includes(grade))throw Error('Invalid review rating.');let c={...card},i=Math.max(0,c.interval),ease=c.ease,reps=c.reps;
 if(grade==='Again'){c.interval=0;c.reps=0;c.lapses++;c.ease=clamp(ease-.20,1.3,3.2)}
 else if(grade==='Hard'){c.interval=clamp(Math.max(1,Math.round(i*1.2)),1,365);c.reps=reps+1;c.ease=clamp(ease-.15,1.3,3.2)}
 else if(grade==='Good'){c.interval=clamp(reps===0?1:reps===1?3:Math.max(3,Math.round(i*ease)),1,365);c.reps=reps+1}
 else {c.interval=clamp(reps===0?3:reps===1?6:Math.max(6,Math.round(i*ease*1.3)),1,365);c.reps=reps+1;c.ease=clamp(ease+.15,1.3,3.2)}
 c.due=addDays(today,c.interval);c.last=today;c.reviews++;return c;
}
function recordReview(s,id,grade,scheduled=true,today=dateKey(),now=Date.now()){
 let i=s.cards.findIndex(c=>c.id===id);if(i<0)throw Error('Card no longer exists.');if(!GRADES.includes(grade))throw Error('Invalid review rating.');let c=s.cards[i];if(scheduled)s.cards[i]=gradeCard(c,grade,today);s.reviews.push({id:uid(),cardId:c.id,deckId:c.deckId,grade,date:today,time:now,scheduled,front:c.front});return s.cards[i];
}
function deckStats(s,id,today=dateKey()){let cards=s.cards.filter(c=>c.deckId===id);return{total:cards.length,due:cards.filter(c=>isDue(c,today)).length,fresh:cards.filter(c=>c.reviews===0).length,strong:cards.filter(strength).length,notes:s.notes.filter(n=>n.deckId===id).length}}
function reviewsOn(s,date){return s.reviews.filter(r=>r.date===date).length}
function streak(s,today=dateKey()){let dates=new Set([...s.reviews.map(r=>r.date),...s.quizzes.map(q=>q.date)]),d=dates.has(today)?today:addDays(today,-1),count=0;while(dates.has(d)&&count<20000){count++;d=addDays(d,-1)}return count}
function quizAccuracy(s){let total=s.quizzes.reduce((n,q)=>n+q.total,0),correct=s.quizzes.reduce((n,q)=>n+q.correct,0);return{total,correct,pct:total?Math.round(correct/total*100):0}}
function extractPairs(raw){
 const lines=String(raw).replace(/\r\n?/g,'\n').split('\n'),out=[],seen=new Set();
 const clean=s=>s.trim().replace(/^[-*+]\s+/,'').replace(/^\d+[.)]\s+/,'').replace(/\*\*/g,'').trim();
 function add(front,back){front=clean(front).slice(0,1000);back=String(back).trim().slice(0,4000);let key=norm(front);if(front.length<2||back.length<2||key===norm(back)||seen.has(key)||out.length>=100)return;seen.add(key);out.push({front,back})}
 let heading='',section=[],sectionPairs=0,q='',answer=[],reading=false;
 function flushQ(){if(q&&answer.length){add(q,answer.join('\n'));sectionPairs++}q='';answer=[];reading=false}
 function flushHeading(){if(heading&&sectionPairs===0){let body=section.map(x=>x.trim()).filter(Boolean).join('\n');if(body.length>=12)add('Explain '+heading,body)}heading='';section=[];sectionPairs=0}
 for(let i=0;i<lines.length;i++){let raw=lines[i],line=clean(raw);if(/^#{1,6}\s+/.test(raw.trim())){flushQ();flushHeading();heading=raw.trim().replace(/^#{1,6}\s+/,'').trim();continue}
  let qm=line.match(/^(?:Q|Question)\s*:\s*(.+)$/i),am=line.match(/^(?:A|Answer)\s*:\s*(.*)$/i);
  if(qm){flushQ();q=qm[1];continue}if(am&&q){reading=true;answer.push(am[1]);continue}if(reading){if(!line){flushQ();continue}answer.push(line);continue}if(q&&!line){flushQ();continue}
  if(!line)continue;let pair=line.match(/^(.{2,160}?)(?:\s*::\s*|:\s+|\s+[—–-]\s+|\t+)(.{2,})$/);if(pair&&!/https?:\/\//i.test(pair[1])&&!/^(?:Q|A|Question|Answer)$/i.test(pair[1])){add(pair[1],pair[2]);sectionPairs++}else if(heading)section.push(line)
 }
 flushQ();flushHeading();return out
}
function buildQuiz(s,deckId,count=10,mode='mcq',rng=Math.random){
 if(!['mcq','written'].includes(mode))throw Error('Invalid quiz type.');let cards=s.cards.filter(c=>!deckId||c.deckId===deckId);if(!cards.length)return[];let shuffled=shuffle(cards,rng),questions=[];
 for(let c of shuffled){if(questions.length>=Math.min(count,100))break;if(mode==='written'){questions.push({cardId:c.id,deckId:c.deckId,front:c.front,back:c.back,options:[]});continue}
  let pool=cards.filter(x=>x.deckId===c.deckId&&norm(x.back)!==norm(c.back)),other=cards.filter(x=>x.deckId!==c.deckId&&norm(x.back)!==norm(c.back));let unique=new Set([norm(c.back)]),wrongs=[];for(let candidate of [...shuffle(pool,rng),...shuffle(other,rng)]){let k=norm(candidate.back);if(!unique.has(k)){unique.add(k);wrongs.push(candidate.back);if(wrongs.length===3)break}}
  if(wrongs.length)questions.push({cardId:c.id,deckId:c.deckId,front:c.front,back:c.back,options:shuffle([c.back,...wrongs],rng)})
 }
 return questions
}
function resultQuiz(s,quiz,date=dateKey(),time=Date.now()){
 let answers=quiz.answers.map(a=>({cardId:a.cardId,deckId:a.deckId,front:a.front,back:a.back,response:a.response,correct:!!a.correct}));let record={id:uid(),deckId:quiz.deckId||null,mode:quiz.mode,date,time,total:answers.length,correct:answers.filter(a=>a.correct).length,answers};s.quizzes.push(record);return record;
}
const validId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(s);const num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
function validateState(input){
 if(!input||input.schema!==1||!input.profile||!text(input.profile.name,50)||!num(input.profile.goal,1,500))throw Error('This is not a supported Recall Studio backup.');
 let s=fresh(text(input.profile.name,50));s.demo=input.demo===true;s.profile.goal=Math.round(input.profile.goal);
 function array(name,fn){if(!Array.isArray(input[name])||input[name].length>30000)throw Error('Invalid '+name+' records.');let ids=new Set();return input[name].map(a=>{if(!a||!validId(a.id)||ids.has(a.id))throw Error('Invalid or duplicated '+name+' ID.');ids.add(a.id);return fn(a)})}
 s.decks=array('decks',d=>{if(!text(d.title,150)||!text(d.subject,100)||!Object.hasOwn(COLORS,d.color)||d.exam&&!validDate(d.exam)||!validDate(d.created))throw Error('Invalid collection.');return{id:d.id,title:text(d.title,150),subject:text(d.subject,100),description:text(d.description,600),color:d.color,exam:d.exam||'',created:d.created}});
 let deckIds=new Set(s.decks.map(d=>d.id));
 s.cards=array('cards',c=>{if(!deckIds.has(c.deckId)||!text(c.front,1000)||!text(c.back,4000)||!validDate(c.created)||!validDate(c.due)||!num(c.interval,0,365)||!num(c.ease,1.3,3.2)||!num(c.reps,0,1e7)||!num(c.lapses,0,1e7)||!num(c.reviews,0,1e7)||c.last&&!validDate(c.last))throw Error('Invalid flashcard.');return{id:c.id,deckId:c.deckId,front:text(c.front,1000),back:text(c.back,4000),created:c.created,due:c.due,interval:Math.round(c.interval),ease:c.ease,reps:Math.round(c.reps),lapses:Math.round(c.lapses),reviews:Math.round(c.reviews),last:c.last||''}});
 s.notes=array('notes',n=>{if(!deckIds.has(n.deckId)||!text(n.title,160)||!text(n.body,60000)||!validDate(n.updated))throw Error('Invalid note.');return{id:n.id,deckId:n.deckId,title:text(n.title,160),body:text(n.body,60000),tags:text(n.tags,250),updated:n.updated}});
 s.reviews=array('reviews',r=>{if(!validId(r.cardId)||!validId(r.deckId)||!GRADES.includes(r.grade)||!validDate(r.date)||!num(r.time,0,8640000000000000)||!text(r.front,1000))throw Error('Invalid review history.');return{id:r.id,cardId:r.cardId,deckId:r.deckId,grade:r.grade,date:r.date,time:r.time,scheduled:r.scheduled===true,front:text(r.front,1000)}});
 s.quizzes=array('quizzes',q=>{if(!['mcq','written'].includes(q.mode)||q.deckId!==null&&!validId(q.deckId)||!validDate(q.date)||!num(q.time,0,8640000000000000)||!Array.isArray(q.answers)||!q.answers.length||q.answers.length>100)throw Error('Invalid quiz history.');const answers=q.answers.map(a=>{if(!a||!validId(a.cardId)||!validId(a.deckId)||!text(a.front,1000)||!text(a.back,4000)||typeof a.correct!=='boolean'||typeof a.response!=='string')throw Error('Invalid quiz answer.');return{cardId:a.cardId,deckId:a.deckId,front:text(a.front,1000),back:text(a.back,4000),response:text(a.response,4000),correct:a.correct}});return{id:q.id,deckId:q.deckId,mode:q.mode,date:q.date,time:q.time,answers,total:answers.length,correct:answers.filter(a=>a.correct).length}});
 return s
}
root.RecallCore={COLORS,GRADES,uid,dateKey,parseDate,validDate,addDays,diffDays,formatDate,clamp,norm,text,shuffle,fresh,newDeck,newCard,demo,isDue,strength,cardStatus,dueCards,gradeCard,recordReview,deckStats,reviewsOn,streak,quizAccuracy,extractPairs,buildQuiz,resultQuiz,validateState};
})(typeof window!=='undefined'?window:globalThis);
