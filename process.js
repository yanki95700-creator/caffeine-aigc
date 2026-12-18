/* 每片独立选帧：主体、场景、三个分镜组。序号对应 10 × 10 成片预览，从 0 开始。 */
window.makeBoard = function (films, src, clock, onOpen) {
'use strict';
const plans = {
  '06': [[["何仙姑", 3], ["吕洞宾", 53], ["金莲", 66]], [["云海", 13], ["浯溪", 32], ["玉蟾岩", 69]], ["云端夺剑", 1, 5, 15, 19], ["追过千年", 33, 38, 41, 51], ["篝火与稻谷", 71, 73, 80, 85]],
  '01': [[["合租女孩", 2], ["合租男孩", 6], ["流星", 24]], [["公寓", 9], ["营业厅", 58], ["办公室", 61]], ["醒来换了身体", 1, 8, 11, 25], ["互相顶班", 41, 59, 66, 68], ["妈妈来电", 77, 85, 90, 93]],
  '02': [[["绿衣少年", 3], ["黑衣少年", 55], ["手机膜", 92]], [["街头", 19], ["树下", 45], ["暮色空地", 63]], ["街头较劲", 14, 17, 21, 25], ["树下开局", 34, 46, 52, 66], ["决胜时断触", 79, 80, 84, 87]],
  '03': [[["新娘", 57], ["蒙面守军", 21], ["浆水坛", 43]], [["戈壁", 9], ["送亲车队", 15], ["烽燧", 70]], ["半途伏击", 5, 11, 16, 23], ["劫匪只要浆水", 30, 44, 55, 61], ["就地取材", 71, 73, 76, 87]],
  '05': [[["阿公", 1], ["小孙子", 47], ["小木船", 15]], [["老屋", 35], ["风暴", 20], ["海滩", 84]], ["相片里的阿婆", 5, 12, 23, 29], ["孩子的心愿", 41, 45, 59, 64], ["送王船", 68, 70, 75, 88]],
  '04': [[["外婆", 42], ["男孩", 24], ["七层粄", 85]], [["老街", 4], ["厅堂", 14], ["灶间", 36]], ["暑假第一天", 10, 15, 17, 20], ["慢慢靠近", 31, 44, 54, 67], ["铁盒里的心意", 76, 81, 86, 95]],
  '11': [[["上海知青", 45], ["供销社姑娘", 33], ["口琴", 43]], [["广场", 1], ["供销社", 29], ["林间", 83]], ["初到柳树屯", 0, 8, 17, 22], ["供销社再遇", 28, 34, 37, 40], ["赴约学琴", 84, 85, 89, 93]],
  '08': [[["女儿", 35], ["父亲", 75], ["店主", 82]], [["雨中车厢", 13], ["校门", 25], ["退货柜台", 38]], ["校门口的雨", 12, 22, 27, 28], ["收回那句话", 40, 42, 47, 51], ["父亲的秘密", 64, 67, 72, 77]],
  '09': [[["男孩", 8], ["老师", 4], ["作文题", 2]], [["教室", 5], ["北京街巷", 28], ["村外田野", 63]], ["考场上的提问", 1, 10, 13, 19], ["第一次回村", 36, 47, 53, 55], ["席间的称呼", 68, 72, 76, 84]],
  '14': [[["纸新娘", 2], ["姑娘", 34], ["妇人", 41]], [["纸扎铺", 7], ["雪巷", 14], ["院门", 86]], ["点睛出逃", 0, 3, 6, 11], ["照片里的姑娘", 22, 26, 29, 32], ["花轿临门", 61, 65, 76, 79]],
  '13': [[["书生", 63], ["姑娘", 62], ["画像", 50]], [["石板巷", 9], ["书房", 34], ["码头", 58]], ["巷口借伞", 3, 11, 14, 17], ["登门还伞", 31, 35, 44, 54], ["雨中送别", 64, 68, 71, 75]],
  '12': [[["婴宁", 6], ["书生", 36], ["白梅", 65]], [["山林", 25], ["书斋", 33], ["灯市", 48]], ["山下的烟花", 7, 12, 21, 24], ["翻窗赴会", 30, 41, 46, 49], ["花枝相赠", 51, 55, 68, 71]],
  '20': [[["司机", 6], ["买家", 63], ["现金", 89]], [["雨夜街道", 1], ["车内", 3], ["码头", 17]], ["最后一趟", 4, 10, 12, 16], ["当面点钱", 30, 44, 46, 54], ["交易生变", 65, 68, 71, 82]],
  '16': [[["乡下青年", 10], ["唐太太", 38], ["珠宝", 37]], [["宅门", 7], ["餐厅", 30], ["珠宝行", 35]], ["进城投亲", 1, 5, 8, 9], ["当街认夫", 14, 17, 20, 22], ["纪念日选礼", 33, 36, 39, 42]],
  '17': [[["小虎", 38], ["女友", 47], ["录音机", 54]], [["老桥", 25], ["夜市", 37], ["录像厅", 55]], ["桥下的回声", 12, 16, 20, 22], ["迟到的约会", 33, 41, 43, 52], ["上门谈婚事", 71, 76, 81, 86]],
  '21': [[["女孩", 14], ["男友", 3], ["旧照片", 13]], [["客厅", 17], ["江边", 54], ["餐厅", 66]], ["旧照与旧歌", 9, 12, 15, 26], ["生日之约", 43, 44, 50, 58], ["又是靠窗那桌", 65, 67, 72, 79]],
  '22': [[["女孩", 37], ["新室友", 51], ["芝麻", 57]], [["客厅", 21], ["学校", 13], ["夜里的客厅", 88]], ["熟悉的名字", 5, 9, 11, 15], ["行李和猫", 26, 28, 33, 45], ["隔门聊天", 85, 90, 94, 97]],
  '19': [[["女孩", 32], ["潜伴", 27], ["鲸鲨", 77]], [["客舱", 10], ["潜店", 31], ["安达曼海", 51]], ["旅途初遇", 2, 6, 9, 11], ["相约出海", 33, 38, 52, 55], ["寻找月牙疤", 66, 72, 75, 78]],
  '27': [[["摄影师", 31], ["守窟人", 14], ["守窟人之女", 24]], [["龙门石窟", 2], ["街巷", 20], ["夜路", 57]], ["佛手失窃", 5, 8, 17, 18], ["打听线索", 23, 35, 39, 43], ["旧案重现", 64, 68, 71, 85]],
  '24': [[["年轻人", 3], ["虚拟伴侣", 37], ["胡博士", 65]], [["诊室", 4], ["未来都市", 17], ["月球基地", 58]], ["记忆诊断", 2, 8, 13, 16], ["注销前的犹豫", 30, 34, 46, 48], ["月球上的守望", 60, 78, 81, 88]],
  '23': [[["驾驶员", 70], ["机甲", 72], ["巨兽", 64]], [["城市上空", 2], ["地下通道", 17], ["工地", 62]], ["地层裂开", 3, 5, 8, 12], ["转移伤员", 27, 30, 37, 51], ["掩护尾车", 73, 75, 86, 92]],
  '25': [[["散场的情侣", 1], ["蓝光巨兽", 5], ["白虎", 14]], [["影院外", 0], ["霓虹街区", 2], ["雨夜路口", 18]], ["抬头看", 3, 4, 6, 7], ["白虎赶到", 10, 12, 15, 21], ["街头鏖战", 32, 48, 56, 72]]
};
const dialog = document.getElementById('process'), find = s => dialog.querySelector(s);
const pane = find('.process-scroll'), canvas = find('canvas'), status = find('[role=status]');
const ctx = canvas.getContext('2d', {alpha:false});
const ink = '#f1f1f1', muted = '#a6acb5', edge = '#393b40', bg = '#0e0f10';
let sheet, film, resume, zoom, portrait, origin, closing = false;
function rect(x,y,w,h,color,r=0,stroke) {
  ctx.beginPath();
  if (r && ctx.roundRect) ctx.roundRect(x,y,w,h,r);
  else ctx.rect(x,y,w,h);
  ctx.fillStyle=color; ctx.fill();
  if (stroke) { ctx.strokeStyle=stroke; ctx.lineWidth=1; ctx.stroke(); }
}
function label(str,x,y,size=16,color=ink,bold=500) {
  ctx.fillStyle=color;
  ctx.font=bold+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(str,x,y);
}
// 成片横构图转成窄节点时，对准各镜头中的主体。
const framing = {
  '06':{3:.68,53:.86,69:.72}, '03':{57:.96}, '04':{24:.04},
  '11':{33:1,45:.24}, '08':{35:1,82:.1}, '09':{8:.85},
  '13':{63:.83,62:.19}, '12':{36:.79}, '20':{6:.2,89:.88},
  '16':{38:.8}, '17':{38:.89}, '23':{72:.93}
};
function shot(index,x,y,w,h) {
  const sw=sheet.naturalWidth/10, sh=sheet.naturalHeight/10;
  if (sw<sh && w/h>sw/sh) {
    // 竖片并排展示，保留从头到脚的构图。
    rect(x,y,w,h,'#101113',5);
    x+=(w-h*sw/sh)/2; w=h*sw/sh;
  }
  const ratio=Math.max(w/sw,h/sh), cw=w/ratio, ch=h/ratio;
  ctx.save();
  if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x,y,w,h,4); ctx.clip(); }
  ctx.drawImage(sheet,index%10*sw+(sw-cw)*(framing[film.id]?.[index]??.5),Math.floor(index/10)*sh+(sh-ch)/2,cw,ch,x,y,w,h);
  ctx.restore();
}
function wire(x,y,u,v,vertical=false) {
  ctx.beginPath(); ctx.moveTo(x,y);
  if(vertical) ctx.bezierCurveTo(x,(y+v)/2,u,(y+v)/2,u,v);
  else ctx.bezierCurveTo((x+u)/2,y,(x+u)/2,v,u,v);
  ctx.lineWidth=1.35; ctx.strokeStyle='#767b84'; ctx.stroke();
  for (const [a,b] of [[x,y],[u,v]]) {
    ctx.beginPath(); ctx.arc(a,b,3.2,0,Math.PI*2);ctx.fillStyle='#bec3c9';ctx.fill();
  }
}
function group(x,y,w,h) { rect(x,y,w,h,'#1b1c1f',9,edge); }
function stamp(i) { return clock(film.dur*(i+.5)/100); }
function heading(i,name,x,y) {
  label('0'+i,x,y,14,muted,600);label(name,x+30,y,18,ink,600);
}
function desktop([people,places,...sections]) {
  rect(0,0,226,760,'#141517');rect(225,0,1,760,'#303135');
  label('镜头目录',20,40,17,ink,600);
  label('12',184,40,14,muted);
  heading(1,'人物与细节',274,40); heading(2,'场景设定',620,40); heading(3,'分镜组合',926,40);
  sections.forEach(([name,...frames],i)=>{
    const y=66+228*i;
    rect(20,y+5,18,12,'#a6acb5',2);rect(20,y+2,8,6,'#a6acb5',2);
    label(name,48,y+16,15);
    frames.forEach((n,j)=>{
      const x=20+96*(j%2), top=y+31+Math.floor(j/2)*85;
      shot(n,x,top,89,56);
      label(stamp(n),x,top+73,13,muted);
    });
    [people[i],places[i]].forEach(([title,n],k)=>{
      const x=k?620:274;
      group(x,y+7,212,184);
      shot(n,x+10,y+17,192,126);
      label(title,x+13,y+173,16);
      label(stamp(n),x+159,y+173,13,muted);
    });
    group(926,y-6,328,210);
    label('0'+(i+1),938,y+19,13,muted);
    label(name,968,y+20,16);
    const tall=sheet.naturalWidth<sheet.naturalHeight;
    frames.forEach((n,j)=>tall?shot(n,938+77*j,y+36,73,148):shot(n,938+154*(j%2),y+33+81*Math.floor(j/2),150,77));
    wire(486,y+99,553,393);
    wire(553,393,620,y+99);
    wire(832,y+99,879,393);
    wire(879,393,926,y+99);
  });
}
function mobile([people,places,...sections],tall) {
  const block=tall?235:159;
  [people,places].forEach((entries,i)=>{
    const y=12+i*(block+54);
    heading(i+1,i?'场景设定':'人物与细节',14,y+20);
    entries.forEach(([name,n],j)=>{
      const x=14+j*133;
      group(x,y+34,126,block-4);
      shot(n,x+6,y+40,114,block-50);
      label(name,x+9,y+block+16,15);
      wire(x+63,y+block+30,210,y+block+86,true);
    });
  });
  const start=12+2*(block+54);
  heading(3,'分镜组合',14,start+20);
  const dist=tall?246:290;
  sections.forEach(([name,...frames],i)=>{
    const y=start+34+i*dist;
    group(14,y,392,dist-24);
    label('0'+(i+1),26,y+28,14,muted);label(name,56,y+28,17);
    label(stamp(frames[0]),350,y+28,14,muted);
    frames.forEach((n,j)=>tall?shot(n,25+94*j,y+44,88,164):shot(n,26+187*(j%2),y+42+109*Math.floor(j/2),181,103));
    if (i<2) wire(210,y+dist-24,210,y+dist,true);
  });
}
function draw() {
  portrait=pane.clientWidth<760;
  const tall=sheet.naturalWidth<sheet.naturalHeight;
  const width=portrait?420:1280,height=portrait?(tall?1354:1338):760;
  const scale=portrait?3:2;
  canvas.width=width*scale;canvas.height=height*scale;ctx.scale(scale,scale);
  rect(0,0,width,height,bg);
  for(let x=8;x<width;x+=18) for(let y=8;y<height;y+=18) rect(x,y,1.3,1.3,'#292b2e');
  const plan=plans[film.id];
  if(portrait) mobile(plan,tall);else desktop(plan);
  canvas.setAttribute('aria-label',film.title+'制作过程示意。'+plan.slice(0,2).flat().concat(plan.slice(2)).map(p=>p[0]).join('、'));
  status.textContent='';canvas.hidden=false;find('#zoom-fit').disabled=false;fit(1);
}
function fit(value) {
  const pw=pane.clientWidth,ph=pane.clientHeight;
  const cx=(pane.scrollLeft+pw/2)/canvas.offsetWidth,cy=(pane.scrollTop+ph/2)/canvas.offsetHeight;
  zoom=Math.min(3,Math.max(1,value));
  canvas.style.width=(portrait?pw:Math.min(pw,Math.max(910,ph*1280/760)))*zoom+'px';
  find('#zoom-fit').textContent=Math.round(100*zoom)+'%';
  find('#zoom-out').disabled=zoom<=1;find('#zoom-in').disabled=zoom>=3;
  pane.scrollLeft=zoom===1?0:cx*canvas.offsetWidth-pw/2;
  pane.scrollTop=zoom===1?0:cy*canvas.offsetHeight-ph/2;
}
new ResizeObserver(()=>{
  if (!dialog.open || canvas.hidden) return;
  if (portrait!==(pane.clientWidth<760)) draw(); else fit(zoom);
}).observe(pane);
find('#zoom-in').onclick=()=>fit(zoom+.5);
find('#zoom-out').onclick=()=>fit(zoom-.5);
find('#zoom-fit').onclick=()=>fit(1);
function loadSheet() {
  canvas.hidden=true;find('#zoom-in').disabled=find('#zoom-out').disabled=find('#zoom-fit').disabled=true;status.textContent='正在加载画面…';
  const img=sheet=new Image();
  img.onload=()=>{if(sheet===img && dialog.open) draw();};
  img.onerror=()=>{
    if(sheet!==img) return;
    status.innerHTML='画面加载失败<button type="button">重试</button>';
    status.querySelector('button').onclick=loadSheet;
  };
  img.src=src(film.id);
}
function show(id,button) {
  film=films[id];origin=button;resume=onOpen();closing=false;
  find('#process-title').textContent=film.title;
  dialog.showModal();loadSheet();
}
function dismiss() {
  sheet=null;dialog.close();canvas.hidden=true;canvas.width=canvas.height=1;
  origin?.focus({preventScroll:true});resume();closing=false;
}
function close() {
  if (closing) return;
  if (history.state?.process===film.id) { closing=true;history.back(); }
  else dismiss();
}
find('#process-x').onclick=close;
dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
dialog.addEventListener('click',e=>{if(e.target===dialog)close();});
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-process]');
  if (!button || dialog.open) return;
  const id=button.dataset.process;
  show(id,button);
  try {history.pushState({...history.state,process:id},'',location.href);} catch {}
});
return { navigate(state) {
  if (state?.process && plans[state.process]) {
    if (!dialog.open) show(state.process,document.querySelector('[data-process="'+state.process+'"]'));
    return true;
  }
  if(dialog.open) dismiss();
  return false;
}};
};
