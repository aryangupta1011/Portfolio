(()=>{
const el=id=>document.getElementById(id);
function slider(id,draw){
 const control=el(id);
 if(!control)return;
 const render=()=>draw(Number(control.value));
 control.addEventListener('input',render);render();
}
function options(key,draw){
 const buttons=document.querySelectorAll('[data-'+key+']');
 buttons.forEach(b=>b.onclick=()=>{
 buttons.forEach(item=>item.setAttribute('aria-pressed',String(item===b)));
 draw(Number(b.dataset[key]));
 });
 if(buttons.length)draw(0);
}
slider('step',n=>{
 const bytes=['04','A2','31','17','00','03','C7','10','00'];
 const chunk=(a,b)=>bytes.map((v,i)=>i<a||i>=b?'':'<span class="'+(v==='00'?'end':i>=5?'second':'')+'">'+v+'</span>').join('');
 const stop=[0,3,6,8,9][n];
 el('wire').innerHTML=chunk(0,stop);
 el('buffer').innerHTML=chunk(n===1?0:n===4?9:5,stop)||'<em>Empty</em>';
 el('packets').innerHTML=n===1?'<em>Waiting for the first frame</em>':chunk(0,5)+(n===4?'<i></i>'+chunk(5,9):'');
 el('story').textContent='Read '+n+' of 4. '+['','Three bytes arrived. The bridge needs the rest of the frame.','The first frame ends and the next begins in the same read. Only the complete frame goes out.','Two more bytes arrive. The second frame has no terminator yet.','The final zero completes the second packet. The buffer is empty.'][n];
});
options('plan',n=>{
 const lines=n?[['Inventory','Keep the original device and check for a later date.'],['Dispatch','Check when the order could ship.'],['Customer review','Does the new delivery date work?']]:[['Product','Find another model at the same price.'],['Inventory','Check whether the alternative is available.'],['Customer review','Would you accept the replacement?']];
 el('route').innerHTML=lines.map(([a,b])=>'<p><strong>'+a+'</strong>'+b+'</p>').join('');
});
slider('fail',n=>{
 const rate=450/(5+n);
 document.querySelector('.score').innerHTML='<strong>'+rate.toFixed(1)+'%</strong><div><i style="width:'+rate+'%"></i></div>4.5 ÷ '+(5+n)+' after '+n+' failed attempt'+(n===1?'':'s');
});
slider('knob',n=>{
 el('hex').textContent=n.toString(16).toUpperCase().padStart(3,'0');
 el('bits').innerHTML=Array.from(n.toString(2).padStart(12,'0'),b=>'<i class="'+(b==='1'?'on':'')+'"></i>').join('');
 el('reading').textContent=n+' of 4095 · '+(100*n/4095).toFixed(1)+'% of full scale';
});
options('case',n=>document.querySelectorAll('.gridcase').forEach((panel,i)=>panel.hidden=i!==n));
})();

document.querySelectorAll('.trace-view').forEach(view=>{
 const descriptions=[
 ['50 × 50 input','A close-up of the test shape before the program marks its edges.'],
 ['124 boundary pixels','Blue marks the pixels along the outside of the shape.'],
 ['36 × 29 bounding box','The orange corners correspond to pixel indices 507 and 1942.']
 ];
 const buttons=view.querySelectorAll('button');
 buttons.forEach((button,i)=>button.addEventListener('click',()=>{
  view.dataset.layer=i;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  view.querySelector('strong').textContent=descriptions[i][0];
  view.querySelector('figcaption span').textContent=descriptions[i][1];
 }));
});
