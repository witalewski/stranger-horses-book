// The book is one long document. This shows one page of it at a time, keeps the ribbon
// where you stopped reading, and makes the Copy buttons work. Without it, everything is
// simply visible from top to bottom.
{
  const pages = [...document.querySelectorAll('.page')];
  const place = document.querySelector('.place');
  const RIBBON = 'stranger-horses:ribbon';
  const load = () => { try { return localStorage.getItem(RIBBON); } catch { return null; } };
  const keep = (id) => { try { localStorage.setItem(RIBBON, id); } catch { /* private mode */ } };

  const depth = {}; // how far down he was on each page
  let open = null;
  let turned = false; // the last change of address was our own click

  const show = (id, back = false) => {
    const target = document.getElementById(id) ?? pages[0];
    const page = target.closest('.page') ?? pages[0];
    if (open && open !== page) depth[open.id] = scrollY;
    open = page;
    for (const each of pages) each.hidden = each !== page;
    document.body.dataset.page = page.id;
    place.textContent = '';
    if (back && page.id in depth) scrollTo(0, depth[page.id]);
    else if (target === page) scrollTo(0, 0);
    else target.scrollIntoView();
    offerRibbon();
  };

  const offerRibbon = () => {
    const link = document.querySelector('.continue');
    const leaf = document.getElementById(load() ?? '');
    link.hidden = !leaf;
    if (!leaf) return;
    link.href = '#' + leaf.id;
    link.querySelector('span').textContent = leaf.dataset.title;
  };

  const watcher = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      place.textContent = entry.target.dataset.place;
      keep(entry.target.id);
      // The address follows him, so a phone that reloads the page opens the same leaf.
      try { history.replaceState(null, '', '#' + entry.target.id); } catch { /* not in a frame */ }
    }
  }, { rootMargin: '-30% 0px -65% 0px' });
  for (const leaf of document.querySelectorAll('.leaf')) watcher.observe(leaf);

  // Inside a viewer's frame (T3 Code) a plain #link would leave the book, so we turn the page ourselves.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    if (link.matches('.note')) { // a source opens where he is reading
      const slip = document.getElementById('slip');
      slip.querySelector('.source').innerHTML = document.querySelector(link.hash).innerHTML;
      slip.showPopover();
      return;
    }
    const id = link.getAttribute('href').slice(1);
    show(id);
    const before = location.hash;
    try { location.hash = id; } catch { /* the frame allows no address */ }
    turned = location.hash !== before;
  });

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('.copy');
    if (!button) return;
    const words = button.parentElement.querySelector('.words');
    try {
      await navigator.clipboard.writeText(words.innerText.trim());
      button.textContent = 'Copied';
    } catch {
      // Some frames forbid it. Then we select the words, and he copies them himself.
      getSelection().selectAllChildren(words);
      button.textContent = 'Selected';
    }
    setTimeout(() => { button.textContent = 'Copy'; }, 2000);
  });

  addEventListener('hashchange', () => {
    if (!turned) show(location.hash.slice(1), true);
    turned = false;
  });
  history.scrollRestoration = 'manual';
  show(location.hash.slice(1));
}
