import * as colors from '../vendor/radix-colors@3.0.0/index.mjs';

const $ = s => document.querySelector(s);
const accentNames = 'tomato red ruby crimson pink plum purple violet iris indigo blue cyan teal jade green grass bronze gold brown orange amber yellow lime mint sky'.split(' ');
const grayNames = 'gray mauve slate sage olive sand'.split(' ');
const blackInk = ['sky', 'mint', 'lime', 'yellow', 'amber'];
const roles = [
  ['页面底色', '用在大面积底层，给前景留出明度差。', 'article'],
  ['浅层背景', '图表的衬底与页面形成轻微分层。', '#chart'],
  ['控件底色', '切换周次按钮处于默认状态。', '#week'],
  ['悬停底色', '指针进入周次按钮时，底色与页面的明度差变大。', '#week'],
  ['按下底色', '按住周次按钮，观察它与普通柱条的关系。', '#week'],
  ['分隔线', '目标栏上方的细线只用于划分内容。', 'footer'],
  ['控件边框', '切换周次按钮用边框界定点击范围。', '#week'],
  ['悬停边框', '指针移入周次按钮，边缘变得更清晰。', '#week'],
  ['实心底色', '主按钮和选中的柱条共用强调色。', '#action'],
  ['实心悬停', '主按钮悬停时切换到相邻的实色。', '#action'],
  ['次要文字', '日期、星期和辅助说明使用低强调文字色。', '#note'],
  ['主要文字', '标题和阅读时长使用高强调文字色。', '#duration'],
];
let accent = 'indigo', gray = 'slate', step = 9, day = 4, week = 0;
let alpha, bridge;
const mode = () => alpha ? 'alpha' : 'solid';
const p3 = () => $('#space').selectedIndex === 1;
const dark = () => window.AtlasEmbedTheme.theme === 'dark';
const active = (node,on) => node.setAttribute('aria-pressed',on);
const readings = [[27,42,32,51,62,18,49],[44,17,54,24,33,39,58]];
const days = '一二三四五六日';
function chart(){
  const minutes = readings[week];
  $('#week').textContent = week ? '返回本周' : '查看上周';
  $('#duration').textContent = minutes[day] + ' 分钟';
  $('#note').textContent = (week ? '上周' : '周') + days[day] + ' · ' + (minutes[day] >= $('input').value ? '已达标' : '未达标');
  $('#goal').textContent = '达标 ' + minutes.filter(m => m >= $('input').value).length + ' 天 · 每日 ' + $('input').value + ' 分钟';
  $('#value').textContent = $('input').value + ' 分钟';
  [...$('#chart').children].forEach((b,i) => {
    active(b, day === i);
    b.setAttribute('aria-label','周' + days[i] + '，' + minutes[i] + ' 分钟');
    b.firstChild.style.height = minutes[i] / 70 * 77 + '%';
  });
}

