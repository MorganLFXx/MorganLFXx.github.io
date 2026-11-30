/* ═══════════════════════════════════════════════════════════════════════
 *  main.js — 把 data.js 的内容渲染成页面
 *
 *  你一般不需要改这个文件。想加一种新模块，往下翻到
 *  “渲染器注册表” 里加一个 renderXxx 函数即可。
 * ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var DATA = window.SITE_DATA || {};
  var site = DATA.site || {};
  var profile = DATA.profile || {};
  var sections = DATA.sections || {};

  /* ── 小工具 ─────────────────────────────────────────────────────── */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };

  /** 建元素：el('div', {class:'x', html:'<b>hi</b>'}, [child...]) */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var val = attrs[key];
        if (val === null || val === undefined || val === false) return;
        if (key === 'html') node.innerHTML = val;
        else if (key === 'text') node.textContent = val;
        else node.setAttribute(key, val === true ? '' : val);
      });
    }
    (children || []).forEach(function (child) {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }

  /** 内联图标（取自 index.html 的 sprite） */
  function icon(id) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#' + id);
    svg.appendChild(use);
    return svg;
  }

  function externalAttrs(href) {
    return /^https?:/i.test(href || '') ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  }

  function linkChip(link) {
    var attrs = Object.assign({ class: 'link-chip', href: link.href || '#', html: link.label }, externalAttrs(link.href));
    return el('a', attrs);
  }

  function hasContent(section) {
    if (!section || section.show === false) return false;
    return Object.keys(section).some(function (key) {
      if (key === 'title' || key === 'show' || key === 'lead' || key === 'previewCount' || key === 'footnote' || key === 'icon' || key === 'embedResearch') return false;
      var val = section[key];
      if (Array.isArray(val)) return val.length > 0;
      return typeof val === 'string' ? val.trim() !== '' : Boolean(val);
    });
  }

  /* ── 各模块渲染器 ───────────────────────────────────────────────────
   * 每个函数返回「标题下方的内容节点」
   * ─────────────────────────────────────────────────────────────────── */
  var RENDERERS = {

    /* 1. 自我介绍 */
    about: function (data) {
      var wrap = el('div', { class: 'about' });
      (data.paragraphs || []).forEach(function (p) {
        wrap.appendChild(el('p', { html: p }));
      });

      /* 把研究方向降级嵌进来：小标题 + 短句，不单独成节 */
      if (data.embedResearch && sections.research && hasContent(sections.research)) {
        var r = sections.research;
        var box = el('div', { class: 'about__research' }, [
          el('div', { class: 'about__research-title', text: r.title || 'Research Interests' }),
          RENDERERS.research(r),
        ]);
        wrap.appendChild(box);
      }
      return wrap;
    },

    /* 2. 动态（支持折叠） */
    news: function (data) {
      var wrap = el('div');
      var list = el('ul', { class: 'news-list' });
      var limit = data.previewCount || 0;
      var total = (data.items || []).length;

      (data.items || []).forEach(function (item, i) {
        var hidden = limit > 0 && i >= limit;
        list.appendChild(el('li', {
          class: 'news-item' + (hidden ? ' is-hidden' : ''),
        }, [
          el('span', { class: 'news-item__date', text: item.date || '' }),
          el('span', { class: 'news-item__text', html: item.html || item.text || '' }),
        ]));
      });
      wrap.appendChild(list);

      if (limit > 0 && total > limit) {
        var btn = el('button', {
          class: 'more-btn',
          type: 'button',
          'aria-expanded': 'false',
        }, ['More ', icon('i-chevron')]);

        btn.addEventListener('click', function () {
          var expanded = btn.getAttribute('aria-expanded') === 'true';
          Array.prototype.forEach.call(list.querySelectorAll('.news-item'), function (li, i) {
            li.classList.toggle('is-hidden', !expanded ? false : i >= limit);
          });
          btn.setAttribute('aria-expanded', String(!expanded));
          btn.firstChild.nodeValue = expanded ? 'More ' : 'Less ';
        });

        wrap.appendChild(btn);
      }
      return wrap;
    },

    /* 3. 研究方向 */
    research: function (data) {
      var list = el('ul', { class: 'research-list' });
      (data.items || []).forEach(function (item) {
        var li = el('li', { class: 'research-item' }, [
          el('h3', { class: 'research-item__title', html: item.title || '' }),
        ]);
        if (item.desc) li.appendChild(el('p', { class: 'research-item__desc', html: item.desc }));
        list.appendChild(li);
      });
      return list;
    },

    /* 4. 论文（按年份分组） */
    publications: function (data) {
      var wrap = el('div');

      (data.groups || []).forEach(function (group) {
        if (!group.items || !group.items.length) return;

        var block = el('div', { class: 'pub-group' });
        if (group.year) block.appendChild(el('h4', { class: 'pub-year', text: group.year }));

        var list = el('ul', { class: 'pub-list' });
        group.items.forEach(function (pub) {
          var titleNode = el('span', { html: pub.title || '' });
          var titleRow = el('div', { class: 'pub-item__title' });
          if (pub.selected) titleRow.appendChild(el('span', { class: 'tag tag--warm', text: 'Selected', style: 'margin-right:.4em' }));
          titleRow.appendChild(titleNode);

          var meta = el('div', { class: 'pub-item__meta' });
          (pub.links || []).forEach(function (link) { meta.appendChild(linkChip(link)); });

          /* 会议名 [+ abbr 全称] + Track，note（如 Oral）单独用高亮标签展示 */
          var venueName = pub.venueFull
            ? '<abbr title="' + pub.venueFull + '">' + (pub.venue || '') + '</abbr>'
            : (pub.venue || '');
          var venueLine = venueName + (pub.track ? ', ' + pub.track : '');
          var venueNode = (venueLine || pub.note) ? el('div', { class: 'pub-item__venue' }, [
            venueLine ? el('span', { class: 'pub-item__venue-text', html: venueLine }) : null,
            pub.note ? el('span', { class: 'tag tag--warm pub-item__note', text: pub.note }) : null,
          ]) : null;

          list.appendChild(el('li', { class: 'pub-item' }, [
            titleRow,
            el('div', { class: 'pub-item__authors', html: (pub.authors || []).join(', ') }),
            venueNode,
            (pub.links && pub.links.length) ? meta : null,
          ]));
        });

        block.appendChild(list);
        wrap.appendChild(block);
      });

      if (data.footnote) wrap.appendChild(el('p', { class: 'pub-footnote', html: data.footnote }));

      return wrap;
    },

    /* 5. 项目 */
    projects: function (data) {
      var list = el('ul', { class: 'project-list' });
      (data.items || []).forEach(function (item) {
        var links = el('div', { class: 'link-row' });
        (item.links || []).forEach(function (link) { links.appendChild(linkChip(link)); });

        list.appendChild(el('li', { class: 'project-item' }, [
          el('h3', { class: 'project-item__title', html: item.title || '' }),
          el('p', { class: 'project-item__desc', html: item.desc || '' }),
          (item.links && item.links.length) ? links : null,
        ]));
      });
      return list;
    },

    /* 6. 实习 / 工作经历 */
    experience: function (data) {
      return renderTimeline(data.items);
    },

    /* 7. 教育：紧凑版 —— 左边机构/学位/导师，右边时间/地点，两列并排 */
    education: function (data) {
      var list = el('ul', { class: 'timeline timeline--edu' });

      (data.items || []).forEach(function (item) {
        var org = item.orgHref
          ? el('a', Object.assign({ href: item.orgHref, html: item.org || '' }, externalAttrs(item.orgHref)))
          : null;

        var main = el('div', { class: 'entry__main' }, [
          el('div', { class: 'entry__org' }, [org || (item.org || '')]),
          item.role ? el('div', { class: 'entry__sub', html: item.role }) : null,
          item.mentor ? el('div', { class: 'entry__mentor', html: item.mentor }) : null,
        ]);

        var meta = el('div', { class: 'entry__meta' }, [
          item.period ? el('div', { class: 'entry__period', text: item.period }) : null,
          item.location
            ? el('div', { class: 'entry__location' }, [icon('i-pin'), item.location])
            : null,
        ]);

        var entry = el('li', { class: 'entry' }, [main, meta]);

        var bullets = item.bullets || [];
        if (typeof bullets === 'string') bullets = [bullets];
        if (bullets.length) {
          var ul = el('ul', { class: 'entry__bullets' });
          bullets.forEach(function (text) { ul.appendChild(el('li', { html: text })); });
          entry.appendChild(ul);
        }

        list.appendChild(entry);
      });

      return list;
    },

    /* 8. 学术服务 */
    service: function (data) {
      var wrap = el('div');
      (data.groups || []).forEach(function (group) {
        var box = el('div', { class: 'service-group' });
        if (group.label) box.appendChild(el('h4', { class: 'service-group__label', html: group.label }));
        var list = el('ul', { class: 'service-list' });
        (group.items || []).forEach(function (text) {
          list.appendChild(el('li', { html: text }));
        });
        box.appendChild(list);
        wrap.appendChild(box);
      });
      return wrap;
    },

    /* 9. 荣誉 */
    honors: function (data) {
      var list = el('ul', { class: 'honor-list' });
      (data.items || []).forEach(function (text) {
        list.appendChild(el('li', { html: text }));
      });
      return list;
    },
  };

  /* Experience / Education 共用的时间线条目 */
  function renderTimeline(items) {
    var list = el('ul', { class: 'timeline' });

    (items || []).forEach(function (item) {
      var org = item.orgHref
        ? el('a', Object.assign({ href: item.orgHref, html: item.org || '' }, externalAttrs(item.orgHref)))
        : null;

      var head = el('div', { class: 'entry__head' }, [
        el('div', { class: 'entry__org' }, [org || (item.org || '')]),
        item.period ? el('div', { class: 'entry__period', text: item.period }) : null,
      ]);

      var entry = el('li', { class: 'entry' }, [head]);

      if (item.role) entry.appendChild(el('div', { class: 'entry__sub', html: item.role }));
      if (item.mentor) entry.appendChild(el('div', { class: 'entry__mentor', html: item.mentor }));

      if (item.location) {
        entry.appendChild(el('div', { class: 'entry__location' }, [icon('i-pin'), item.location]));
      }

      var bullets = item.bullets || [];
      if (typeof bullets === 'string') bullets = [bullets];
      if (bullets.length) {
        var ul = el('ul', { class: 'entry__bullets' });
        bullets.forEach(function (text) { ul.appendChild(el('li', { html: text })); });
        entry.appendChild(ul);
      }

      list.appendChild(entry);
    });

    return list;
  }

  /* ── 渲染：侧栏 ───────────────────────────────────────────────────── */
  function renderSidebar(visibleKeys) {
    var aside = $('#sidebar');

    /* 头像：有照片则渲染圆形头像；未设置时不渲染占位块 */
    var avatarSrc = profile.avatar;
    if (avatarSrc) {
      var img = el('img', {
        class: 'avatar',
        src: avatarSrc,
        alt: profile.name ? profile.name : 'Avatar',
        loading: 'lazy',
        width: '148',
        height: '148',
      });
      img.addEventListener('error', function () {
        var fallback = el('div', {
          class: 'avatar',
          style: 'display:grid;place-items:center;font-size:2.2rem;font-weight:600;color:var(--text-mute)',
          text: (profile.name || '?').trim().charAt(0).toUpperCase(),
        });
        img.replaceWith(fallback);
      });
      aside.appendChild(img);
    }

    var body = el('div', { class: 'sidebar__body' }, [
      el('h1', { class: 'sidebar__name', text: profile.name || '' }),
      profile.nameAlt ? el('div', { class: 'sidebar__name-alt', lang: 'zh-CN', text: profile.nameAlt }) : null,
      profile.title ? el('div', { class: 'sidebar__title', text: profile.title }) : null,
    ]);

    if (profile.affiliations && profile.affiliations.length) {
      var affs = el('ul', { class: 'sidebar__affs' });
      profile.affiliations.forEach(function (aff) {
        var line = aff.href
          ? el('a', Object.assign({ href: aff.href, html: aff.text || '' }, externalAttrs(aff.href)))
          : null;
        affs.appendChild(el('li', {}, [line || (aff.text || '')]));
      });
      body.appendChild(affs);
    }

    if (profile.links && profile.links.length) {
      var links = el('div', { class: 'sidebar__links' });
      profile.links.forEach(function (link) {
        var attrs = Object.assign({
          class: 'sidebar__link',
          href: link.href || '#',
          title: link.label || '',
        }, externalAttrs(link.href));
        links.appendChild(el('a', attrs, [
          el('span', { class: 'sidebar__link-icon' }, [icon(link.icon || 'i-link')]),
          el('span', { class: 'sidebar__link-text', text: link.label || '' }),
        ]));
      });
      body.appendChild(links);
    }

    aside.appendChild(body);

    /* 导航：根据实际显示的模块自动生成 */
    if (profile.nav !== false && visibleKeys.length) {
      var nav = el('nav', { class: 'sidebar__nav', 'aria-label': '页面导航' });
      visibleKeys.forEach(function (key) {
        nav.appendChild(el('a', {
          class: 'nav-link',
          href: '#' + key,
          'data-target': key,
          text: sections[key].title || key,
        }));
      });
      aside.appendChild(nav);
    }
  }

  /* ── 渲染：正文 ───────────────────────────────────────────────────── */
  function renderMain(visibleKeys) {
    var main = $('#main');

    visibleKeys.forEach(function (key) {
      var data = sections[key];
      var render = RENDERERS[key];
      var body;

      if (render) {
        body = render(data);
      } else {
        /* 未知模块的兜底：把字符串数组当段落输出 */
        body = el('div', { class: 'section--fallback' });
        var src = data.items || data.paragraphs || [];
        if (typeof src === 'string') src = [src];
        src.forEach(function (item) {
          body.appendChild(el('p', { html: typeof item === 'string' ? item : (item.html || item.title || '') }));
        });
      }

      var head = el('div', { class: 'section__head' }, [
        el('h2', { class: 'section__title' }, [
          data.icon ? el('span', { class: 'section__title-icon' }, [icon(data.icon)]) : null,
          el('span', { class: 'section__title-text', text: data.title || key }),
        ]),
      ]);

      /* 一句话总览单独成行，放在标题下方（挤在标题右边会把它压成两行） */
      var lead = data.lead ? el('p', { class: 'section__lead', html: data.lead }) : null;

      main.appendChild(el('section', { class: 'section', id: key },
        lead ? [head, lead, body] : [head, body]));
    });
  }

  /* ── 主题 ─────────────────────────────────────────────────────────── */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var btn = $('.theme-toggle');
    if (btn) {
      btn.innerHTML = '';
      btn.appendChild(icon(theme === 'dark' ? 'i-sun' : 'i-moon'));
      btn.setAttribute('aria-label', theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
    }
    try { localStorage.setItem('theme', theme); } catch (e) {}
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem('theme'); } catch (e) {}
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = saved || (prefersDark ? 'dark' : 'light');

    var btn = el('button', { class: 'theme-toggle', type: 'button' });
    btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
    document.body.appendChild(btn);
    applyTheme(theme);
  }

  /* ── 滚动：高亮当前导航 + 返回顶部 ───────────────────────────────── */
  function initScroll() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('data-target')); });
    var toTop = $('#to-top');
    var visible = new Set();

    function setActive(index) {
      links.forEach(function (a, i) {
        var on = i === index;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }

    /** 处在视口上方判定带里的模块，取 DOM 顺序最靠前的那个 */
    function pickActive() {
      for (var i = 0; i < targets.length; i++) {
        if (targets[i] && visible.has(targets[i].id)) return i;
      }
      /* 都已滚过去（比如页面底部）：取最后一个已越过的模块 */
      var fallback = -1;
      for (var j = 0; j < targets.length; j++) {
        if (targets[j] && targets[j].getBoundingClientRect().top <= 140) fallback = j;
      }
      return fallback;
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        });
        setActive(pickActive());
      }, {
        /* 只关心视口顶部往下的一小条带：哪个模块占了它，哪个就是“当前” */
        rootMargin: '-88px 0px -68% 0px',
        threshold: 0,
      });

      targets.forEach(function (node) { if (node) observer.observe(node); });
    } else {
      var ticking = false;
      window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          ticking = false;
          setActive(pickActive());
        });
      }, { passive: true });
    }

    /* 返回顶部按钮：只在滚过一屏后出现 */
    if (toTop) {
      var toggleTop = function () { toTop.hidden = window.scrollY < 400; };
      window.addEventListener('scroll', toggleTop, { passive: true });
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      toggleTop();
    }
  }

  /* ── 启动 ─────────────────────────────────────────────────────────── */
  function init() {
    /* 应用站点级配置 */
    if (site.title) {
      document.title = site.title;
      var ogTitle = $('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', site.title);
    }
    if (site.description) {
      var meta = $('meta[name="description"]') || el('meta', { name: 'description' });
      meta.setAttribute('content', site.description);
      if (!meta.parentNode) document.head.appendChild(meta);
      var ogDesc = $('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', site.description);
    }
    var root = document.documentElement.style;
    if (site.accent) root.setProperty('--accent-light', site.accent);
    if (site.accentDark) root.setProperty('--accent-dark', site.accentDark);
    if (site.width) root.setProperty('--page-w', site.width + 'px');

    /* 选出有内容的模块（顺序 = data.js 里的书写顺序） */
    var visibleKeys = Object.keys(sections).filter(function (key) {
      /* research 被嵌进 about 时，不再单独成节 */
      if (key === 'research' && sections.about && sections.about.embedResearch) return false;
      return hasContent(sections[key]);
    });

    renderSidebar(visibleKeys);
    renderMain(visibleKeys);

    var footer = $('#footer');
    if (footer) footer.textContent = site.footer || '';

    initTheme();
    initScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
