const toolAssets={
  maya:{file:'maya.svg',detail:'3D modelling, scenes and visual storytelling.'},
  max:{file:'max.svg',detail:'3D visualization and detailed spatial work.'},
  painter:{file:'painter.svg',detail:'Materials, texture painting and surface detail.'},
  rizom:{file:'rizom.png',detail:'UV unwrapping and production workflow.'},
  ps:{file:'photoshop.svg',detail:'Image editing and visual composition.'},
  ai:{file:'illustrator.svg',detail:'Vector graphics and identity design.'},
  ae:{file:'aftereffects.svg',detail:'Motion graphics and animation.'},
  figma:{file:'figma.svg',detail:'Digital interface design and prototyping.'}
};
const toolCards=[...document.querySelectorAll('#skills .skill-card')];
function closeToolCards(except){
  for(const card of toolCards)if(card!==except){card.classList.remove('is-open');card.setAttribute('aria-expanded','false');}
}
toolCards.forEach((card,index)=>{
  const badge=card.querySelector('.skill-icon');
  const key=[...badge.classList].find(value=>toolAssets[value]);
  const config=toolAssets[key];
  const label=card.querySelector('span:nth-child(2)');
  const name=label.textContent.trim();
  badge.textContent='';
  const logo=document.createElement('img');logo.src='/logos/'+config.file;logo.alt='';logo.loading='lazy';badge.append(logo);
  card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label',name+' — show tool details');card.setAttribute('aria-expanded','false');
  card.dataset.tool=key;
  const popup=document.createElement('span');popup.className='tool-popup';popup.id='tool-popup-'+index;popup.setAttribute('role','tooltip');
  const popupName=document.createElement('strong');popupName.textContent=name;
  const popupDetail=document.createElement('span');popupDetail.textContent=config.detail;
  popup.append(popupName,popupDetail);card.append(popup);card.setAttribute('aria-describedby',popup.id);
  card.addEventListener('click',()=>{const open=card.classList.toggle('is-open');closeToolCards(open?card:null);card.setAttribute('aria-expanded',String(open));});
  card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();card.click();}else if(event.key==='Escape'){closeToolCards();card.focus();}});
});
document.addEventListener('pointerdown',event=>{if(!event.target.closest('.skill-card'))closeToolCards();});
