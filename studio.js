(() => {
  const tabs = [...document.querySelectorAll('.discipline-menu button')];
  const panel = document.querySelector('#instrument');
  const stage = panel.querySelector('.stage');
  const title = panel.querySelector('.instrument-caption strong');
  const description = panel.querySelector('.instrument-caption p');
  const code = stage.querySelector('code');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = [
    {name:'web', file:'portfolio.tsx', title:'Do código à página', description:'A interface ganha forma enquanto os componentes, os estilos e o movimento são escritos.', script:[
      'export function Portfolio() {','  return <main>','    <Marca>KAIQUE DEV</Marca>','    <Titulo>Portfólio</Titulo>','    <Retrato src={kaique} />','  </main>','}'].join('\n')},
    {name:'app', file:'App.kt', title:'Do código ao aplicativo', description:'Acompanhe a criação da interface, o download ilustrado do APK e a abertura do painel no celular.', script:[
      '@Composable','fun Investment() {','  Column {','    Saldo(conta.total)','    Grafico(movimentos)','  }','}'].join('\n')},
    {name:'image', title:'Do pixel ao detalhe', description:'A linha percorre o mesmo retrato e revela a diferença entre a versão pixelada e a imagem em alta definição.'}
  ];
  let current = 0, elapsed = 0, previous = 0, timer = 0, visible = false;
  function paint(){
    const scene=scenes[current];
    const duration=current===1?10500:8500;
    const t=reduce.matches?.86:(elapsed%duration)/duration;
    const typed=Math.min(1,t/(current===1?.43:.68));
    if(scene.script){
      const next=scene.script.slice(0,Math.floor(typed*scene.script.length));
      if(code.textContent!==next)code.textContent=next;
    }
    const clamp=n=>Math.min(1,Math.max(0,n));
    stage.style.setProperty('--brand',clamp((typed-.22)*8));
    stage.style.setProperty('--heading',clamp((typed-.5)*8));
    stage.style.setProperty('--photo',clamp((typed-.74)*8));
    stage.style.setProperty('--download',clamp((t-.45)/.22));
    stage.dataset.step=t<.43?'code':t<.70?'download':'open';
    const sweep=clamp((t-.12)/.63);
    stage.style.setProperty('--edge',(100*(1-sweep*sweep*(3-2*sweep)))+'%');
  }
  function tick(){
    timer=0;
    if(!visible || document.hidden)return;
    const now=performance.now();
    if(previous)elapsed+=now-previous;
    previous=now;paint();
    if(!reduce.matches)timer=setTimeout(tick,50);
  }
  function resume(){
    clearTimeout(timer);previous=0;tick();
  }
  function select(index){
    current=index;elapsed=0;
    const scene=scenes[index];
    tabs.forEach((tab,i)=>{tab.tabIndex=i===index?0:-1;tab.setAttribute('aria-selected',String(i===index));});
    stage.dataset.mode=scene.name;panel.setAttribute('aria-labelledby',tabs[index].id);
    title.textContent=scene.title;description.textContent=scene.description;
    if(scene.file)stage.querySelector('#filename').textContent=scene.file;
    paint();resume();
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>select(i));
    tab.addEventListener('keydown',e=>{
      const offset={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];
      if(offset===undefined && !['Home','End'].includes(e.key))return;
      e.preventDefault();
      const next=e.key==='Home'?0:e.key==='End'?2:(i+offset+3)%3;
      tabs[next].focus();select(next);
    });
  });
  const sample=stage.querySelector('.sample img'), canvas=stage.querySelector('.sample canvas');
  function pixelate(){canvas.getContext('2d').drawImage(sample,0,0,canvas.width,canvas.height);}
  if(sample.complete && sample.naturalWidth)pixelate();else sample.addEventListener('load',pixelate,{once:true});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume();}).observe(stage);
  document.addEventListener('visibilitychange',resume);reduce.addEventListener('change',resume);
  select(0);
})();
