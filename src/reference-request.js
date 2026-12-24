const mimeExtensions = new Map([['image/png','png'],['image/jpeg','jpg'],['image/webp','webp']]);
function snapshotReferences(refs, prompt){
  const ids = [...new Set([...prompt.matchAll(/@图([0-9]+)/g)].map(m=>`图${m[1]}`))].sort((a,b)=>Number(a.slice(1))-Number(b.slice(1)));
  if(!Array.isArray(refs)||refs.length>6)throw Error('参考图数量无效');
  if(ids.length===0&&refs.length===1)ids.push('图1');
  if(ids.length!==refs.length)throw Error('参考图与描述中的 @引用不一致');
  return refs.map(({id,type,bytes},i)=>{
    if(id!==ids[i]||!mimeExtensions.has(type)||!(bytes instanceof Uint8Array)||!bytes.length||bytes.length>8*1024*1024)throw Error('参考图格式或大小无效');
    const b=Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    const valid=type==='image/png'?b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):type==='image/jpeg'?b.length>2&&b[0]===255&&b[1]===216&&b[2]===255:b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP';
    if(!valid)throw Error(`@${id} 不是有效的 PNG、JPEG 或 WebP 文件`);
    return{id,type,bytes:b};
  });
}
function imageRequest(job,model){
  const base={model,prompt:job.prompt,n:1,size:job.size,quality:'auto',output_format:'png'};
  if(!job.references?.length)return{route:'/images/generations',headers:{'Content-Type':'application/json'},body:JSON.stringify(base)};
  const body=new FormData();
  const mapping=job.references.map(({id},i)=>`第 ${i+1} 张输入图 = @${id}`).join('；');
  for(const [key,value] of Object.entries({...base,prompt:`参考图对应关系：${mapping}。请按以下要求处理图片，不要将引用标签绘制到结果中。\n${job.prompt}`}))body.append(key,String(value));
  job.references.forEach(({type,bytes},i)=>body.append('image[]',new Blob([bytes],{type}),`reference-${i+1}.${mimeExtensions.get(type)}`));
  return{route:'/images/edits',headers:{},body};
}
module.exports={snapshotReferences,imageRequest};
