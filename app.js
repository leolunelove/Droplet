'use strict'
const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const modes = ['Original','MP4','MP3']
const messages = ['Keep a copy in the original format.', 'Convert to MP4 video · H.264', 'Save audio only · 256 kbps MP3']
const specs = ['A copy in the source format','H.264 video · AAC audio','MP3 audio · 256 kbps']
const sample = ['Alpine dusk.mov','Alpine dusk.mp4','Alpine dusk.mp3']
let stage='idle', choice=0, previous='idle', playing=false, timer
function select(group, index){
  $(group).style.setProperty('--index', index*100+'%')
  all(group+' button').forEach((button,i)=>button.setAttribute('aria-pressed', String(index===i)))
}
function option(i){
  choice=i
  select('.selector',i)
  $('#explain').textContent=messages[i]
}
// Match the app's two actions across panels. Move sideways before crossing rows.
function actions(panel){
  return panel.dataset.panel==='idle'
    ? [$('#paste'),$('#choose')]
    : [panel.querySelector('.pair .app-button'),panel.querySelector('.pair button:first-child')]
}
function moveActions(panel,from,back){
  const duration=back?390:510
  const ease='cubic-bezier(.4,0,.2,1)'
  actions(panel).forEach((button,i)=>{
    const a=from[i].rect,b=button.getBoundingClientRect()
    const dx=a.left-b.left+(a.width-b.width)/2
    const dy=a.top-b.top+(a.height-b.height)/2
    // Keep the label and corner radius at their natural size as the button narrows.
    const frame=(x,y,width)=>({
      transform:'translate('+x+'px,'+y+'px)',width:width+'px',minWidth:0,
      marginInline:back?'auto':(b.width-width)/2+'px',flexShrink:0
    })
    const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
    button.animate(Array.from({length:25},(_,k)=>{
      const t=back?1-k/24:k/24
      const side=smooth(t/.58),drop=smooth((t-.36)/.64)
      const x=back?side:1-side, y=back?drop:1-drop
      return frame(dx*x,dy*y,b.width+(a.width-b.width)*x)
    }),{duration})
    const label=document.createElement('span')
    label.textContent=button.textContent
    button.replaceChildren(label)
    label.animate({transform:['translateY('+(back?'-':'')+'170%)','translateY(0)']},
      {duration:duration*.55,easing:ease,fill:'backwards'})
    const old=document.createElement('span')
    old.className='outgoing'
    old.setAttribute('aria-hidden','true')
    old.textContent=from[i].text
    button.append(old)
    if(old.scrollWidth>button.clientWidth+3){old.remove();return}
    old.animate({transform:['translateY(0)','translateY('+(back?'':'-')+'85%)']},
      {duration:duration*.55,easing:ease,fill:'forwards'}).finished.then(()=>old.remove(),()=>old.remove())
  })
  const picker=panel.querySelector('.selector,.video-input')
  if(picker)picker.animate({clipPath:['inset(48% 50% round 24px)','inset(0 -6px round 10px)']},
    {duration:250,delay:240,easing:ease,fill:'backwards'})
}
function show(next){
  const current=$('[data-panel="'+stage+'"]')
  const morph=!reduced.matches && ((stage==='idle' && ['link','format'].includes(next)) ||
    (next==='idle' && ['link','format'].includes(stage)))
  const from=morph && actions(current).map(b=>({rect:b.getBoundingClientRect(),text:b.firstChild.textContent}))
  for(const animation of current.getAnimations({subtree:true}))animation.cancel()
  current.querySelectorAll('.outgoing').forEach(el=>el.remove())
  if(stage==='link' && next!=='link') clearLink()
  stage=next
  const focusLost=$('#stage').contains(document.activeElement)
  const panel=$('[data-panel="'+next+'"]')
  panel.classList.toggle('morph',morph)
  all('[data-panel]').forEach(p=>p.hidden=p!==panel)
  if(morph)moveActions(panel,from,next==='idle')
  $('.help').hidden=next==='help'||next==='saving'||next==='link'
  $('#announce').textContent=panel.querySelector('h2').textContent
  if(focusLost) panel.querySelector('button')?.focus({preventScroll:true})
}
function stop(){
  clearTimeout(timer)
  playing=false
  $('#demoText').textContent='Play demo'
}
function reset(){
  stop()
  option(0)
  show('idle')
}
function save(){
  clearTimeout(timer)
  $('[data-panel="saving"] h2').textContent=choice?'Converting…':'Copying…'
  show('saving')
  timer=setTimeout(()=>{
    $('#out').textContent=sample[choice]+' · Movies'
    show('done')
    stop()
  },reduced.matches?450:2020)
}
$('#playDemo').onclick=()=>{
  if(playing){reset();return}
  reset()
  playing=true
  $('#demoText').textContent='Stop demo'
  if (window.innerWidth<=880) $('#demo').scrollIntoView({block:'center'})
  const steps=[()=>show('format'),()=>option(1),()=>option(2),save]
  function step(){const action=steps.shift();action();if(steps.length)timer=setTimeout(step,1150)}
  timer=setTimeout(step,650)
}
$('#choose').onclick=()=>{stop();option(0);show('format')}
all('.selector button').forEach((b,i)=>b.onclick=()=>{stop();option(i)})
$('#save').onclick=save
$('#cancel').onclick=()=>{stop();show('format')}
all('.reset').forEach(b=>b.onclick=reset)
$('.help').onclick=()=>{stop();previous=stage;show('help');$('#back').focus({preventScroll:true})}
$('#back').onclick=()=>{show(previous);$('.help').focus({preventScroll:true})}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog').open){if(stage==='help')$('#back').click();else reset()}})
// The product demonstration accepts no personal files. Prevent navigation on a drop.
for(const type of ['dragover','drop']) {
  $('#demo').addEventListener(type,e=>{
    e.preventDefault()
    if(type==='drop'){stop();show('help');previous='idle'}
  })
}
for(let k=0;k<51;k++){
  const line=document.createElement('i')
  line.style.height=(9+Math.pow(Math.sin(k*7.33),2)*(30+50*Math.pow(Math.sin(k*.23),2)))+'%'
  $('.wave').append(line)
}
all('.options button').forEach((button,i)=>button.onclick=()=>{
  select('.options',i)
  $('.viewer').dataset.kind=modes[i]
  $('#tech').textContent=specs[i]
})

