const {JSDOM, VirtualConsole} = require('jsdom');
const html = require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const vc = new VirtualConsole(); vc.on('jsdomError', e => console.log('ERR', e.message, e.detail&&e.detail.stack&&e.detail.stack.split('\n')[1]));
const dom = new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,url:'https://x.test/',beforeParse(w){
 w.IntersectionObserver=class{constructor(f){this.f=f}observe(){}disconnect(){}};
 w.matchMedia=q=>({matches:false,addEventListener(){}});
 w.SVGElement.prototype.getBBox=()=>({x:100,y:0,width:10,height:10});
 w.Element.prototype.scrollIntoView=function(){};
 w.scrollTo=()=>{};
}});
const w=dom.window,d=w.document;
setTimeout(()=>{
 console.log('grid',d.querySelectorAll('#grid li').length,'stars',d.querySelectorAll('#stars path').length,'rungs',d.getElementById('rungs').getAttribute('d').length,'intro',!!d.querySelector('.intro'));
 console.log('sea pts',d.getElementById('sea').getAttribute('points').split(' ').length, 'boat', d.getElementById('boat').getAttribute('transform'));
 const ids=[...d.querySelectorAll('[id]')].map(e=>e.id); const dup=ids.filter((x,i)=>ids.indexOf(x)!==i); console.log('dup ids',dup.length,dup.slice(0,5));
 w.location.hash='#galaxy';
 setTimeout(()=>{
  console.log('proj', d.querySelector('h1')?.textContent, 'eng', d.querySelectorAll('.eng li').length, 'dr', d.querySelectorAll('[data-dr]').length, 'facts', d.querySelectorAll('.facts div').length, d.title);
  w.location.hash='#work';
  setTimeout(()=>{ console.log('home again', d.querySelectorAll('#grid li').length, d.querySelectorAll('#grid2 li').length, d.querySelectorAll('.tl li').length,'intro',!!d.querySelector('.intro'), d.body.className);
   w.location.hash='#qvit-exo'; setTimeout(()=>{console.log(d.querySelector('h1').textContent, d.querySelectorAll('.plinks a').length); process.exit(0)},100);
  },200);
 },200);
},2000);
