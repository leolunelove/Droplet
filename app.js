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
  if(stage==='link' && next!=='link') clearLink()
  stage=next
  const focusLost=$('#stage').contains(document.activeElement)
  const panel=$('[data-panel="'+next+'"]')
  all('[data-panel]').forEach(p=>p.hidden=p!==panel)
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

const modal=$('dialog')
all('.get').forEach(button=>button.onclick=()=>{
  if(playing)reset()
  modal.showModal()
})
$('#close').onclick=()=>modal.close()
modal.addEventListener('click',event=>{
  if(event.target!==modal)return
  const b=modal.getBoundingClientRect()
  if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)modal.close()
})

const input=$('#linkInput')
const hint=$('#linkHint')
const guide=hint.textContent
function restoreHint(){
  hint.textContent=guide
  hint.classList.remove('invalid')
  input.removeAttribute('aria-invalid')
}
function clearLink(){input.value='';restoreHint()}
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
  if(id && /^[a-zA-Z0-9_-]{11}$/.test(id))return 'https://studio.youtube.com/video/'+id+'/edit'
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
    hint.textContent='Paste the full share link for one video you uploaded.'
    hint.classList.add('invalid')
    input.setAttribute('aria-invalid','true')
    input.focus()
    return
  }
  window.open(target,'_blank','noopener,noreferrer')
  reset()
  $('#paste').focus({preventScroll:true})
}