const modal=$('dialog'),download=$('#download'),notice=$('#notice'),progress=$('progress')
let current=null
const archive='Droplet-1.1.1-arm64.zip'
const expected='aae12867ca0133a5a704750fe87fd1e9d2177f026f9892f97bac4f52ed150ab1'
const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)), b=>b.toString(16).padStart(2,'0')).join('')
function idle(message=''){
  notice.textContent=message
  download.textContent='Download ZIP · 133.2 MB'
  progress.hidden=true
  current=null
}
all('.get').forEach(button=>button.onclick=()=>{
  if(playing)reset()
  idle()
  modal.showModal()
})
$('#close').onclick=()=>modal.close()
modal.onclose=()=>{current?.abort();idle()}
modal.addEventListener('click',event=>{
  if(event.target!==modal)return
  const b=modal.getBoundingClientRect()
  if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)modal.close()
})
download.onclick=async()=>{
  if(current){current.abort();idle('Download cancelled.');return}
  const request=new AbortController()
  current=request
  const {signal}=request
  download.textContent='Cancel download'
  notice.textContent='Preparing Droplet…'
  progress.value=0
  progress.hidden=false
  try{
    const manifest=await fetch('downloads/release.json?v=1.1.1',{signal,cache:'no-store'})
    if(!manifest.ok)throw Error()
    const release=await manifest.json()
    if(release.file!==archive||release.sha256!==expected||release.version!=='1.1.1'||release.build!==6||release.size!==133231310||release.parts.length!==6)throw Error()
    const bytes=new Uint8Array(release.size)
    let count=0
    for(const [i,part] of release.parts.entries()){
      if(part.name!=='droplet-1.1.1-6-0'+i+'.bin')throw Error()
      const res=await fetch('downloads/'+part.name,{signal})
      if(!res.ok)throw Error()
      const reader=res.body.getReader()
      const offset=count
      for(;;){
        const {value,done}=await reader.read()
        if(done)break
        signal.throwIfAborted()
        bytes.set(value,count)
        count+=value.length
        progress.value=count*100/release.size
        notice.textContent='Downloading · '+Math.floor(progress.value)+'%'
      }
      if(count-offset!==part.size||await hash(bytes.subarray(offset,count))!==part.sha256)throw Error()
    }
    signal.throwIfAborted()
    notice.textContent='Checking download…'
    if(count!==release.size||await hash(bytes)!==expected)throw Error()
    signal.throwIfAborted()
    const url=URL.createObjectURL(new Blob([bytes],{type:'application/zip'}))
    const link=document.createElement('a')
    link.href=url
    link.download=archive
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(url),60000)
    idle('ZIP verified. Check your browser’s downloads.')
    download.textContent='Download again'
  }catch(err){
    if(signal.aborted)return
    request.abort()
    idle('Couldn’t verify the download. Check your connection and try again.')
    download.textContent='Try again'
  }
}

