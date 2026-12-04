(() => {
  const select = document.querySelector('#mobile-page');
  const links = [...document.querySelectorAll('.nav button[data-page]')];
  for (const link of links) select.add(new Option(link.querySelector('span').textContent,link.dataset.page));
  select.addEventListener('change',()=>links.find(button=>button.dataset.page===select.value)?.click());
  const nav = document.querySelector('.nav');
  new MutationObserver(()=>{
    const active = nav.querySelector('.active[data-page]');
    if (active) select.value=active.dataset.page;
  }).observe(nav,{subtree:true,attributes:true,attributeFilter:['class']});
})();
