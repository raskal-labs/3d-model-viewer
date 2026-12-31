const $ = id => document.getElementById(id);

export function installModelPicker(fileInput, openAsset, importModel) {
  const openButton = $('open-model');
  const setting = document.querySelector('meta[name="model-library"]')?.content.trim();
  let endpoint;
  try { if (setting) endpoint = new URL(setting, location.href); } catch {}
  if (!endpoint || endpoint.origin !== location.origin || !endpoint.pathname.endsWith('/')) {
    openButton.addEventListener('click', () => fileInput.click());
    return;
  }

  const dialog = $('model-picker');
  const search = $('library-search');
  const results = $('library-results');
  const status = $('library-status');
  const quick = $('library-quick');
  const rail = $('library-rail');
  const modes = [...quick.querySelectorAll('[data-mode]')];
  const previous = $('library-prev');
  const next = $('library-next');
  const full = $('library-full');
  const toggle = $('library-toggle');
  let assets = [];
  let loading = false;
  let failed = false;
  let mode = 'recent';
  let collection = '';
  let currentAsset = '';
  let scopedCollection = '';
  const openFolders = new Set();

  function chooseAsset(asset) {
    dialog.close();
    openAsset(async signal => {
      const base = new URL(`assets/${encodeURIComponent(asset.id)}/`, endpoint);
      const response = await fetch(new URL('bundle.json', base), { signal });
      if (!response.ok) throw new Error('This model or a required sidecar is unavailable.');
      const { files: parts } = await response.json();
      const files = [];
      const paths = new Map();
      for (const [index, part] of parts.entries()) {
        const resource = await fetch(new URL(String(index), base), { signal });
        if (!resource.ok) throw new Error('An asset changed or went offline. Try opening it again.');
        const file = new File([await resource.blob()], part.path.split('/').at(-1));
        files.push(file);
        paths.set(file, part.path);
      }
      const model = await importModel(files, paths);
      model.libraryId = asset.id;
      model.controlProfile = asset.control_profile || (asset.collection === 'banana-palm' && asset.browse_folder === 'Apartment' ? 'architecture'
        : ['Resonance Stones','silvratik'].includes(asset.collection) ? 'stone'
        : ['P2','Pokémon'].includes(asset.collection) ? 'character' : 'general');
      currentAsset = asset.id;
      return model;
    });
  }

  function modelPreview(asset) {
    const preview = document.createElement('span');
    preview.className = 'library-preview';
    preview.setAttribute('aria-hidden', 'true');
    if (asset.preview) {
      const img = new Image();
      img.alt = '';
      img.loading = 'lazy';
      img.src = new URL(`assets/${encodeURIComponent(asset.id)}/thumbnail.png`, endpoint);
      img.addEventListener('error', () => img.remove(), { once: true });
      preview.append(img);
    }
    return preview;
  }

  const collectionOf = asset => asset.collection || asset.path.split('/')[0];
  const familyOf = asset => asset.browse_family_id || asset.family_id || asset.id;
  const parentOf = asset => asset.parent_model_id;
  const folderOf = asset => asset.browse_folder || (['banana-palm/apartment', 'banana-palm/apartment-structure', 'banana-palm/apartment-imported-contents'].includes(asset.model_id) ? 'Apartment' : 'Objects');
  const collectionLabel = name => name === 'banana-palm' ? 'Banana Palm' : name;
  const familyKey = asset => collectionOf(asset) + ':' + familyOf(asset);
  const childrenOf = asset => groupedModels(assets.filter(item => parentOf(item) === asset.model_id));
  const rootModels = models => models.filter(asset => !parentOf(asset));
  const matchesQuery = (asset, query) => query.split(/\s+/).every(word =>
    [asset.path, asset.model_id, asset.family_label, asset.variant, asset.style, asset.revision_label,
     asset.version, asset.role, asset.browse_family_label, asset.edition_label, asset.representation_label, asset.condition, ...(asset.provenance_tags || []), folderOf(asset)].filter(Boolean).join(' ').toLocaleLowerCase().includes(word));
  const labelOf = asset => asset.browse_family_label || asset.family_label || asset.path.split('/').at(-1).replace(/\.[^.]+$/, '');
  function groupedModels(models) {
    const groups = new Map();
    for (const asset of models) {
      const key = collectionOf(asset) + ':' + familyOf(asset);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(asset);
    }
    return [...groups.values()];
  }
  function representative(entries) {
    return [...entries].sort((a,b) => Number(b.browse_current === true) - Number(a.browse_current === true) || Number(b.head === true) - Number(a.head === true)
      || Number(b.role === 'current-export' || b.role === 'project-source') - Number(a.role === 'current-export' || a.role === 'project-source')
      || Number(b.format === 'glb') - Number(a.format === 'glb')
      || (b.modified || 0) - (a.modified || 0))[0];
  }
  function entryDescription(asset) {
    if (asset.edition_label) return [asset.edition_label, asset.representation_label, asset.version, ...(asset.provenance_tags || []), asset.format?.toUpperCase()].filter(Boolean).join(' · ');
    return [asset.revision_label || asset.version, asset.variant, asset.style,
      asset.format?.toUpperCase(), asset.role !== 'representation' ? asset.role : null,
      asset.head === true ? 'Branch head' : null].filter(Boolean).join(' · ');
  }
  let focusedFamily = '';
  const expandedFamilies = new Set();
  function familyCard(entries) {
    const asset = representative(entries);
    const button = modelCard(asset, () => {
      if (entries.length === 1 && !childrenOf(asset).length && !asset.source_links?.length && !asset.pending_editions?.length && !asset.related_model_ids?.length) { chooseAsset(asset); return; }
      focusedFamily = collectionOf(asset) + ':' + familyOf(asset);
      expandedFamilies.add(focusedFamily);
      search.value = '';
      showFull(true);
    });
    button.querySelector('strong').textContent = labelOf(asset);
    button.querySelector('small').textContent = entries.length > 1 ? entries.length + ' files · ' + collectionOf(asset) : collectionOf(asset);
    return button;
  }

  function modelCard(asset, select = () => chooseAsset(asset)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'library-card';
    button.title = asset.path;
    const name = document.createElement('strong');
    name.textContent = asset.path.split('/').at(-1).replace(/\.[^.]+$/, '');
    const folder = document.createElement('small');
    folder.textContent = collectionOf(asset);
    button.append(modelPreview(asset), name, folder);
    button.addEventListener('click', select);
    return button;
  }

  function updateArrows() {
    previous.disabled = rail.scrollLeft < 2;
    next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
  }

  function renderQuick() {
    rail.replaceChildren();
    for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    if (loading || failed) {
      updateArrows();
      return;
    }
    let models = assets;
    if (mode === 'collections') {
      if (collection) {
        models = assets.filter(asset => collectionOf(asset) === collection);
      } else {
        const collections = new Map();
        for (const asset of assets) {
          const name = collectionOf(asset);
          if (!collections.has(name)) collections.set(name, []);
          collections.get(name).push(asset);
        }
        for (const [name, entries] of collections) {
          const button = modelCard(entries.find(asset => asset.preview) || entries[0], () => {
            collection = name;
            if (name === 'banana-palm') {
              scopedCollection = name;
              search.value = '';
              focusedFamily = '';
              showFull(true);
            } else renderQuick();
          });
          // Collection cards use a representative model but open the collection.
          button.querySelector('strong').textContent = collectionLabel(name);
          button.querySelector('small').textContent = `${groupedModels(rootModels(entries)).length} models`;
          button.title = name;
          rail.append(button);
        }
        status.textContent = collections.size ? 'Choose a collection' : 'No models were found.';
        rail.scrollLeft = 0;
        updateArrows();
        return;
      }
    } else if (mode === 'recent') {
      models = [...assets].sort((a, b) => Number(b.id === currentAsset) - Number(a.id === currentAsset) ||
        (b.modified || 0) - (a.modified || 0));
    }
    const groups = groupedModels(rootModels(models));
    const visibleGroups = mode === 'recent' ? groups.slice(0, 16) : groups;
    rail.append(...visibleGroups.map(familyCard));
    status.textContent = models.length ? collection || `${groups.length} models` : 'No models were found.';
    rail.scrollLeft = 0;
    updateArrows();
  }

  function setMode(value) {
    mode = value;
    collection = '';
    focusedFamily = '';
    scopedCollection = '';
    renderQuick();
  }

  function stepRail(direction) {
    const card = rail.firstElementChild;
    if (card) {
      const step = card.offsetWidth + parseFloat(getComputedStyle(rail).columnGap);
      rail.scrollBy({
        left: direction * step,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    }
  }

  for (const button of modes) button.addEventListener('click', () => setMode(button.dataset.mode));
  previous.addEventListener('click', () => stepRail(-1));
  next.addEventListener('click', () => stepRail(1));
  rail.addEventListener('scroll', updateArrows, { passive: true });
  new ResizeObserver(updateArrows).observe(rail);
  rail.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    const sibling = event.key === 'ArrowRight' ? event.target.nextElementSibling : event.target.previousElementSibling;
    if (sibling) {
      event.preventDefault();
      sibling.focus();
    }
  });

  let swipe;
  let suppressClick = false;
  rail.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY, scroll: rail.scrollLeft };
    suppressClick = false;
  });
  rail.addEventListener('pointermove', event => {
    if (event.pointerId !== swipe?.id) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    if (event.pointerType === 'mouse' && (rail.hasPointerCapture(event.pointerId) ||
        (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)))) {
      rail.setPointerCapture(event.pointerId);
      rail.toggleAttribute('data-dragging', true);
      rail.scrollLeft = swipe.scroll - dx;
      suppressClick = true;
    }
  });
  function endSwipe(event) {
    if (event.pointerId !== swipe?.id) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    rail.removeAttribute('data-dragging');
    if (event.type === 'pointercancel') return;
    if (event.pointerType !== 'mouse' && Math.abs(dy) > 36 && Math.abs(dy) > Math.abs(dx) * 1.3) {
      suppressClick = true;
      const index = modes.findIndex(button => button.dataset.mode === mode);
      setMode(modes[(index + (dy < 0 ? 1 : modes.length - 1)) % modes.length].dataset.mode);
    }
  }
  rail.addEventListener('pointerup', endSwipe);
  rail.addEventListener('pointercancel', endSwipe);
  rail.addEventListener('click', event => {
    if (!suppressClick || event.detail === 0) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    suppressClick = false;
  }, true);

  function showFull(show) {
    quick.hidden = show;
    full.hidden = !show;
    toggle.textContent = show ? 'Quick view' : 'Full library';
    if (loading || failed) return;
    if (show) renderResults();
    else { focusedFamily = ''; scopedCollection = ''; renderQuick(); }
  }

  toggle.addEventListener('click', () => showFull(full.hidden));

  function renderResults() {
    const query = search.value.toLocaleLowerCase().trim();
    const roots = groupedModels(rootModels(assets));
    const groups = roots.filter(entries => {
      const asset = entries[0];
      if (scopedCollection && collectionOf(asset) !== scopedCollection) return false;
      if (focusedFamily && familyKey(asset) !== focusedFamily) return false;
      return !query || entries.some(item => matchesQuery(item, query)) ||
        childrenOf(asset).some(items => items.some(item => matchesQuery(item, query)));
    });
    results.replaceChildren();
    if (focusedFamily || scopedCollection) {
      const back = document.createElement('button');
      back.type = 'button'; back.textContent = focusedFamily ? '← Back to models' : '← All collections';
      back.addEventListener('click', () => {
        if (focusedFamily) focusedFamily = '';
        else { scopedCollection = ''; collection = ''; }
        renderResults();
      });
      results.append(back);
    }
    function row(item, title = labelOf(item)) {
      const button = document.createElement('button');
      button.type = 'button';
      const label = document.createElement('span');
      const name = document.createElement('strong');
      name.textContent = title;
      const folder = document.createElement('small');
      folder.textContent = [entryDescription(item), item.path.split('/').at(-1)].filter(Boolean).join(' — ');
      label.append(name, folder);
      button.append(modelPreview(item), label);
      button.title = item.path;
      button.addEventListener('click', () => chooseAsset(item));
      return button;
    }
    function family(entries, nested = false) {
      const asset = representative(entries), key = familyKey(asset);
      const children = nested ? [] : childrenOf(asset);
      const pending = [...new Set(entries.flatMap(item => item.pending_editions || []))];
      const links = [...new Map(entries.flatMap(item => item.source_links || []).map(link => [link.url, link])).values()];
      const related = [...new Set(entries.flatMap(item => item.related_model_ids || []))];
      if (entries.length === 1 && !children.length && !links.length && !pending.length && !related.length) return row(asset);
      const detail = document.createElement('details');
      detail.className = 'library-family';
      detail.open = expandedFamilies.has(key) || Boolean(query) || focusedFamily === key;
      const summary = document.createElement('summary');
      const name = document.createElement('strong'); name.textContent = labelOf(asset);
      const count = document.createElement('small');
      count.textContent = [entries.length + (entries.length === 1 ? ' file' : ' files'),
        children.length ? children.length + ' components' : ''].filter(Boolean).join(' · ');
      summary.append(name, count);
      detail.append(summary);
      detail.addEventListener('toggle', () => {
        if (detail.open) expandedFamilies.add(key); else expandedFamilies.delete(key);
      });
      const historical = entries.filter(item => item.browse_archived);
      const active = entries.filter(item => !item.browse_archived);
      const buckets = new Map();
      const identical = new Map();
      for (const item of active.length ? active : entries) {
        const key = item.content_sha256 ? item.model_id + ':' + item.content_sha256 : item.id;
        if (!identical.has(key)) identical.set(key, []);
        identical.get(key).push(item);
      }
      for (const copies of identical.values()) {
        const item = representative(copies);
        const heading = item.edition_label
          ? [item.condition, item.edition_label].filter(Boolean).join(' — ')
          : [item.revision_label || item.version, item.variant, item.style].filter(Boolean).join(' · ') || 'Representations';
        if (!buckets.has(heading)) buckets.set(heading, []);
        buckets.get(heading).push({item, copies});
      }
      const order = heading => {
        const names = ['Original imported','Original source','Original component','Manufacturer source','Initial','PS1'];
        const n = names.findIndex(name => heading === name || heading.endsWith(' — ' + name));
        const condition = heading.startsWith('Current — ') ? 0 : heading.startsWith('Restored — ') ? 10 : 0;
        return n < 0 ? 100 : condition + n;
      };
      for (const [heading, items] of [...buckets].sort((a,b) => order(a[0]) - order(b[0]))) {
        const group = document.createElement('div'); group.className = 'library-family-entries';
        const label = document.createElement('small'); label.textContent = heading;
        group.append(label);
        for (const {item,copies} of items) {
          group.append(row(item, children.length && entries.length === 1 ? 'Open complete assembly' : item.representation_label || labelOf(item)));
          if (copies.length > 1) {
            const archive = document.createElement('details');
            archive.className = 'library-component-group';
            const summary = document.createElement('summary');
            summary.textContent = (copies.length - 1) + ' identical archived copies';
            archive.append(summary, ...copies.filter(copy => copy.id !== item.id).map(copy => row(copy, copy.version || copy.path.split('/').at(-1))));
            group.append(archive);
          }
        }
        detail.append(group);
      }
      if (active.length && historical.length) {
        const archive=document.createElement('details');archive.className='library-component-group';
        const label=document.createElement('summary');label.textContent='Historical shell versions ('+historical.length+')';
        archive.append(label,...historical.sort((a,b)=>(b.modified||0)-(a.modified||0)).map(item=>row(item,item.edition_label||labelOf(item))));
        detail.append(archive);
      }
      if (pending.length) {
        const note = document.createElement('small');
        note.className = 'library-provenance';
        note.textContent = pending.map(stage => stage + ' — Proposed (not yet created)').join(' · ');
        detail.append(note);
      }
      if (links.length) {
        const info = document.createElement('div'); info.className = 'library-provenance';
        for (const link of links) {
          let url; try { url = new URL(link.url); } catch { continue; }
          if (url.protocol !== 'https:') continue;
          const a = document.createElement('a'); a.href = url.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = link.label;
          info.append(a);
        }
        detail.append(info);
      }
      if (related.length) {
        const info = document.createElement('div'); info.className = 'library-provenance';
        for (const id of related) {
          const other = assets.find(item => item.model_id === id);
          if (!other) continue;
          const button = document.createElement('button'); button.type = 'button';
          button.textContent = 'Related: ' + labelOf(other);
          button.addEventListener('click', () => { focusedFamily = familyKey(other); search.value = ''; renderResults(); });
          info.append(button);
        }
        detail.append(info);
      }
      if (children.length) {
        const parts = document.createElement('details');
        parts.className = 'library-component-group';
        const heading = document.createElement('summary');
        heading.textContent = 'Components (' + children.length + ')';
        parts.append(heading, ...children.map(items => family(items, true)));
        // Component-specific searches expand parts; a parent-name search does not.
        parts.open = Boolean(query && !entries.some(item => matchesQuery(item, query)) &&
          children.some(items => items.some(item => matchesQuery(item, query))));
        detail.append(parts);
      }
      return detail;
    }
    function folder(container, name, entries, key) {
      const detail = document.createElement('details'); detail.className = 'library-folder';
      detail.open = Boolean(query || focusedFamily || openFolders.has(key));
      const summary = document.createElement('summary');
      const title = document.createElement('strong'); title.textContent = name;
      const count = document.createElement('small'); count.textContent = entries.length + ' models';
      summary.append(title, count); detail.append(summary);
      detail.append(...entries.map(items => family(items)));
      detail.addEventListener('toggle', () => {
        if (detail.open) openFolders.add(key); else openFolders.delete(key);
      });
      container.append(detail);
    }
    const sections = new Map();
    for (const entries of groups) {
      const name = collectionOf(entries[0]);
      if (!sections.has(name)) sections.set(name, []);
      sections.get(name).push(entries);
    }
    for (const [name, entries] of sections) {
      const section = document.createElement('section');
      const heading = document.createElement('h3'); heading.textContent = collectionLabel(name);
      section.append(heading); results.append(section);
      if (name === 'banana-palm') {
        for (const group of ['Objects', 'Apartment']) {
          const items = entries.filter(es => folderOf(es[0]) === group)
            .sort((a,b) => labelOf(representative(a)).localeCompare(labelOf(representative(b))));
          if (items.length) folder(section, group, items, name + ':' + group);
        }
      } else section.append(...entries.map(items => family(items)));
    }
    status.textContent = groups.length ? groups.length + ' model families'
      : query ? 'No models match your search.' : 'No models were found.';
  }

  search.addEventListener('input', () => { focusedFamily = ''; if (!loading && !failed) renderResults(); });
  $('choose-device').addEventListener('click', () => {
    dialog.close();
    fileInput.click();
  });
  $('close-picker').addEventListener('click', () => dialog.close());
  let pressedBackdrop = false;
  function isBackdrop(event) {
    if (event.target !== dialog) return false;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
  }
  dialog.addEventListener('pointerdown', event => { pressedBackdrop = isBackdrop(event); });
  dialog.addEventListener('pointercancel', () => { pressedBackdrop = false; });
  dialog.addEventListener('click', event => {
    if (pressedBackdrop && isBackdrop(event)) dialog.close();
    pressedBackdrop = false;
  });
  dialog.addEventListener('close', () => {
    pressedBackdrop = false;
    openButton.focus();
  });
  openButton.addEventListener('click', async () => {
    if (!dialog.open) dialog.showModal();
    const alreadyLoading = loading;
    loading = true;
    failed = false;
    mode = 'recent';
    collection = '';
    search.value = '';
    focusedFamily = '';
    scopedCollection = '';
    results.replaceChildren();
    rail.replaceChildren();
    showFull(false);
    updateArrows();
    status.textContent = 'Loading your asset library…';
    if (alreadyLoading) return;
    try {
      const response = await fetch(new URL('catalog.json', endpoint), { signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw new Error();
      ({ assets } = await response.json());
    } catch {
      assets = [];
      failed = true;
      status.textContent = 'The asset library is unavailable. You can still browse device files.';
    } finally {
      loading = false;
      showFull(!full.hidden);
    }
  });
}
