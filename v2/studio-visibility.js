export function installVisibilityControls(invalidate) {
  const section=document.getElementById('geometry-visibility'), list=document.getElementById('visibility-list'), roofButton=document.getElementById('visibility-cutaway'), reset=document.getElementById('visibility-reset'), cap=document.getElementById('visibility-caps'), capRow=document.getElementById('visibility-caps-row'), hint=document.getElementById('visibility-hint');
  let groups=new Map(), caps=[], controls=new Map();
  function apply() {
    for(const [name,objects] of groups) for(const object of objects) object.visible=controls.get(name).checked;
    const roofHidden=controls.has('Ceiling')&&!controls.get('Ceiling').checked;
    const wallsVisible=[...controls].every(([name,input])=>!/walls|chases/i.test(name)||input.checked);
    const showCaps=roofHidden&&wallsVisible&&cap.checked;
    for(const object of caps)object.visible=showCaps;
    cap.disabled=!roofHidden||!wallsVisible;
    roofButton.textContent=roofHidden?'Show ceiling':'Hide ceiling';
    hint.textContent=caps.length&&roofHidden&&!wallsVisible?'Caps hidden while wall sections are hidden.':'';
    section.dataset.visibleGroups=JSON.stringify([...controls].filter(([,i])=>i.checked).map(([n])=>n));
    section.dataset.capsVisible=String(showCaps);
    invalidate();
  }
  roofButton.addEventListener('click',()=>{const c=controls.get('Ceiling');if(c){c.checked=!c.checked;apply();}});
  reset.addEventListener('click',()=>{for(const input of controls.values())input.checked=true;cap.checked=true;apply();});
  cap.addEventListener('change',apply);
  return function setAsset(asset){
    groups=new Map();caps=[];controls=new Map();list.replaceChildren();
    asset.root.traverse(object=>{
      const name=object.userData.studioVisibilityGroup;
      if(!name||typeof name!=='string')return;
      if(object.userData.studioCutawayCap===true){caps.push(object);return;}
      if(!groups.has(name))groups.set(name,[]);
      groups.get(name).push(object);
    });
    if(!groups.size&&asset.root.children.length>1){
      for(const object of asset.root.children){
        let hasMesh=false;object.traverse(node=>{if(node.isMesh)hasMesh=true;});
        if(!hasMesh||!object.name)continue;
        const name=object.name.replaceAll('_',' ');
        if(!groups.has(name))groups.set(name,[]);
        groups.get(name).push(object);
      }
    }
    section.hidden=groups.size<2&&!caps.length;capRow.hidden=!caps.length;cap.checked=true;roofButton.hidden=!groups.has('Ceiling');
    const priority=['Ceiling','Floors and slabs','Left-side walls','Right-side walls','Entry-side walls','Bay and balcony walls','Interior walls','Service chases'];
    const rank=n=>priority.includes(n)?priority.indexOf(n):100;
    for(const name of [...groups.keys()].sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b))){
      const label=document.createElement('label');label.className='toggle';
      const input=document.createElement('input');input.type='checkbox';input.checked=groups.get(name).some(object=>object.visible);input.dataset.visibilityGroup=name;
      input.addEventListener('change',apply);controls.set(name,input);label.append(input,document.createTextNode(name));list.append(label);
    }
    if(caps.length)apply();
  };
}
