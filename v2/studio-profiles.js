// Profiles change presentation only; model capabilities remain independently detected.
export function installControlProfiles() {
  const toggle=document.getElementById('show-all-controls');
  const label=document.getElementById('control-profile-label');
  const groups=[...document.querySelectorAll('[data-control-group]')];
  let profile='general', hasAnimation=false;
  function apply(){
    const all=toggle.checked;
    for(const el of groups){
      const kind=el.dataset.controlGroup;
      const hide=!all&&((kind==='effects'&&profile==='architecture')||(kind==='editing')||(kind==='stone-effects'&&profile!=='stone'));
      el.toggleAttribute('data-profile-hidden',hide);
    }
    const editToggle=document.getElementById('touch-edit');
    if(!all&&editToggle?.getAttribute('aria-pressed')==='true')editToggle.click();
    document.querySelector('[aria-labelledby="motion-heading"]')?.toggleAttribute('data-profile-hidden',!all&&!hasAnimation);
    label.textContent=({architecture:'Architecture',stone:'Resonance stone',character:'Character',general:'General model'})[profile];
  }
  toggle.addEventListener('change',apply);
  return function setProfile(asset){
    profile=asset.controlProfile||'general';
    hasAnimation=Boolean(asset.animations?.length);
    if(asset.root.children.some(n=>n.userData.studioVisibilityGroup==='Ceiling'))profile='architecture';
    toggle.checked=false;
    if(profile==='architecture'){
      for(const id of ['bloom','ribbons','sparks','animate']){
        const el=document.getElementById(id);if(el?.checked){el.checked=false;el.dispatchEvent(new Event('change'));}
      }
    }
    if(profile!=='stone'){
      const el=document.getElementById('resonance-effect');if(el?.value){el.value='';el.dispatchEvent(new Event('change'));}
    }
    apply();
  };
}
