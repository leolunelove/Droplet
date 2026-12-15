'use strict'
const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const modes = ['Original','MP4','MP3']
const specs = ['A copy in the source format','H.264 video · AAC audio','MP3 audio · 256 kbps']
function select(group, index){
  $(group).style.setProperty('--index', index*100+'%')
  all(group+' button').forEach((button,i)=>button.setAttribute('aria-pressed', String(index===i)))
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
const archive='Droplet-1.2.0-arm64.zip'
const expected='8aa585397e32082112426b851294785a17784cfc50bf5022fc143a9927b6b90f'
const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)), b=>b.toString(16).padStart(2,'0')).join('')
function idle(message=''){
  notice.textContent=message
  download.textContent='Download ZIP · 133.2 MB'
  progress.hidden=true
  current=null
}
all('.get').forEach(button=>button.onclick=()=>{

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
    const manifest=await fetch('downloads/release.json?v=1.2.0',{signal,cache:'no-store'})
    if(!manifest.ok)throw Error()
    const release=await manifest.json()
    if(release.file!==archive||release.sha256!==expected||release.version!=='1.2.0'||release.build!==8||release.size!==133242798||release.parts.length!==6)throw Error()
    const bytes=new Uint8Array(release.size)
    let count=0
    for(const [i,part] of release.parts.entries()){
      if(part.name!=='droplet-1.2.0-8-0'+i+'.bin')throw Error()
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
  if(id && /^[a-zA-Z0-9_-]{11}$/.test(id))return 'droplet://video/'+id+'?format='+format()
}
const input=$('#linkInput'),hint=$('#linkHint'),titleLine=$('#titleLine'),save=$('#save')
let stage='idle',choice=0,timer
function format(){return choice?'mp3':'mp4'}
function show(mode){
  clearTimeout(timer)
  stage=mode
  const empty=mode==='idle',link=mode==='link',busy=mode==='saving',done=mode==='done'
  $('#thumbnail').classList.toggle('sample',!empty&&!link)
  $('#paste').classList.toggle('gold',empty||done)
  $('#clear').hidden=empty||busy
  $('.bar').hidden=!busy
  input.hidden=!link
  if(!link)input.value=''
  input.removeAttribute('aria-invalid')
  hint.classList.remove('invalid')
  titleLine.hidden=link
  titleLine.textContent=empty?'Save a video or just the audio':done?'Alpine dusk.'+format():'Alpine dusk'
  hint.textContent=empty?'Paste a link, or try the sample video.':link?'Open in Droplet for Mac.':busy?'Saving sample…':done?'Demo complete · No file saved':'Sample video · 03:42'
  for(const b of all('.sources button,.selector button'))b.disabled=busy
  save.disabled=empty
  save.classList.toggle('gold',!empty&&!busy&&!done)
  save.textContent=link?'Open Droplet':done?'Try again':busy?'Cancel':'Save '+format().toUpperCase()
}
function reset(){show('idle');$('#paste').focus({preventScroll:true})}
function openLink(value=''){
  show('link')
  input.value=value
  input.focus({preventScroll:true})
  if(innerWidth<=880)$('#demo').scrollIntoView({block:'center'})
}
$('#paste').onclick=()=>openLink()
$('#choose').onclick=()=>show('sample')
$('#clear').onclick=reset
input.oninput=()=>{
  hint.textContent='Open in Droplet for Mac.'
  hint.classList.remove('invalid')
  input.removeAttribute('aria-invalid')
}
all('.selector button').forEach((b,i)=>b.onclick=()=>{
  choice=i
  select('.selector',i)
  show(stage==='done'?'sample':stage)
})
$('#linkForm').onsubmit=e=>{
  e.preventDefault()
  if(stage==='idle')return
  if(stage==='done'){reset();return}
  if(stage==='saving'){show('sample');return}
  if(stage==='sample'){
    show('saving')
    timer=setTimeout(()=>show('done'),reduced.matches?450:1750)
    return
  }
  const target=uploadURL(input.value)
  if(!target){
    hint.textContent='Paste a valid public video link.'
    hint.classList.add('invalid')
    input.setAttribute('aria-invalid','true')
    input.focus()
    return
  }
  window.open(target,'_self')
  hint.textContent='If nothing opens, install Droplet on your Mac.'
}
document.addEventListener('paste',e=>{
  if($('dialog[open]')||stage==='saving'||e.target.closest('input,textarea,[contenteditable]'))return
  const text=e.clipboardData?.getData('text/plain')
  if(text&&uploadURL(text)){e.preventDefault();openLink(text)}
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('dialog[open]')&&stage!=='idle')reset()
})
for(const type of ['dragover','drop'])$('#demo').addEventListener(type,e=>{
  e.preventDefault()
  if(type==='drop'&&stage!=='saving'){show('idle');hint.textContent='Choose files in the Mac app to convert them.'}
})
const film=$('#film'),video=$('#film video'),quick=$('#shortcut')
$('#playDemo').onclick=()=>{
  const size=matchMedia('(orientation: portrait)').matches?'1080x1920':'1920x1080'
  video.src='docs/Droplet-1.2.0-'+size+'-60fps.mp4'
  film.showModal()
  video.play().catch(()=>{})
}
film.onclose=()=>{video.pause();video.removeAttribute('src');video.load()}
$('#gear').onclick=$('#quick').onclick=()=>quick.showModal()
for(const d of [film,quick]){
  d.querySelector('button').onclick=()=>d.close()
  d.onclick=e=>{if(e.target===d)d.close()}
}