function scale(name, night = dark(), wide = p3(), transparent = alpha){
  const overlay = name === 'black' || name === 'white';
  const key = name + (night && !overlay ? 'Dark' : '') + (wide ? 'P3' : '') + (transparent || overlay ? 'A' : '');
  return Object.values(colors[key]);
}
function selected(){
  return {accent,gray,black:'black',white:'white'}[$('#scale').value];
}
function detail(){
  const name = selected();
  const [title,hint,target] = roles[step-1];
  const overlay = name === 'black' || name === 'white';
  $('#role').textContent = name + '-' + (alpha ? 'a' : '') + step + ' · ' + (overlay ? '叠加层' : title);
  $('#hint').textContent = overlay ? '黑白半透明色用于遮罩或高光，棋盘格展示透底程度。' : hint;
  $('#copy code').textContent = scale(name)[step-1];
  document.querySelectorAll('#steps button').forEach((b,i)=>active(b,step===i+1));
  $('[data-hit]')?.removeAttribute('data-hit');
  $('article').dataset.step = overlay ? '' : step;
  if (!overlay) $(target).setAttribute('data-hit','');
  $('textarea').hidden = true;
  $('[role=status]').textContent = '';
}
function paint(){
  const useGray = selected() === gray;
  const palette = scale(useGray ? gray : accent);
  const main = $('main').style;
  palette.forEach((v,i)=>main.setProperty('--a'+(i+1),v));
  scale(gray,dark(),p3(),false).forEach((v,i)=>main.setProperty('--n'+(i+1),v));
  main.setProperty('--on', blackInk.includes(accent) && !useGray ? '#111' : '#fff');
  $('#name').textContent = accent;
  $('#neutral').textContent = gray;
  $('#theme').textContent = dark() ? '切至浅色' : '切至深色';
  active($('#solid'),!alpha);
  active($('#alpha'),alpha);
  for (const button of document.querySelectorAll('.dots button')){
    active(button,[gray,accent].includes(button.title));
    button.firstChild.style.background = scale(button.title,dark(),p3(),false)[8];
  }
  const values = scale(selected());
  [...$('#steps').children].forEach((b,i)=>{
    b.style.setProperty('--chip',values[i]);
    b.title = selected() + ' ' + (i+1) + ' · ' + values[i];
  });
  detail();
}
function choose(value){
  alpha = value === 'alpha';
  const current = $('#scale').value;
  const options = {accent:'强调色阶',gray:'中性灰阶'};
  if (alpha) Object.assign(options,{black:'黑色遮罩',white:'白色高光'});
  $('#scale').replaceChildren(...Object.entries(options).map(([key,label])=>new Option(label,key)));
  if(current in options) $('#scale').value=current;
  paint();
}
function fill(node, items, build){
  items.forEach((v,i)=>{
    const b = document.createElement('button');
    b.append(document.createElement('i'));
    build(b,v,i);
    $(node).append(b);
  });
}
for (const [id,names] of [['accents',accentNames],['grays',grayNames]]){
  fill('#'+id,names,(b,name)=>{
    b.title = name;
    b.setAttribute('aria-label',name);
    b.onclick = () => {
      if(id==='accents') accent=name;
      else gray=name;
      $('#scale').value='accent';
      paint();
    };
  });
}
fill('#chart',[...days],(b,d,i)=>{
  b.append('周'+d);
  b.onclick=()=>{day=i;chart();};
});
fill('#steps',roles,(b,role,i)=>{
  b.append(i+1);
  b.onclick=()=>{step=i+1;detail();};
});
$('#week').onclick=()=>{week=1-week;chart();};
$('#action').onclick=()=>{
  const editor=$('#editor');
  editor.hidden=!editor.hidden;
  $('#action').textContent=editor.hidden?'设置目标':'确定';
  $('#action').setAttribute('aria-expanded',!editor.hidden);
};
$('input').oninput=chart;
$('#theme').onclick=()=>window.AtlasEmbedTheme.setManual(dark()?'light':'dark');
$('#space').onchange=$('#scale').onchange=paint;
$('#copy').onclick=async()=>{
  const value=$('#copy code').textContent;
  try {
    await navigator.clipboard.writeText(value);
    $('[role=status]').textContent='已复制 '+value;
  } catch {
    const box=$('textarea');
    box.hidden=false;
    box.value=value;
    box.select();
  }
};
function rules(night,wide){
  const lines=[];
  for (const name of [accent,gray,...(alpha?['black','white']:[])]){
    const variants=alpha && [accent,gray].includes(name)?[false,true]:[alpha];
    for(const a of variants){
      scale(name,night,wide,a).forEach((value,i)=>lines.push('  --'+name+'-'+(a?'a':'')+(i+1)+': '+value+';'));
    }
  }
  return (night?'[data-theme="dark"]':':root')+' {\n'+lines.join('\n')+'\n}\n';
}
$('#export').onclick=()=>{
  const both=wide=>rules(false,wide)+rules(true,wide);
  let css=both(false);
  if(p3()) css+='@supports (color: color(display-p3 1 1 1)) {\n'+both(true)+'}\n';
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([css],{type:'text/css'}));
  link.download='radix-'+accent+'-'+gray+'.css';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
for(const id of ['solid','alpha']){
  $('#'+id).onclick=()=>{choose(id);bridge.changed();};
}
const fromURL=()=>new URLSearchParams(location.search).get('demo');
chart();
choose(fromURL());
window.AtlasEmbedTheme.subscribe(paint);
bridge=window.AtlasEmbedDemo.connect({read:mode,select:target=>choose(target.query?.demo??target.id)});
addEventListener('popstate',()=>choose(fromURL()));
