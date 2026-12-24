const ExcelJS=require('exceljs');
const {validateLibrary}=require('./template-library');
const headers=['分类','提示词名称','提示词内容'];
async function exportSheet(file,categories){
 const clean=validateLibrary(categories),book=new ExcelJS.Workbook();
 const sheet=book.addWorksheet('提示词库',{views:[{state:'frozen',ySplit:1}]});
 sheet.columns=headers.map((header,i)=>({header,key:String(i),width:[22,26,100][i]}));
 for(const c of clean){if(!c.items.length)sheet.addRow([c.name,'','']);for(const t of c.items)sheet.addRow([c.name,t.name,t.text]);}
 sheet.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}};sheet.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFAD7655'}};
 sheet.autoFilter='A1:C1';sheet.getColumn(3).alignment={wrapText:true,vertical:'top'};
 await book.xlsx.writeFile(file);
}
function cellText(cell,row){const v=cell.value;if(v==null)return '';if(typeof v==='string')return v.trim();if(typeof v==='object'&&Array.isArray(v.richText))return v.richText.map(t=>t.text).join('').trim();throw Error(`第${row}行包含非文本单元格，请使用纯文本，不要使用公式`);}
async function importSheet(file){
 const book=new ExcelJS.Workbook();await book.xlsx.readFile(file);const sheet=book.getWorksheet('提示词库')||book.worksheets[0];if(!sheet)throw Error('表格没有工作表');
 const columns=headers.map(h=>{let found=0;sheet.getRow(1).eachCell((c,i)=>{if(c.text.trim()===h)found=i;});if(!found)throw Error(`第一行缺少“${h}”列，请先导出表格作为模板`);return found;});
 if(sheet.rowCount>3101)throw Error('表格最多支持3100行');
 const groups=new Map();for(let r=2;r<=sheet.rowCount;r++){const values=columns.map(c=>cellText(sheet.getRow(r).getCell(c),r));if(values.every(v=>!v))continue;const [category,name,text]=values;if(!category)throw Error(`第${r}行缺少分类`);if(!groups.has(category))groups.set(category,{name:category,items:[]});if(!name&&!text)continue;if(!name||!text)throw Error(`第${r}行缺少提示词名称或内容`);groups.get(category).items.push({name,text});}
 if(!groups.size)throw Error('表格中没有可导入的分类或提示词');return validateLibrary([...groups.values()]);
}
module.exports={exportSheet,importSheet};
