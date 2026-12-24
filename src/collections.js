const {randomUUID}=require('node:crypto');
const {subtree,move,exportTree}=require('./collection-tree');
module.exports=function register({ipcMain,read,write,clipboard,nativeImage,fs,dialog,getWindow}){
  const load=()=>read('collections.json',{folders:[],assignments:{}});
  const save=data=>{write('collections.json',data);return data;};
  const work=id=>{const item=read('history.json',[]).find(r=>r.id===id);if(!item)throw Error('作品不存在');return item;};
  ipcMain.handle('collections:get',()=>load());
  ipcMain.handle('collections:create',(_,name,parent=null)=>{const data=load();name=String(name??'').trim();if(!name||name.length>40)throw Error('收藏夹名称须为 1～40 字');if(parent&&!data.folders.some(f=>f.id===parent))throw Error('父收藏夹不存在');if(data.folders.some(f=>f.name===name&&(f.parent||null)===parent))throw Error('同级已有同名收藏夹');data.folders.push({id:randomUUID(),name,parent});return save(data);});
  ipcMain.handle('collections:delete',(_,id)=>{const data=load();const ids=subtree(data.folders,id);data.folders=data.folders.filter(f=>!ids.has(f.id));for(const [key,value] of Object.entries(data.assignments))if(ids.has(value))delete data.assignments[key];if(ids.has(data.lastFolder))delete data.lastFolder;return save(data);});
  ipcMain.handle('collections:move',(_,id,target,position)=>{const data=load();data.folders=move(data.folders,id,target,position);return save(data);});
  ipcMain.handle('collections:export',async(_,id)=>{const chosen=await dialog.showOpenDialog(getWindow(),{title:'选择收藏夹导出位置',properties:['openDirectory','createDirectory']});if(chosen.canceled)return null;return exportTree(fs.promises,chosen.filePaths[0],load(),read('history.json',[]),id);});
  ipcMain.handle('collections:assign',(_,id,folder)=>{const ids=Array.isArray(id)?[...new Set(id)]:[id];ids.forEach(work);const data=load();if(folder&&!data.folders.some(f=>f.id===folder))throw Error('收藏夹不存在');for(const key of ids){if(folder)data.assignments[key]=folder;else delete data.assignments[key];}if(folder)data.lastFolder=folder;return save(data);});
  ipcMain.handle('work:copy',(_,id)=>{const image=nativeImage.createFromPath(work(id).path);if(image.isEmpty())throw Error('最终输出图已移动、删除或无法读取');clipboard.writeImage(image);return true;});
  ipcMain.handle('work:reference',async(_,id)=>{const {path}=work(id);if((await fs.promises.stat(path)).size>8*1024*1024)throw Error('最终输出图超过参考图上限 8 MB');return new Uint8Array(await fs.promises.readFile(path));});
  return ids=>{const data=load();let changed=false;for(const id of ids)if(Object.hasOwn(data.assignments,id)){delete data.assignments[id];changed=true;}if(changed)save(data);return data;};
};
