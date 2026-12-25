(() => {
  'use strict';

  const root = document.documentElement;
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const get = key => { try { return localStorage.getItem('kx.' + key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem('kx.' + key, value); } catch {} };
  const query = new URLSearchParams(location.search);
  const language = one('#language');
  const appearance = one('#appearance');
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const navigation = one('#navigation');
  const menu = one('#toggle-nav');
  const dedupe = one('#dedupe');
  const policyButtons = all('[data-policy]');
  const copy = all('[data-zh]').map(node => [node, node.textContent]);
  const labels = all('[data-label]').map(node => [node, node.getAttribute('aria-label')]);
  const alts = all('[data-alt]').map(node => [node, node.alt]);
  const title = document.title;
  const description = one('meta[name="description"]');
  const originalDescription = description.content;
  const supported = value => ['en', 'zh'].includes(value);
  const pref = get('lang');
  let lang = supported(query.get('lang')) ? query.get('lang') : supported(pref) ? pref
    : navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  let policy = 'retry';

  function dark() {
    return root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;
  }

  function showTheme() {
    const active = dark();
    appearance.setAttribute('aria-pressed', String(active));
    appearance.querySelector('use').setAttribute('href', active ? '#sun' : '#moon');
    one('meta[name="theme-color"]').content = active ? '#10162a' : '#fbfbff';
  }

  function setMenu(open) {
    navigation.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
  }

  // Replayed delivery counts from AckDrop's synthetic before/after runs.
  // Only the request strategy supplies an idempotency key on both attempts.
  const runs = {
    basic:   { retry: [1, 2], stop: [0, 1], request: [1, 1] },
    ignored: { retry: [1, 2], stop: [0, 1], request: [1, 2] }
  };
  const takeaway = {
    retry: ['If the first email arrived but its receipt got lost, a plain retry sends a second copy.',
            '如果第一封已经送达，只是回执丢了，直接重试就会多发一封。'],
    stop: ['Stopping avoids duplicates, but a lost request leaves the inbox empty. Neither scenario returns a receipt.',
           '停止可以避免重复，但如果请求丢失，收件箱就会是空的。两种情况下都拿不到回执。'],
    request: ['Both attempts use the same ID. The server recognizes a repeated send and returns the original receipt.',
              '两次发送使用同一个请求 ID。服务端能识别重复请求，返回原来的回执。'],
    ignored: ['The server ignores the ID. If the first send succeeded, the second attempt delivers another copy.',
              '服务端忽略请求 ID。只要第一次发送成功，第二次就会重复投递。']
  };
  const envelope = one('.letters svg').cloneNode(true);

  function replay() {
    const scenario = dedupe.checked ? 'basic' : 'ignored';
    const counts = runs[scenario][policy];
    policyButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.policy === policy)));
    all('.inbox').forEach((row, index) => {
      const count = counts[index];
      row.querySelector('.letters').replaceChildren(...Array.from({length: count}, () => envelope.cloneNode(true)));
      row.querySelector('b').textContent = lang === 'zh' ? count + ' 封' : count + (count === 1 ? ' email' : ' emails');
    });
    const explanation = policy === 'request' && !dedupe.checked ? 'ignored' : policy;
    one('#insight').textContent = takeaway[explanation][lang === 'zh' ? 1 : 0];
    one('#replay').href = 'https://kx-36.github.io/ackdrop/?' + new URLSearchParams({lang, case: scenario, policy});
  }

  function localize() {
    const chinese = lang === 'zh';
    root.lang = chinese ? 'zh-CN' : 'en';
    document.title = chinese ? 'Kunxu Chen — AI 应用工程师' : title;
    description.content = chinese ? 'Kunxu Chen 的个人主页。逐题比较 AI 评测、重放流式响应，在模拟收件箱里测试智能体重试策略。' : originalDescription;
    copy.forEach(([node, english]) => { node.textContent = chinese ? node.dataset.zh : english; });
    labels.forEach(([node, english]) => node.setAttribute('aria-label', chinese ? node.dataset.label : english));
    alts.forEach(([node, english]) => { node.alt = chinese ? node.dataset.alt : english; });
    language.lang = chinese ? 'en' : 'zh-CN';
    all('a[data-demo]').forEach(link => {
      const target = new URL(link.href);
      target.searchParams.set('lang', lang);
      link.href = target.href;
    });
    replay();
  }

  language.addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    save('lang', lang);
    localize();
    const next = new URL(location.href);
    next.searchParams.set('lang', lang);
    try { history.replaceState(null, '', next); } catch {}
  });
  appearance.addEventListener('click', () => {
    root.dataset.theme = dark() ? 'light' : 'dark';
    save('appearance', root.dataset.theme);
    showTheme();
  });
  systemDark.addEventListener('change', showTheme);
  policyButtons.forEach(button => button.addEventListener('click', () => {
    policy = button.dataset.policy;
    replay();
  }));
  dedupe.addEventListener('change', replay);
  menu.addEventListener('click', () => {
    const open = !navigation.classList.contains('open');
    setMenu(open);
    if (open) navigation.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navigation.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', e => {
    if (!navigation.contains(e.target) && !menu.contains(e.target)) setMenu(false);
  });
  matchMedia('(max-width:730px)').addEventListener('change', () => setMenu(false));
  showTheme();
  localize();
  root.classList.add('ready');
})();
