(function () {
  var catalog = window.FOLIO_CATALOG || { collection: {}, templates: [] };
  var templates = catalog.templates || [];

  var STYLES = [
    { value: 'minimaliste', label: 'Minimaliste' },
    { value: 'techno', label: 'Techno' },
    { value: 'classique', label: 'Classique' },
    { value: 'illustration', label: 'Illustration' }
  ];

  var KEYWORDS = [
    'photographie',
    'typographie',
    'grille',
    'éditorial',
    'interactif',
    'galerie',
    'risographie',
    '3d'
  ].map(function (k) {
    return { value: k, label: k.charAt(0).toUpperCase() + k.slice(1) };
  });

  var ICON_ARROW_UP_RIGHT =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';
  var ICON_GLOBE =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>';
  var ICON_DOWNLOAD =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>';

  var state = {
    query: '',
    color: 'toutes',
    style: 'tous',
    keyword: '',
    view: 'grid',
    activeId: null,
    frameMode: 'desktop'
  };

  var scrollObserver = null;

  function initScrollObserver() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal-scroll').forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    if (scrollObserver) scrollObserver.disconnect();
    scrollObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            scrollObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06 }
    );

    document.querySelectorAll('.reveal-scroll').forEach(function (el) {
      scrollObserver.observe(el);
    });
  }

  function resolveImagePath(path) {
    if (!path) return null;
    if (/^https?:\/\//i.test(path)) return path;
    if (path.indexOf('/src/') === 0) return '..' + path;
    if (path.indexOf('/images/') === 0) return '../public' + path;
    return '../public/' + path.replace(/^\.?\//, '');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function syncThemeIcons() {
    var isDark = document.documentElement.classList.contains('dark');
    var toggle = document.getElementById('theme-toggle');
    document.getElementById('icon-sun').hidden = !isDark;
    document.getElementById('icon-moon').hidden = isDark;
    toggle.setAttribute('aria-label', isDark ? 'Passer en mode clair' : 'Passer en mode Full Black');
    toggle.setAttribute('title', isDark ? 'Passer en mode clair' : 'Passer en mode Full Black');
  }

  function setupTheme() {
    syncThemeIcons();
    document.getElementById('theme-toggle').addEventListener('click', function () {
      var isDark = document.documentElement.classList.toggle('dark');
      try {
        localStorage.setItem('folio30-theme', isDark ? 'dark' : 'light');
      } catch (e) {}
      syncThemeIcons();
    });
  }

  function setupRootLinks() {
    // Reserved for future root links if needed
  }

  function getFiltered() {
    var q = state.query.trim().toLowerCase();
    return templates.filter(function (item) {
      var matchColor = state.color === 'toutes' || item.color === state.color;
      var matchStyle = state.style === 'tous' || item.style === state.style;
      var matchKw = !state.keyword || (item.keywords || []).some(function (k) {
        return k.toLowerCase().indexOf(state.keyword.toLowerCase()) !== -1;
      });
      var text = [
        item.title,
        item.designer,
        item.developer,
        item.color,
        item.style,
        item.description
      ].concat(item.keywords || []).join(' ').toLowerCase();
      var matchQ = !q || text.indexOf(q) !== -1;
      return matchColor && matchStyle && matchKw && matchQ;
    });
  }

  function renderArtwork(tpl, mobileMode) {
    var resolved = resolveImagePath(tpl.image);
    if (resolved && !mobileMode) {
      var crop = '';
      if (resolved.indexOf('tpl_fun_pop') !== -1) {
        crop = 'style="transform:scale(1.46);object-position:50% 42%"';
      } else if (resolved.indexOf('tpl_illustration_zine') !== -1) {
        crop = 'style="transform:scale(1.12);object-position:center"';
      } else if (resolved.indexOf('tpl_') !== -1) {
        crop = 'style="transform:scale(1.18);object-position:50% 54%"';
      }
      return '<img src="' + escapeHtml(resolved) + '" alt="' + escapeHtml(tpl.title) + '" loading="lazy" ' + crop + ' />';
    }

    var dark = tpl.color === 'sombre';
    var bg = dark ? '#121214' : '#FFFFFF';
    var fg = dark ? '#F4F4F5' : '#141413';
    var muted = dark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.5)';
    var accent = tpl.accentHex || '#EB271C';

    if (mobileMode) {
      return (
        '<div style="height:100%;width:100%;display:flex;align-items:center;justify-content:center;padding:20px;background:' + (dark ? '#0B0B0D' : '#F3F3F1') + '">' +
          '<div style="width:220px;height:100%;border-radius:12px;border:1px solid ' + (dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)') + ';background:' + bg + ';color:' + fg + ';padding:16px;display:flex;flex-direction:column;justify-content:space-between">' +
            '<div style="font-size:11px;color:' + muted + '">' + escapeHtml(tpl.style) + '</div>' +
            '<div style="font-family:Bricolage Grotesque,sans-serif;font-size:18px;font-weight:600">' + escapeHtml(tpl.title) + '</div>' +
            '<div style="height:3px;width:48px;background:' + escapeHtml(accent) + '"></div>' +
            '<div style="font-size:11px;color:' + muted + '">' + escapeHtml(tpl.designer) + '</div>' +
          '</div>' +
        '</div>'
      );
    }

    return (
      '<div class="art-placeholder" style="background:' + bg + ';color:' + fg + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<span style="font-family:Bricolage Grotesque,sans-serif;font-size:13px;font-weight:600">' + escapeHtml(tpl.title) + '</span>' +
          '<span style="width:10px;height:10px;border-radius:2px;background:' + escapeHtml(accent) + '"></span>' +
        '</div>' +
        '<div style="flex:1;margin:10px 0;border:1px solid ' + (dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)') + ';display:flex;align-items:flex-end;padding:10px;background:' + (dark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') + '">' +
          '<span style="font-size:10px;color:' + muted + '">' + escapeHtml((tpl.keywords || []).slice(0, 3).join(' · ')) + '</span>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;font-size:10px;color:' + muted + '">' +
          '<span>' + escapeHtml(tpl.designer) + '</span>' +
          '<span>' + escapeHtml(tpl.color) + '</span>' +
        '</div>' +
      '</div>'
    );
  }

  function updateResetButton() {
    var active = state.query.trim() !== '' || state.color !== 'toutes' || state.style !== 'tous' || state.keyword !== '';
    document.getElementById('reset-filters').hidden = !active;
  }

  function renderCatalog() {
    updateResetButton();
    var list = getFiltered();
    var box = document.getElementById('catalog-content');

    if (list.length === 0) {
      box.innerHTML =
        '<div class="empty-box reveal-scroll">' +
          '<p style="margin:0;font-family:Bricolage Grotesque,sans-serif;font-size:18px;font-weight:500">Aucun modèle ne correspond à ces critères.</p>' +
          '<p style="margin:6px 0 0;font-size:14px;color:var(--muted)">Essayez d’élargir la recherche ou de réinitialiser les filtres.</p>' +
          '<button type="button" class="empty-btn" id="empty-reset">Afficher les ' + templates.length + ' modèles</button>' +
        '</div>';
      document.getElementById('empty-reset').addEventListener('click', resetFilters);
      initScrollObserver();
      return;
    }

    if (state.view === 'grid') {
      box.innerHTML =
        '<div class="template-grid">' +
          list.map(function (tpl, idx) {
            var delayMs = (idx % 4) * 90;
            return (
              '<article class="card reveal-scroll" style="transition-delay:' + delayMs + 'ms">' +
                '<button type="button" class="card-thumb-btn" data-open="' + escapeHtml(tpl.id) + '" aria-label="Aperçu du modèle ' + escapeHtml(tpl.title) + '">' +
                  renderArtwork(tpl, false) +
                '</button>' +
                '<div class="card-head">' +
                  '<button type="button" class="card-title-btn" data-open="' + escapeHtml(tpl.id) + '">' + escapeHtml(tpl.title) + '</button>' +
                  '<a href="' + escapeHtml(tpl.zipUrl) + '" target="_blank" rel="noopener noreferrer" class="card-zip"><span>Zip</span>' + ICON_ARROW_UP_RIGHT + '</a>' +
                '</div>' +
                '<p class="card-meta">Designer : ' + escapeHtml(tpl.designer) + ' · Dév : ' + escapeHtml(tpl.developer) + '</p>' +
                '<p class="card-sub">' + escapeHtml(tpl.style) + ' · ' + escapeHtml(tpl.color) + '</p>' +
              '</article>'
            );
          }).join('') +
        '</div>';
    } else {
      box.innerHTML =
        '<div class="table-wrap reveal-scroll">' +
          '<table class="index-table">' +
            '<thead><tr>' +
              '<th class="index-num">N°</th>' +
              '<th>Nom du modèle</th>' +
              '<th>Élève designer</th>' +
              '<th>Élève développeur</th>' +
              '<th>Style</th>' +
              '<th>Couleur</th>' +
              '<th style="text-align:right">Actions</th>' +
            '</tr></thead>' +
            '<tbody>' +
              list.map(function (tpl, idx) {
                var num = String(idx + 1).padStart(2, '0');
                return (
                  '<tr>' +
                    '<td class="index-num">' + num + '</td>' +
                    '<td><button type="button" class="card-title-btn" data-open="' + escapeHtml(tpl.id) + '">' + escapeHtml(tpl.title) + '</button></td>' +
                    '<td>' + escapeHtml(tpl.designer) + '</td>' +
                    '<td>' + escapeHtml(tpl.developer) + '</td>' +
                    '<td style="text-transform:capitalize">' + escapeHtml(tpl.style) + '</td>' +
                    '<td style="text-transform:capitalize">' + escapeHtml(tpl.color) + '</td>' +
                    '<td style="text-align:right">' +
                      '<div class="table-actions">' +
                        '<a href="' + escapeHtml(tpl.liveUrl || 'https://eracom.ch/') + '" class="table-action-open">' + ICON_GLOBE + '<span>Ouvrir</span></a>' +
                        '<a href="' + escapeHtml(tpl.zipUrl) + '" target="_blank" rel="noopener noreferrer" class="table-action-zip">' + ICON_DOWNLOAD + '<span>Zip</span></a>' +
                      '</div>' +
                    '</td>' +
                  '</tr>'
                );
              }).join('') +
            '</tbody>' +
          '</table>' +
        '</div>';
    }

    box.querySelectorAll('[data-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openModal(btn.getAttribute('data-open'));
      });
    });

    initScrollObserver();
  }

  function setupDropdown(containerId, title, defaultValue, options, getValue, setValue) {
    var root = document.getElementById(containerId);
    var trigger = root.querySelector('.dropdown-trigger');
    var selectedSpan = root.querySelector('.dropdown-value');
    var menuWrap = root.querySelector('.dropdown-menu-wrap');
    var menu = root.querySelector('.dropdown-menu');

    function setOpen(open) {
      menuWrap.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
    }

    function renderMenu() {
      var current = getValue();
      var activeOpt = options.find(function (o) { return o.value === current; });
      selectedSpan.textContent = current !== defaultValue && activeOpt ? ' · ' + activeOpt.label : '';

      menu.innerHTML =
        '<li><button type="button" class="is-title ' + (current === defaultValue ? 'is-selected' : '') + '" data-val="' + defaultValue + '">' + escapeHtml(title) + '</button></li>' +
        '<li class="dropdown-sep" aria-hidden="true"></li>' +
        options.map(function (o) {
          return '<li><button type="button" class="' + (current === o.value ? 'is-selected' : '') + '" data-val="' + escapeHtml(o.value) + '">' + escapeHtml(o.label) + '</button></li>';
        }).join('');

      menu.querySelectorAll('button').forEach(function (btn) {
        btn.addEventListener('click', function () {
          setValue(btn.getAttribute('data-val'));
          setOpen(false);
          renderMenu();
          renderCatalog();
        });
      });
    }

    root.addEventListener('mouseenter', function () {
      setOpen(true);
    });

    root.addEventListener('mouseleave', function () {
      setOpen(false);
    });

    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      var willOpen = menuWrap.hidden;
      document.querySelectorAll('.dropdown-menu-wrap').forEach(function (m) { m.hidden = true; });
      setOpen(willOpen);
    });

    renderMenu();
    return renderMenu;
  }

  function resetFilters() {
    state.query = '';
    state.color = 'toutes';
    state.style = 'tous';
    state.keyword = '';
    document.getElementById('search-input').value = '';
    document.querySelectorAll('[data-color]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-color') === 'toutes');
    });
    if (window.__refreshDropdowns) window.__refreshDropdowns();
    renderCatalog();
  }

  function openModal(id) {
    state.activeId = id;
    state.frameMode = 'desktop';
    renderModal();
    document.getElementById('modal-backdrop').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    state.activeId = null;
    document.getElementById('modal-backdrop').hidden = true;
    document.body.style.overflow = '';
  }

  function renderModal() {
    var list = getFiltered();
    var idx = list.findIndex(function (t) { return t.id === state.activeId; });
    if (idx === -1) return;
    var tpl = list[idx];

    document.getElementById('modal-preview').innerHTML = renderArtwork(tpl, state.frameMode === 'mobile');
    document.getElementById('modal-counter').textContent =
      String(idx + 1).padStart(2, '0') + ' / ' + String(list.length).padStart(2, '0');
    document.getElementById('modal-eyebrow').textContent = tpl.style + ' · ' + tpl.color;
    document.getElementById('modal-title').textContent = tpl.title;
    document.getElementById('modal-desc').textContent = tpl.description || '';
    document.getElementById('modal-designer').textContent = tpl.designer;
    document.getElementById('modal-developer').textContent = tpl.developer;
    document.getElementById('modal-year').textContent = tpl.year || '2026';
    document.getElementById('modal-open-site').href = tpl.liveUrl || 'https://eracom.ch/';
    document.getElementById('modal-zip').href = tpl.zipUrl;

    document.getElementById('mode-desktop').classList.toggle('active', state.frameMode === 'desktop');
    document.getElementById('mode-mobile').classList.toggle('active', state.frameMode === 'mobile');
  }

  function stepModal(delta) {
    var list = getFiltered();
    if (!list.length) return;
    var idx = list.findIndex(function (t) { return t.id === state.activeId; });
    var next = (idx + delta + list.length) % list.length;
    state.activeId = list[next].id;
    state.frameMode = 'desktop';
    renderModal();
  }

  setupTheme();
  setupRootLinks();

  var refreshStyle = setupDropdown('dropdown-style', 'Style', 'tous', STYLES, function () { return state.style; }, function (v) { state.style = v; });
  var refreshKw = setupDropdown('dropdown-keyword', 'Mot-clé', '', KEYWORDS, function () { return state.keyword; }, function (v) { state.keyword = v; });
  window.__refreshDropdowns = function () { refreshStyle(); refreshKw(); };

  document.querySelectorAll('[data-color]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.color = btn.getAttribute('data-color');
      document.querySelectorAll('[data-color]').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      renderCatalog();
    });
  });

  document.getElementById('search-input').addEventListener('input', function (e) {
    state.query = e.target.value;
    renderCatalog();
  });

  document.getElementById('reset-filters').addEventListener('click', resetFilters);

  document.getElementById('view-grid').addEventListener('click', function () {
    state.view = 'grid';
    this.classList.add('active');
    document.getElementById('view-index').classList.remove('active');
    renderCatalog();
  });

  document.getElementById('view-index').addEventListener('click', function () {
    state.view = 'index';
    this.classList.add('active');
    document.getElementById('view-grid').classList.remove('active');
    renderCatalog();
  });

  document.addEventListener('click', function () {
    document.querySelectorAll('.dropdown-menu-wrap').forEach(function (m) { m.hidden = true; });
  });

  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-backdrop').addEventListener('click', function (e) {
    if (e.target.id === 'modal-backdrop') closeModal();
  });
  document.getElementById('modal-prev').addEventListener('click', function () { stepModal(-1); });
  document.getElementById('modal-next').addEventListener('click', function () { stepModal(1); });
  document.getElementById('mode-desktop').addEventListener('click', function () {
    state.frameMode = 'desktop';
    renderModal();
  });
  document.getElementById('mode-mobile').addEventListener('click', function () {
    state.frameMode = 'mobile';
    renderModal();
  });

  window.addEventListener('keydown', function (e) {
    if (!state.activeId) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') stepModal(-1);
    if (e.key === 'ArrowRight') stepModal(1);
  });

  renderCatalog();
})();
