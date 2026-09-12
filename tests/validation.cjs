const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(process.argv[2] || require('path').join(__dirname,'../index.html'),'utf8');const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
class Element{constructor(){this.children=[];this.style={};this.classList={toggle(){}};this.clientWidth=1000;this.clientHeight=800;this.attrs={};this.span={textContent:''};}appendChild(e){this.children.push(e)}querySelector(){return this.span}setAttribute(k,v){this.attrs[k]=v}getContext(){return new Proxy({measureText:t=>({width:t.length*24}),createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})})}}
const els={};const document={createElement:()=>new Element(),getElementById:id=>els[id]||(els[id]=new Element())};
const ctx={console,document,window:{devicePixelRatio:1,addEventListener(){},matchMedia:()=>({matches:true})},performance:{now:()=>0},requestAnimationFrame(){}};vm.createContext(ctx);vm.runInContext(scripts[0],ctx);
ctx.THREE.WebGLRenderer=class{constructor(){this.domElement=new Element();this.shadowMap={}}setPixelRatio(){}setSize(){}render(){}};
ctx.THREE.OrbitControls=class{constructor(){this.target=new ctx.THREE.Vector3()}update(){}};
vm.runInContext(scripts[2],ctx);
assert(els['validation-result'].innerHTML.includes('1085 mm'));
els.chairToggle.onclick();assert(els['validation-result'].innerHTML.includes('685 mm'));
els.depthToggle.onclick();assert(els['validation-result'].innerHTML.includes('585 mm'));assert(els['validation-result'].innerHTML.includes('拥挤'));
els.views.children[6].onclick();assert(els['validation-result'].innerHTML.includes('580 mm'));
els.storageToggle.onclick();assert(els['validation-result'].innerHTML.includes('130 mm'));assert(els['validation-result'].innerHTML.includes('移开整块床垫'));
els.deskToggle.onclick();assert.equal(els.deskToggle.attrs['aria-pressed'],'true');
els.views.children[2].onclick();els.sofaToggle.onclick();assert(els['validation-result'].innerHTML.includes('832 mm'));
els.measureToggle.onclick();assert.equal(els.measureToggle.attrs['aria-pressed'],'false');
for(let i=0;i<8;i++)els.views.children[i].onclick();
console.log('PASS: initialization, 8 views, both desk depths, chair clearances, storage clearance, standing desk, sofa extension, dimension toggle. DOM and renderer stubbed; no browser visual test.');
