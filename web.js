const $=q=>document.querySelector(q), main=$('main'),finder=$('#finder'),zoom=$('#zoom')
const icon=name=>'<img alt="" src="icons/'+name+'.svg">'
const topics=[...pages.inici.children.slice(0,9),'5.2','10','11','12']
const titles=['Definició i normativa','Estructura de les ICT','Instal·lacions i serveis','Mitjans de transmissió','Ones electromagnètiques','Antenes','Distribució de senyals','Telefonia fixa','Interfonia i videoporter','Recepció per satèl·lit','Localització d’avaries','Reparació d’instal·lacions','Prevenció de riscos']
// Un color de fons per bloc: edifici, medi, ràdio i televisió, veu i porter, manteniment
const grounds=['tomaquet','tomaquet','tomaquet','turquesa','turquesa','ocre','ocre','rosa','rosa','ocre','sorra','sorra','sorra']
const title=k=>titles[topics.indexOf(k)]||pages[k].title
function topKey(k){while(pages[k].parent&&pages[k].parent!=='inici')k=pages[k].parent;return k}
const rootOf=k=>pages[k]?topKey(k):''
const topicIndex=k=>topics.indexOf(rootOf(k))
labs.sort((a,b)=>topicIndex(a.key)-topicIndex(b.key))
const link=(k,s)=>'<a class="sub" href="#'+k+'">'+s+'</a>'
const groundOf=k=>'var(--'+(grounds[topicIndex(k)]||'tomaquet')+')'
const paint=k=>document.body.style.setProperty('--ground',groundOf(k))
const stage='<div class="escena"><button class="moviment" type="button"></button></div>'
function cards(list){
 return '<div class="practiques">'+list.map(l=>'<a class="practica" style="--to:'+groundOf(l.key)+'" href="#lab/'+l.key+'"><img alt="" src="simuladors/mini/'+l.url.split('/').pop().replace('.html','.svg')+'"><h2>'+l.title+'</h2><p>'+pages[l.key].title+'</p></a>').join('')+'</div>'
}
function home(){
 return '<div class="portada">'+'<section class="intro"><h1><span>Infraestructures</span> <span>comunes de</span> <span>telecomunicacions</span></h1><p>Tot el mòdul 0237 dins d’un edifici. Toca una part per obrir-ne els apunts, o arrossega per girar-lo.</p><div class="actions"><a class="btn" href="#apunts">Apunts '+icon('arrow-down')+'</a><a class="btn outline" href="#simuladors">'+icon('circle-play')+' Simuladors</a></div></section>'+stage+'<section class="temes" id="apunts"><h2>13 temes</h2><ol>'+topics.map(k=>'<li><a class="fila" data-topic="'+k+'" href="#'+k+'"><span>'+k+'</span>'+title(k)+'</a></li>').join('')+'</ol></section></div>'
}
function indexPage(name,content,cls=''){return '<section class="pagina '+cls+'"><h1>'+name+'</h1>'+content+'</section>'}
// Subapartats del menú: les fitxes filles del tema obert, desplegades fins a la fitxa actual.
// Si el tema no té fitxes, les seccions de la mateixa pàgina.
function sections(root){
 const all=[...root.querySelectorAll('summary,h2,h3')].filter(e=>e.matches('summary')?!e.parentElement.parentElement?.closest('details'):!e.closest('details'))
 const pick=(tag,ok=()=>true)=>all.filter(e=>e.matches(tag)&&ok(e.textContent.trim())&&!/^Simulació/.test(e.textContent.trim()))
 return [pick('summary',t=>/^\d/.test(t)),pick('h2'),pick('h3')].find(l=>l.length>1)||[]
}
const entry=(text,attrs)=>{const [,n,t]=text.trim().match(/^(\d+(?:\.\d+)*)\.?\s+(.*)$/s)||[,'',text];return '<li><a '+attrs+'>'+(n?'<span>'+n+'</span>':'')+'<b>'+t+'</b></a>'}
function subnav(node,k){
 const kids=pages[node].children
 if(kids.length){
  const open=[];for(let p=k;p;p=pages[p].parent)open.push(p)
  return '<ul>'+kids.map(c=>entry(pages[c].title,'href="#'+c+'"'+(c===k?' aria-current="page"':''))+(open.includes(c)&&pages[c].children.length?subnav(c,k):'')+'</li>').join('')+'</ul>'
 }
 const t=document.createElement('template');t.innerHTML=pages[node].html
 const list=sections(t.content)
 return list.length?'<ul>'+list.map((e,i)=>entry(e.textContent,'href="#'+node+'" data-section="'+i+'"')+'</li>').join('')+'</ul>':''
}
function article(k){
 const a=pages[k],root=topKey(k), path=[]
 for(let p=a.parent;p&&p!=='inici';p=pages[p].parent)path.unshift('<a href="#'+p+'">'+title(p)+'</a>')
 const siblings=topics.includes(k)?topics:pages[a.parent].children, next=siblings[siblings.indexOf(k)+1]
 const known=topics.includes(root),side=known?topics:['presentacions-genially','videos']
 return '<div class="cap'+(known?'':' plana')+'"><div class="text"><div class="crumb"><a href="#'+(known?'apunts':'recursos')+'">'+(known?'Apunts':'Recursos')+'</a>'+path.join('')+'</div><h1'+(a.title.length>44?' class="llarg"':'')+'>'+a.title+'</h1>'+(a.lab?'<a class="btn" href="#lab/'+k+'">'+icon('circle-play')+' Simulador</a>':'')+'</div>'+(known?stage:'')+'</div><div class="layout"><aside>'+side.map(t=>'<a class="'+(t===root?'selected':'')+'" href="#'+t+'"'+(t===k?' aria-current="page"':'')+'><span>'+(topics.includes(t)?t:'')+'</span>'+title(t)+'</a>'+(known&&t===root?subnav(t,k):'')).join('')+'</aside><article>'+a.html+(next?'<hr>'+link(next,'Següent: '+title(next)):'')+'</article></div>'
}
// Tema actiu de la portada: el que passa pel centre de la pantalla, o el que s'assenyala
function choose(k){
 for(const f of document.querySelectorAll('.fila'))f.classList.toggle('activa',f.dataset.topic===k)
 paint(k||'1.1');Escena.focus(k||'inici')
}
let queued=false
function follow(){
 queued=false
 const rows=[...document.querySelectorAll('.fila')];if(!rows.length)return
 const mid=innerWidth>800?innerHeight*.5:innerHeight*.7,box=$('.temes').getBoundingClientRect()
 if(box.top>mid)return choose(null)
 choose(rows.reduce((a,b)=>{const d=r=>{const q=r.getBoundingClientRect();return Math.abs((q.top+q.bottom)/2-mid)};return d(b)<d(a)?b:a}).dataset.topic)
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(follow)}},{passive:true})
function stageUp(k){
 const el=$('.escena');if(!el)return
 Escena.focus(k);Escena.mount(el)
 const b=$('.moviment'),name=()=>b.textContent=Escena.motion?'Atura el moviment':'Activa el moviment'
 name();b.onclick=()=>{Escena.setMotion(!Escena.motion);name()}
}
main.addEventListener('click',e=>{
 const a=e.target.closest('[data-section]');if(!a)return
 e.preventDefault()
 const target=sections($('article'))[a.dataset.section]
 if(target.matches('summary'))target.parentElement.open=true
 target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
})
Escena.onpick=k=>location.hash=k
Escena.onhover=k=>{if($('.portada')&&scrollY>innerHeight*.5)choose(k)}
main.addEventListener('pointerover',e=>{const f=e.target.closest('.fila');if(f&&e.pointerType==='mouse')choose(f.dataset.topic)})
main.addEventListener('focusin',e=>{const f=e.target.closest('.fila');if(f)choose(f.dataset.topic)})
function render(){
 let k=location.hash.slice(1)||'inici',active=k
 if(finder.open)finder.close()
 if(zoom.open)zoom.close()
 paint(k.replace('lab/',''))
 if(k==='apunts'||k==='inici')main.innerHTML=home()
 else if(k==='simuladors')main.innerHTML=indexPage('Simuladors',cards(labs))
 else if(k==='galeria')main.innerHTML=indexPage('Galeria','<label class="filtre">Filtra per tema <select><option value="">Tots els temes</option>'+topics.filter(t=>pics.some(p=>topKey(p.key)===t)).map(t=>'<option value="'+t+'">'+t+' '+title(t)+'</option>').join('')+'</select></label><div class="gallery"></div>','blanca')
 else if(k==='recursos')main.innerHTML=indexPage('Recursos','<div class="recursos">'+link('presentacions-genially','15 presentacions Genially')+link('videos','Vídeos')+'<a class="sub" href="media/7.pdf">RD 346/2011, text consolidat (PDF)</a><a class="sub" href="taller.html">Taller de senyals</a><a class="sub" href="https://ddelapaz1.github.io/0365-artifacts/diagrames-radiacio-antenes-ca.html">Diagrames de radiació en 3D</a><a class="sub" href="https://ddelapaz1.github.io/refraccio_fibra/">Refracció en fibra òptica</a><h2>Manuals d’usuari</h2><p>Promax Prodig-5</p></div>')
 else if(labs.some(l=>'lab/'+l.key===k)){
 const lab=labs.find(l=>'lab/'+l.key===k);active='simuladors'
 main.innerHTML='<div class="cap plana"><div class="text"><div class="crumb"><a href="#simuladors">Simuladors</a><a href="#'+lab.key+'">'+pages[lab.key].title+'</a></div><h1>'+lab.title+'</h1></div></div><div class="layout sola"><article><div class="lab"><a class="obre" href="'+lab.url+'" target="_blank" rel="noopener">Obre en una altra pestanya</a><iframe title="'+lab.title+'" src="'+lab.url+'"></iframe></div></article></div>'
 }else if(pages[k]){active=topics.includes(topKey(k))?'apunts':'recursos';main.innerHTML=article(k)}
 else{location.hash='inici';return}
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+active))
 document.title=($('main h1')?.textContent||'Simuladors')+' | ICT 0237'
 if(k==='galeria'){
 const filter=$('select')
 filter.onchange=()=>$('.gallery').innerHTML=pics.filter(p=>!filter.value||topKey(p.key)===filter.value).map(p=>'<figure><img tabindex="0" loading="lazy" src="'+p.src+'" alt="'+p.label.replaceAll('"','&quot;')+'"><figcaption><a href="#'+p.key+'">'+pages[p.key].title+'</a></figcaption></figure>').join('')
 filter.onchange()
 }
 document.querySelectorAll('iframe').forEach(f=>f.onload=()=>{
 const body=f.contentDocument?.body
 if(body)new ResizeObserver(()=>f.style.height=Math.ceil(body.getBoundingClientRect().height+12)+'px').observe(body)
 })
 stageUp(topics.includes(rootOf(k))?rootOf(k):'inici')
 scrollTo(0,0)
 const here=$('aside ul [aria-current]'),side=$('aside')
 if(here)side.scrollTop=Math.max(0,here.offsetTop-side.clientHeight/2)
 if(k==='apunts')$('#apunts').scrollIntoView()
 if($('.portada'))follow()
}
function normalize(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
const entries=[...Object.entries(pages).filter(([k])=>k!=='inici').map(([key,a])=>{
 const el=document.createElement('template');el.innerHTML=a.html
 return {key,title:a.title,body:normalize(el.content.textContent)}
}),...labs.map(l=>({key:'lab/'+l.key,title:'Simulador: '+l.title,body:''}))]
const input=$('input')
input.oninput=()=>{
 const query=normalize(input.value.trim())
 const hits=entries.filter(a=>normalize(a.title).includes(query)||a.body.includes(query)).sort((a,b)=>Number(normalize(b.title).includes(query))-Number(normalize(a.title).includes(query)))
 $('#results').innerHTML=hits.map(a=>link(a.key,a.title)).join('')||'<p>No hi ha resultats.</p>'
}
$('#search').onclick=()=>{input.value='';input.oninput();finder.showModal();input.focus()}
for(const d of [finder,zoom]){d.querySelector('button').onclick=()=>d.close();d.onclick=e=>{if(e.target===d||e.target.closest('a'))d.close()}}
main.onclick=e=>{
 if(!e.target.matches('figure img'))return
 const img=$('#zoom img');img.src=e.target.src;img.alt=e.target.alt;$('#zoom p').textContent=img.alt;zoom.showModal()
}
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!e.target.matches('input,select')&&!finder.open&&!zoom.open){e.preventDefault();$('#search').click()}
 if(e.key==='Enter'&&e.target.matches('figure img'))e.target.click()
 if(e.key==='Enter'&&e.target===input)$('#results a')?.click()
})
window.addEventListener('hashchange',render)
render()
