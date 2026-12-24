(() => {
  const prompt = document.getElementById('prompt');
  const panel = document.getElementById('referencePanel');
  const list = document.getElementById('referenceList');
  const menu = document.getElementById('referenceMenu');
  const types = {png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', webp:'image/webp'};
  const refs = new Map();
  let choices = [], active = 0, anchor = null, dragging = null;
  function renumber(order){
    refs.clear();order.forEach(([,item],i)=>refs.set(`图${i+1}`,item));
    render();toast('参考图已重新编号，描述未改动，请检查 @图 引用。');
  }
  const limit = 8 * 1024 * 1024;
  function closeMenu(){menu.hidden=true;anchor=null;choices=[];}
  function add(files){
    let skipped=0, last=null;
    for(const file of files){
      const extension=file.name.split('.').at(-1).toLowerCase();
      const type=Object.hasOwn(types,extension)?types[extension]:Object.values(types).find(t=>t===file.type);
      if(!type || !file.size || file.size>limit || refs.size>=6){skipped++;continue;}
      last=`图${refs.size+1}`;refs.set(last,{file,type,url:URL.createObjectURL(file)});
    }
    render();
    if(skipped)toast(`跳过 ${skipped} 项：支持 PNG/JPEG/WebP，单张不超过 8 MB，最多 6 张。`);
    return last;
  }
  function insert(id, range){
    const start=range?.start ?? prompt.selectionStart, end=range?.end ?? prompt.selectionEnd;
    const value=`@${id}${range?.replace?'':' '}`;
    if(prompt.value.length-(end-start)+value.length>prompt.maxLength){toast('描述已达字数上限');return;}
    prompt.setRangeText(value,start,end,'end');prompt.dispatchEvent(new Event('input'));
    prompt.focus();closeMenu();
  }
  function render(){
    closeMenu();syncMirror();list.replaceChildren();
    for(const [id,{file,url}] of refs){
      const card=document.createElement('div');card.className='reference-card';card.draggable=true;card.title='拖动调整参考图顺序';
      card.ondragstart=e=>{dragging=id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',id);};
      card.ondragend=()=>{dragging=null;};
      card.ondragover=e=>{if(dragging&&!e.dataTransfer.types.includes('Files'))e.preventDefault();};
      card.ondrop=e=>{if(!dragging||e.dataTransfer.types.includes('Files'))return;e.preventDefault();const order=[...refs];const from=order.findIndex(([key])=>key===dragging),to=order.findIndex(([key])=>key===id);dragging=null;if(from<0||from===to)return;order.splice(to,0,order.splice(from,1)[0]);renumber(order);};
      const cite=document.createElement('button');cite.type='button';cite.title=`引用 @${id}：${file.name}`;
      const img=new Image();img.src=url;img.alt='';img.draggable=false;img.decoding='async';
      cite.append(img,document.createTextNode(`@${id}`));cite.onclick=()=>insert(id,anchor);
      const remove=document.createElement('button');remove.type='button';remove.className='reference-remove';remove.textContent='×';remove.setAttribute('aria-label',`移除${id}`);
      remove.onclick=()=>{URL.revokeObjectURL(url);renumber([...refs].filter(([key])=>key!==id));};card.append(cite,remove);list.append(card);
    }
  }
  function refreshMenu(){
    const end=prompt.selectionStart, match=prompt.value.slice(0,end).match(/@(图?\d*)$/);
    if(prompt.selectionEnd!==end||!match||!refs.size){closeMenu();return;}
    choices=[...refs.keys()].filter(id=>id.includes(match[1]));
    if(!choices.length){closeMenu();return;}
    showChoices({start:end-match[0].length,end},choices);
  }
  function showChoices(range,ids){
    choices=ids;anchor=range;active=0;menu.replaceChildren();
    choices.forEach((id,i)=>{const b=document.createElement('button');b.type='button';b.textContent=`@${id} · ${refs.get(id).file.name}`;b.classList.toggle('selected',i===0);b.onmousedown=e=>e.preventDefault();b.onclick=()=>insert(id,anchor);menu.append(b);});menu.hidden=false;
  }
  const mirror=document.getElementById('promptMirror');
  function syncMirror(){
    const nodes=[];let end=0;
    for(const m of prompt.value.matchAll(/@图\d+/g)){
      nodes.push(document.createTextNode(prompt.value.slice(end,m.index)));
      const mark=document.createElement('mark');mark.textContent=m[0];mark.dataset.start=m.index;
      mark.className=refs.has(m[0].slice(1))?'':'missing';nodes.push(mark);end=m.index+m[0].length;
    }
    nodes.push(document.createTextNode(prompt.value.slice(end)+'\n'));mirror.replaceChildren(...nodes);scrollMirror();
  }
  function scrollMirror(){mirror.style.width=`${prompt.clientWidth}px`;mirror.scrollTop=prompt.scrollTop;mirror.scrollLeft=prompt.scrollLeft;}
  new ResizeObserver(scrollMirror).observe(prompt);
  prompt.addEventListener('scroll',scrollMirror);
  prompt.addEventListener('input',()=>{syncMirror();refreshMenu();});
  prompt.addEventListener('click',e=>{
    if(refs.size&&prompt.selectionStart===prompt.selectionEnd){
      const hit=[...mirror.querySelectorAll('mark')].find(m=>[...m.getClientRects()].some(r=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom));
      if(hit){const start=Number(hit.dataset.start);showChoices({start,end:start+hit.textContent.length,replace:true},[...refs.keys()]);return;}
    }
    refreshMenu();
  });
  syncMirror();
  prompt.addEventListener('keydown',e=>{
    if(menu.hidden||e.isComposing)return;
    if(e.key==='Escape'){closeMenu();return;}
    if(!e.ctrlKey&&!e.metaKey&&['ArrowDown','ArrowUp','Enter','Tab'].includes(e.key)){
      e.preventDefault();
      if(e.key==='Enter'||e.key==='Tab'){insert(choices[active],anchor);return;}
      active=(active+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length;
      [...menu.children].forEach((b,i)=>b.classList.toggle('selected',i===active));menu.children[active].scrollIntoView({block:'nearest'});
    }
  });
  document.addEventListener('pointerdown',e=>{if(e.target!==prompt&&!menu.contains(e.target)&&!list.contains(e.target))closeMenu();});
  for(const id of ['referenceFiles','referenceFolder']){
    const input=document.getElementById(id);
    input.addEventListener('change',()=>{const files=[...input.files];add(id==='referenceFolder'?files.filter(f=>f.webkitRelativePath.split('/').length===2):files);input.value='';});
  }
  document.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault();});
  document.addEventListener('drop',e=>{if(!e.dataTransfer.types.includes('Files'))return;e.preventDefault();if(panel.contains(e.target)||e.target===prompt)add(e.dataTransfer.files);});
  for(const target of [prompt,panel])target.addEventListener('paste',e=>{const files=[...e.clipboardData.items].filter(i=>i.kind==='file'&&i.type.startsWith('image/')).map(i=>i.getAsFile()).filter(Boolean);if(files.length){e.preventDefault();add(files);}});
  window.referenceImages={
    refresh(){closeMenu();syncMirror();},
    available(){return 6-refs.size;},
    addWork(bytes){return add([new File([bytes],'最终输出图.png',{type:'image/png'})]);},
    cite(id){insert(id,anchor);},
    capture(text){const ids=[...new Set([...text.matchAll(/@图([0-9]+)/g)].map(m=>`图${m[1]}`))];if(!ids.length){if(refs.size===1)ids.push('图1');else if(refs.size>1)throw Error('已添加多张参考图，请在描述中用 @图1、@图2 等指定要参考的图片');}return ids.sort((a,b)=>Number(a.slice(1))-Number(b.slice(1))).map(id=>{const r=refs.get(id);if(!r)throw Error(`@${id} 不存在，请重新引用或删除该引用`);return{id,file:r.file,type:r.type};});},
    async encode(snapshot){return Promise.all(snapshot.map(async ({id,file,type})=>({id,type,bytes:new Uint8Array(await file.arrayBuffer())})));}
  };
})();
