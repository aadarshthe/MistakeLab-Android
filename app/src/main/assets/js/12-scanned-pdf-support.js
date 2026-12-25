
async function readScannedSolutions(f,msg){
 const pdfjs=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
 const p=await pdfjs.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;
 let pages=[],worker=null;
 try{for(let i=1;i<=p.numPages;i++){
 const page=await p.getPage(i), c=await page.getTextContent();let text=pdfLines(c.items);
 if(text.replace(/\s/g,'').length<40 && i>1){
 if(!worker){msg.textContent='Loading OCR engine (internet required)…';await new Promise((resolve,reject)=>{if(window.Tesseract)return resolve();let sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';sc.onload=resolve;sc.onerror=()=>reject(Error('Could not load OCR engine. Check internet connection.'));document.head.appendChild(sc)});worker=await Tesseract.createWorker('eng',1,{logger:m=>{if(m.status==='recognizing text')msg.textContent=`OCR page ${i}/${p.numPages} · ${Math.round(m.progress*100)}%`;}});}
 msg.textContent=`Recognising scanned page ${i}/${p.numPages}…`;let v=page.getViewport({scale:2.5}), canvas=document.createElement('canvas');canvas.width=Math.ceil(v.width);canvas.height=Math.ceil(v.height);await page.render({canvasContext:canvas.getContext('2d'),viewport:v}).promise;let r=await worker.recognize(canvas);text=r.data.text;canvas.width=0;canvas.height=0;
 }
 pages.push(text);page.cleanup();
 }return pages.join('\n').replace(/\b[QO0]\s*(\d{1,3})\s*[.:]/g,'Q$1.').replace(/\bAn[sS]wer\s*[:;]/gi,'Answer:');}finally{if(worker)await worker.terminate();await p.destroy();}
}

