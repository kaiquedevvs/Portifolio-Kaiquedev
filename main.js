const observer = new IntersectionObserver(entries => {
  for (const entry of entries) if(entry.isIntersecting) {
    entry.target.classList.remove('waiting');
    observer.unobserve(entry.target);
  }
});
document.querySelectorAll('.reveal').forEach(el=>{el.classList.add('waiting');observer.observe(el);});
const dialog=document.querySelector('dialog');
const previews = {
  investment: {
    title: 'Investment', subtitle: 'Painel v7 · Dados fictícios',
    src: 'investment/index.html', link: 'https://investmentcontrole.netlify.app/'
  },
  oplinio: {
    title: 'Oplinio', subtitle: 'Portfólio artístico · Brega e forró',
    src: 'oplinio/Oplinio.html', link: 'https://site-hosting-0adf79.netlify.app/'
  }
};
const viewport = document.querySelector('#viewport');
for (const trigger of document.querySelectorAll('[data-preview]')) {
  trigger.addEventListener('click', () => {
    const project = previews[trigger.dataset.preview];
    if (viewport.dataset.preview !== trigger.dataset.preview) {
      const frame = document.createElement('iframe');
      frame.title = project.title + ' — ' + project.subtitle;
      frame.src = project.src;
      viewport.replaceChildren(frame);
      viewport.dataset.preview = trigger.dataset.preview;
    }
    dialog.querySelector('#demo-title').textContent = project.title;
    dialog.querySelector('header small').textContent = project.subtitle;
    dialog.querySelector(':scope > a').href = project.link;
    dialog.showModal();
  });
}
dialog.addEventListener('close', () => {
  if (viewport.dataset.preview === 'oplinio') {
    viewport.replaceChildren();
    delete viewport.dataset.preview;
  }
});
document.querySelector('#close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
const wait = delay => new Promise(resolve => setTimeout(resolve, delay));
const portraits = Array.from(document.querySelectorAll('.portrait img'), img => img.decode());
Promise.all([wait(980), Promise.race([Promise.allSettled(portraits),wait(3000)])]).then(() => {
  document.querySelector('.intro').classList.add('finished');
});
dialog.querySelector('#viewport').addEventListener('load',event=>{
  if(event.target.tagName==='IFRAME') event.target.contentDocument.addEventListener('keydown',key=>{
    if(key.key==='Escape'){key.preventDefault();dialog.close();}
  });
},true);
