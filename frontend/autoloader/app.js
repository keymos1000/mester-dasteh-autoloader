// Presentation only: runs through the standalone builder's awaited --js hook.
// Keep the actual console, payloads and exploit in this document.
(function () {
  'use strict';
  var output = document.getElementById('console');
  if (!output || document.getElementById('loader')) return;

  function element(tag, id, parent, text) {
    var node = document.createElement(tag);
    node.id = id;
    if (text) node.textContent = text;
    parent.appendChild(node);
    return node;
  }

  var loader = element('main', 'loader', document.body);
  var brand = element('header', 'brandHeader', loader);
  element('div', 'brandMark', brand, 'م');
  var brandText = element('div', 'brandText', brand);
  element('div', 'brandName', brandText, 'مستر دسته');
  element('div', 'brandSubtitle', brandText, 'سامانه اجرای Payload پلی‌استیشن ۵');
  var wrapper = element('div', 'logWrapper', loader);
  wrapper.appendChild(output);
  var progress = element('div', 'progressContainer', loader);
  progress.setAttribute('role', 'progressbar');
  progress.setAttribute('aria-valuemin', '0');
  progress.setAttribute('aria-valuemax', '100');
  var bar = element('div', 'progressBar', progress);
  var label = element('div', 'progressLabel', progress);
  var config = window.WKAL_PAGE || {};
  var displayVersion = '1.2.1';
  document.title = 'مستر دسته | نسخه ' + displayVersion;
  var footer = element('div', 'footer', document.body);
  element('div', 'buildInfo', footer, 'مستر دسته | نسخه ' + displayVersion);
  element('div', 'sourceInfo', footer, 'ساخت و توسعه: مستر دسته');
  element('div', 'sourceInfo', footer, 'طراحی و ساخت توسط کیارش مسلم (09154744644)');

  var percent = 0;
  var finished = false;
  var sent = false;
  function update(next, message, state) {
    percent = Math.max(percent, next);
    bar.style.width = percent + '%';
    label.textContent = message;
    progress.setAttribute('aria-valuenow', String(percent));
    progress.setAttribute('aria-valuetext', message);
    progress.setAttribute('data-state', state || 'running');
  }
  update(0, 'در حال شروع WebKit...');

  function readLine(line) {
    var text = line.textContent || '';
    var error = /(?:^|\s)log-(?:error|minus)(?:\s|$)/.test(line.className);
    var summary = /queue finished: \d+\/\d+ completed, (\d+) failed/.exec(text);
    if (summary) {
      finished = true;
      if (Number(summary[1]) !== 0) update(percent, 'بارگذاری ناموفق بود؛ گزارش را بررسی کنید.', 'error');
      else update(100, sent ? 'بارگذاری با موفقیت تمام شد.' : 'اجرای Payloadها تمام شد.', 'done');
      return;
    }
    if (/queue stopped:/.test(text)) {
      finished = true;
      if (error) update(percent, 'عملیات متوقف شد؛ گزارش را بررسی کنید.', 'error');
      else if (/ELF loader is already accepting connections/.test(text))
        update(100, 'لودر ELF از قبل فعال است.', 'done');
      else update(percent, 'عملیات متوقف شد؛ گزارش را بررسی کنید.', 'stopped');
      return;
    }
    if (error) {
      update(percent, 'خطایی رخ داد؛ گزارش را بررسی کنید.', 'error');
      return;
    }
    if (finished) return;
    if (/Autoload: sent \d+ bytes/.test(text)) {
      sent = true;
      update(98, 'در حال پایان بارگذاری...');
    } else if (/Staging and sending|Autoload: staging/i.test(text)) update(95, 'در حال بارگذاری Payload...');
    else if (/Wobkot Relapse completed|Created bin thread|kernel exploit complete, we are root/i.test(text)) update(90, 'لودر ELF آماده است...');
    else if (/Achieved jailbreak|ps9_stage4.*PASS/i.test(text)) update(80, 'دسترسی‌های لازم آماده شد...');
    else if (/Achieved (?:unrestricted kernel RW|kernel ARW)|ps8_stage3.*PASS/i.test(text)) update(65, 'دسترسی خواندن و نوشتن Kernel آماده شد...');
    else if (/Wobkot Relapse|===RELAPSE===|kernel exploit starting/i.test(text)) update(40, 'در حال اجرای Exploit کرنل...');
    else if (/Wobkot userland ready|Achieved ROP/i.test(text)) update(30, 'WebKit آماده است...');
    else if (/Achieved ARW/i.test(text)) update(20, 'در حال آماده‌سازی WebKit...');
    else if (/Starting Wobkot userland/i.test(text)) update(10, 'در حال شروع WebKit...');
    else {
      var stage = /\bSTAGE\s*([0-5])\b/i.exec(text);
      if (stage) update(40 + Number(stage[1]) * 10, 'در حال اجرای Exploit کرنل...');
    }
  }

  // Observe the native log instead of replacing writeLog or the module APIs.
  // Process only changed lines, including in-place stage updates.
  var observer = new MutationObserver(function (records) {
    var changed = [];
    function remember(node) {
      if (node.nodeType !== 1) node = node.parentNode;
      while (node && node.parentNode !== output) node = node.parentNode;
      if (node && changed.indexOf(node) < 0) changed.push(node);
    }
    records.forEach(function (record) {
      if (record.target === output) {
        for (var i = 0; i < record.addedNodes.length; i++) remember(record.addedNodes[i]);
      } else remember(record.target);
    });
    changed.forEach(readLine);
    while (output.children.length > 80) output.removeChild(output.firstElementChild);
    wrapper.scrollTop = wrapper.scrollHeight;
  });
  observer.observe(output, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
}());

/* Mester Dasteh - visual file manager panel */
(function () {
  'use strict';

  if (document.getElementById('mesterFilePanel')) return;

  var files = [
    'kstuff-ng_v1.04.elf',
    'ps5-web-file-manager_v1.16.elf',
    'nanoDNS_0.4.elf',
    'ShadowMountPlus_1.7beta12.elf',
    'elfldr_v0.28.elf',
    'ProsperoMgr.elf'
  ];

  var optionalFiles = [
    'Lapy-JB-Daemon_v1.2.elf',
    'RushTeam-patch luncher 4.elf',
    'kstuff-lite_v1.11.elf',
    'onionHEN_v1.0.0-beta4.elf'
  ];

  var panel = document.createElement('section');
  panel.id = 'mesterFilePanel';
  panel.innerHTML =
    '<h2>مدیریت فایل‌ها | مستر دسته</h2>' +
    '<p>فهرست فایل‌های موجود</p>' +
    '<div id="mesterMainFiles"></div>' +
    '<button type="button" id="mesterOptionalToggle">نمایش فایل‌های اختیاری</button>' +
    '<div id="mesterOptionalFiles" hidden></div>';

  var style = document.createElement('style');
  style.textContent =
    '#mesterFilePanel{width:82%;max-width:1220px;margin:24px auto 120px;padding:14px;box-sizing:border-box;background:#101010;border:1px solid #e50914;border-radius:12px;color:#eee;text-align:right;font-family:Arial,sans-serif;direction:rtl}' +
    '#mesterFilePanel h2{margin:0 0 8px;color:#ff3038;font-size:1.1rem}' +
    '#mesterFilePanel p{color:#aaa;font-size:.85rem}' +
    '#mesterFilePanel .mester-file{padding:9px;margin:6px 0;background:#1a1a1a;border-right:3px solid #e50914;border-radius:5px;font-size:.85rem;overflow-wrap:anywhere}' +
    '#mesterOptionalToggle{margin-top:12px;padding:10px 14px;background:#e50914;color:white;border:0;border-radius:6px;font-size:.9rem}' +
    '#mesterOptionalFiles{margin-top:8px}' +
    '@media(max-width:600px){#mesterFilePanel{width:92%;margin-bottom:100px}}';

  function addRows(target, names) {
    names.forEach(function (name) {
      var row = document.createElement('div');
      row.className = 'mester-file';
      row.textContent = name;
      target.appendChild(row);
    });
  }

  addRows(panel.querySelector('#mesterMainFiles'), files);
  addRows(panel.querySelector('#mesterOptionalFiles'), optionalFiles);

  panel.querySelector('#mesterOptionalToggle').addEventListener('click', function () {
    var optional = panel.querySelector('#mesterOptionalFiles');
    optional.hidden = !optional.hidden;
    this.textContent = optional.hidden
      ? 'نمایش فایل‌های اختیاری'
      : 'بستن فایل‌های اختیاری';
  });

  document.head.appendChild(style);
  document.body.appendChild(panel);
}());
