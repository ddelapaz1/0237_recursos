const $=q=>document.querySelector(q), main=$('main'),finder=$('#finder'),zoom=$('#zoom')
const icon=name=>'<img alt="" src="icons/'+name+'.svg">'
const topics=[...pages.inici.children.slice(0,9),'5.2','10','11','12']
const titles=['Definició i normativa','Estructura de les ICT','Instal·lacions i serveis','Mitjans de transmissió','Ones electromagnètiques','Antenes','Distribució de senyals','Telefonia fixa','Interfonia i videoporter','Recepció per satèl·lit','Localització d’avaries','Reparació d’instal·lacions','Prevenció de riscos']
const icons=['clipboard-list','building-2','network','cable','audio-lines','radio-tower','radio','phone','video','satellite-dish','stethoscope','wrench','shield-check']
const title=k=>titles[topics.indexOf(k)]||pages[k].title
function topKey(k){while(pages[k].parent&&pages[k].parent!=='inici')k=pages[k].parent;return k}
const topicIndex=k=>topics.indexOf(topKey(k))
labs.sort((a,b)=>topicIndex(a.key)-topicIndex(b.key))
const link=(k,s)=>'<a class="sub" href="#'+k+'">'+s+'</a>'
function cards(list,lab=false){
 return '<div class="cards">'+list.map(item=>{
 const k=lab?item.key:item,i=topicIndex(k)
 return '<a class="card c'+(i%4)+'" href="#'+(lab?'lab/':'')+k+'"><span class="tile">'+icon(icons[i])+'</span><div><small>'+(lab?'Pràctica · ':'Tema ')+k+'</small><h3>'+(lab?item.title:title(k))+'</h3></div>'+icon(lab?'circle-play':'arrow-up-right')+'</a>'
 }).join('')+'</div>'
}
function home(){
 return '<section class="hero"><div class="wrap"><div class="eyebrow">Mòdul 0237 &nbsp; / &nbsp; EE10</div><h1>Infraestructures<br>comunes de<br><em>telecomunicacions</em></h1><div class="actions"><a class="btn" href="#apunts">Explora els apunts '+icon('arrow-down')+'</a><a class="btn outline" href="#simuladors">'+icon('circle-play')+' Simuladors</a></div></div></section><section id="apunts" class="wrap listing"><div class="heading"><h2>Apunts del mòdul</h2><span>13 temes</span></div>'+cards(topics)+'</section>'
}
function indexPage(name,content){return '<section class="wrap listing"><div class="eyebrow">ICT / 0237</div><h1>'+name+'</h1>'+content+'</section>'}
function article(k){
 const a=pages[k],root=topKey(k), path=[]
 for(let p=a.parent;p&&p!=='inici';p=pages[p].parent)path.unshift('<a href="#'+p+'">'+title(p)+'</a>')
 const siblings=topics.includes(k)?topics:pages[a.parent].children, next=siblings[siblings.indexOf(k)+1]
 const side=topics.includes(root)?topics:['presentacions-genially','videos']
 return '<div class="wrap layout"><aside><a href="#apunts">← Apunts del mòdul</a>'+side.map(t=>'<a class="'+(t===root?'selected':'')+'" href="#'+t+'">'+(topics.includes(t)?t+' · ':'')+title(t)+'</a>').join('')+'</aside><article><div class="crumb"><a href="#'+(topics.includes(root)?'apunts':'recursos')+'">'+(topics.includes(root)?'Apunts':'Recursos')+'</a>'+path.map(p=>' / '+p).join('')+'</div><h1>'+a.title+'</h1>'+(a.lab?'<a class="btn quick" href="#lab/'+k+'">'+icon('circle-play')+' Simulador</a>':'')+a.html+(next?'<hr>'+link(next,'Següent · '+title(next)):'')+'</article></div>'
}
function render(){
 let k=location.hash.slice(1)||'inici',active=k
 if(finder.open)finder.close()
 if(zoom.open)zoom.close()
 if(k==='apunts'||k==='inici')main.innerHTML=home()
 else if(k==='simuladors')main.innerHTML=indexPage('Simuladors',cards(labs,true))
 else if(k==='galeria')main.innerHTML=indexPage('Galeria','<label>Filtra per tema <select><option value="">Tots els temes</option>'+topics.filter(t=>pics.some(p=>topKey(p.key)===t)).map(t=>'<option value="'+t+'">'+t+' · '+title(t)+'</option>').join('')+'</select></label><div class="gallery"></div>')
 else if(k==='recursos')main.innerHTML=indexPage('Recursos',link('presentacions-genially','15 presentacions Genially')+link('videos','Vídeos')+'<a class="sub" href="media/7.pdf">RD 346/2011 · Text consolidat (PDF)</a><a class="sub" href="taller.html">Taller de senyals</a><a class="sub" href="https://ddelapaz1.github.io/0365-artifacts/diagrames-radiacio-antenes-ca.html">Diagrames de radiació en 3D</a><a class="sub" href="https://ddelapaz1.github.io/refraccio_fibra/">Refracció en fibra òptica</a><h3>Manuals d’usuari</h3>Promax Prodig-5')
 else if(labs.some(l=>'lab/'+l.key===k)){
 const lab=labs.find(l=>'lab/'+l.key===k);active='simuladors'
 main.innerHTML='<article class="wrap solo"><div class="crumb"><a href="#simuladors">← Simuladors</a> / <a href="#'+lab.key+'">'+pages[lab.key].title+'</a></div><div class="lab"><a href="'+lab.url+'" target="_blank" rel="noopener">Obre en una altra pestanya ↗</a><iframe title="'+lab.title+'" src="'+lab.url+'"></iframe></div></article>'
 }else if(pages[k]){active=topics.includes(topKey(k))?'apunts':'recursos';main.innerHTML=article(k)}
 else{location.hash='inici';return}
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+active))
 document.title=($('main h1')?.innerText.replaceAll('\n',' ')||'Simuladors')+' · ICT 0237'
 if(k==='galeria'){
 const filter=$('select')
 filter.onchange=()=>$('.gallery').innerHTML=pics.filter(p=>!filter.value||topKey(p.key)===filter.value).map(p=>'<figure><img tabindex="0" loading="lazy" src="'+p.src+'" alt="'+p.label.replaceAll('"','&quot;')+'"><figcaption><a href="#'+p.key+'">'+pages[p.key].title+' ↗</a></figcaption></figure>').join('')
 filter.onchange()
 }
 document.querySelectorAll('iframe').forEach(f=>f.onload=()=>{
 const body=f.contentDocument?.body
 if(body)new ResizeObserver(()=>f.style.height=Math.ceil(body.getBoundingClientRect().height+12)+'px').observe(body)
 })
 scrollTo(0,0)
 if(k==='apunts')$('#apunts').scrollIntoView()
}
function normalize(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
const entries=[...Object.entries(pages).filter(([k])=>k!=='inici').map(([key,a])=>{
 const el=document.createElement('template');el.innerHTML=a.html
 return {key,title:a.title,body:normalize(el.content.textContent)}
}),...labs.map(l=>({key:'lab/'+l.key,title:'Simulador · '+l.title,body:''}))]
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
 if(e.key==='/'&&!finder.open&&!zoom.open){e.preventDefault();$('#search').click()}
 if(e.key==='Enter'&&e.target.matches('figure img'))e.target.click()
 if(e.key==='Enter'&&e.target===input)$('#results a')?.click()
})
window.addEventListener('hashchange',render)
render()
