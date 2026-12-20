for (const area of document.querySelectorAll('.research-area')) {
  const selectedLimit = Number(area.dataset.selectedCount);
  const controls = area.querySelector('.publication-view');
  const buttons = controls.querySelectorAll('button');
  const viewToggle = area.querySelector('.publication-toggle');
  const remaining = Array.from(area.querySelectorAll('.publication-card')).slice(selectedLimit);
  const linkedPaper = () => remaining.find(card => card.id === location.hash.slice(1));

  function setView(full) {
    if (!full && linkedPaper()) history.replaceState(history.state, '', '#' + area.id);
    for (const card of remaining) card.hidden = !full;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String((button.dataset.view === 'full') === full));
    }
    viewToggle.setAttribute('aria-expanded', String(full));
    viewToggle.firstElementChild.textContent = full ? 'Show selected only' : 'Show full list';
    viewToggle.lastElementChild.textContent = full ? '↑' : '↓';
    updateScroll();
  }

  for (const button of buttons) {
    button.addEventListener('click', () => setView(button.dataset.view === 'full'));
  }

  viewToggle.addEventListener('click', () => {
    const expand = remaining[0].hidden;
    const previousTop = viewToggle.getBoundingClientRect().top;
    setView(expand);
    if (expand) {
      const firstNew = remaining[0];
      firstNew.tabIndex = -1;
      firstNew.focus({preventScroll: true});
      firstNew.scrollIntoView({block: 'start', behavior: 'instant'});
    } else {
      window.scrollBy({top: viewToggle.getBoundingClientRect().top - previousTop, behavior: 'instant'});
    }
  });

  // Search results and bookmarks can point to papers only shown in Full.
  controls.hidden = viewToggle.hidden = remaining.length === 0;
  setView(Boolean(linkedPaper()));
  window.addEventListener('hashchange', () => {
    const paper = linkedPaper();
    if (!paper?.hidden) return;
    setView(true);
    paper.scrollIntoView({block: 'start'});
  });
}
