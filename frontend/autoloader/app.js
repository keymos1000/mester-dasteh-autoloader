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
  var wrapper = element('div', 'logWrapper', loader);

  var brand = element('header', 'brandHeader', wrapper);
  var brandText = element('div', 'brandText', brand);

  element('div', 'brandName', brandText, 'خونه ی بازی');
  element('div', 'brandEnglish', brandText, 'KHUNE BAZI');
  element('div', 'brandSubtitle', brandText, 'دنیای ابزارها و خدمات گیمینگ');

  var instagramLabel = element('div', '', brandText, 'INSTAGRAM');
  instagramLabel.className = 'brandSectionLabel';

  var instagram = element('a', 'brandInstagram', brandText, '@khune_bazi');
  instagram.href = 'https://www.instagram.com/khune_bazi/';
  instagram.target = '_blank';
  instagram.rel = 'noopener noreferrer';

  var websiteLabel = element('div', '', brandText, 'WEBSITE');
  websiteLabel.className = 'brandSectionLabel';

  var website = element('a', 'brandWebsite', brandText, 'www.khune-bazi.ir');
  website.href = 'https://www.khune-bazi.ir';
  website.target = '_blank';
  website.rel = 'noopener noreferrer';

  var contactLabel = element('div', '', brandText, 'ارتباط با ما');
  contactLabel.className = 'brandSectionLabel';

  element('div', 'brandPhone', brandText, '09154744644');

  var services = element('div', 'brandServices', brandText);
  element('div', 'serviceLine', services, 'تعمیر دسته  |  تعمیر کنسول');
  element('div', 'serviceLine', services, 'نصب هارد اضافه  |  نصب بازی');
  element('div', 'serviceLine', services, 'کپی خور PS4 و PS5');

  wrapper.appendChild(output);
  var progress = element('div', 'progressContainer', loader);
  progress.setAttribute('role', 'progressbar');
  progress.setAttribute('aria-valuemin', '0');
  progress.setAttribute('aria-valuemax', '100');
  var bar = element('div', 'progressBar', progress);
  var label = element('div', 'progressLabel', progress);
  var config = window.WKAL_PAGE || {};
  var displayVersion = '1.2.1';
  document.title = 'خونه ی بازی | نسخه ' + displayVersion;
  var footer = element('div', 'footer', document.body);
  element('div', 'buildInfo', footer, 'خونه ی بازی | نسخه ' + displayVersion);
  element('div', 'sourceInfo', footer, 'ساخت و توسعه: خونه ی بازی');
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