if(location.hash==='#download')$('.get').click()
const input=$('#linkInput')
const hint=$('#linkHint')
const guide=hint.textContent
function restoreHint(){
  hint.textContent=guide
  hint.classList.remove('invalid')
  input.removeAttribute('aria-invalid')
}
function clearLink(){input.value='';$('#linkFormat').value='mp4';restoreHint()}
function openLink(text=''){
  stop()
  show('link')
  restoreHint()
  input.value=text
  input.focus()
  if (innerWidth<=880) $('#demo').scrollIntoView({block:'center'})
}
function uploadURL(raw){
  const value=raw.trim()
  if(!value||value.length>4096||/[\s\\]/.test(value))return
  let url
  try {url=new URL(value.includes('://')?value:'https://'+value)}catch{return}
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.port)return
  const host=url.hostname
  const path=url.pathname.replace(/\/$/,'')
  let id
  if (['youtu.be','www.youtu.be'].includes(host)) id=path.slice(1)
  else if(['youtube.com','www.youtube.com','music.youtube.com','m.youtube.com'].includes(host)){
    if(path==='/watch' && url.searchParams.getAll('v').length===1) id=url.searchParams.get('v')
    else id=path.match(/^\/(?:shorts|live|embed)\/([^/]+)$/)?.[1]
  }else if(host==='studio.youtube.com') id=path.match(/^\/video\/([^/]+)\/edit$/)?.[1]
  if(id && /^[a-zA-Z0-9_-]{11}$/.test(id))return 'droplet://video/'+id+'?format='+$('#linkFormat').value
}
$('#paste').onclick=()=>openLink()
$('#linkBack').onclick=()=>{reset();$('#paste').focus({preventScroll:true})}
input.oninput=restoreHint
document.addEventListener('paste',e=>{
  if(modal.open||stage!=='idle'||e.target.closest('input,textarea,[contenteditable]'))return
  const text=e.clipboardData?.getData('text/plain')
  if(text && uploadURL(text)){e.preventDefault();openLink(text)}
})
$('#linkForm').onsubmit=e=>{
  e.preventDefault()
  const target=uploadURL(input.value)
  if(!target){
    hint.textContent='Paste the full share link for one public video.'
    hint.classList.add('invalid')
    input.setAttribute('aria-invalid','true')
    input.focus()
    return
  }
  window.open(target,'_self')
  hint.textContent='If nothing opens, install Droplet 1.1 or later on your Mac.'
}
