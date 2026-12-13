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
function show(next){
  stage=next
  const focusLost=$('#stage').contains(document.activeElement)
  const panel=$('[data-panel="'+next+'"]')
  all('[data-panel]').forEach(p=>p.hidden=p!==panel)
  $('.help').hidden=next==='help'||next==='saving'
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
const archive='Droplet-1.0.2-arm64.zip'
const expected='a6a82c3c4f032147a5341d496a753702dfe0951bd8eeb376ffb7be6cd7aa8aab'
const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)), b=>b.toString(16).padStart(2,'0')).join('')
function idle(message=''){
  notice.textContent=message
  download.textContent='Download ZIP · 28.8 MB'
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
    const manifest=await fetch('downloads/release.json',{signal,cache:'no-store'})
    if(!manifest.ok)throw Error()
    const release=await manifest.json()
    if(release.sha256!==expected||release.version!=='1.0.2'||release.build!==3||release.size!==28783508||release.parts.length!==2)throw Error()
    const bytes=new Uint8Array(release.size)
    let count=0
    for(const [i,part] of release.parts.entries()){
      if(part.name!=='droplet-1.0.2-3-0'+i+'.bin')throw Error()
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
