// Регистрация, билет и «позвать друга». Работает отдельно от 3D: если 3D не загрузится, форма всё равно работает.
// Тот же Apps Script и те же поля, что на прошлой версии сайта.
{
const CFG = { site: 'https://goteenskz.github.io/', script: 'https://script.google.com/macros/s/AKfycbwXDMZNtOSqDnRvuBYA8A2hzD4wOhaAL_mF0_hW0zrIeQug0oQK56w-UyrZ7sE2tWPiCw/exec' };
const T0 = Date.now();
const TXT = 'Го со мной на Xmas Party от Go Teens! 9 января в 17:00, Брусиловского 16.';
const $ = id => document.getElementById(id);
const store = { get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch (e) {} } };

// если браузер показал старую копию сайта, перезагружаем на свежую
const BUILD = '1798321711';
try {
  fetch('version.txt?' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(v => {
    v = v.trim(); let k = ''; try { k = sessionStorage.getItem('gt_up') || '' } catch (e) {}
    if (/^\d+$/.test(v) && v !== BUILD && k !== v && location.search.indexOf('u=' + v) < 0) {
      try { sessionStorage.setItem('gt_up', v) } catch (e) {}
      location.replace(location.pathname + '?u=' + v + location.hash);
    }
  }).catch(() => {});
} catch (e) {}

window.addEventListener('error', e => { const m = $('fm'); if (m && !m.textContent && /form\.js/.test(e.filename || '')) { m.className = 'msg err'; m.textContent = 'Ошибка на странице: ' + (e.message || 'неизвестная') + '. Открой сайт в Safari или Chrome' } });

// стрелка «листай вниз»: прячется в самом низу и пока человек заполняет форму
{
  const d = $('down'); let typing = false;
  let raf = 0, hid = null;
  const calc = () => { raf = 0; const h = scrollY + innerHeight >= document.documentElement.scrollHeight - 60 || typing; if (h !== hid) { hid = h; d.classList.toggle('hide', h) } };
  const upd = () => { if (!raf) raf = requestAnimationFrame(calc) };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  d.addEventListener('click', () => scrollBy({ top: innerHeight * 0.85, behavior: 'smooth' }));
  $('f').addEventListener('focusin', () => { typing = true; upd() });
  $('f').addEventListener('focusout', () => { typing = false; upd() });
}

// поделиться
const url = CFG.site;
$('wa').href = 'https://wa.me/?text=' + encodeURIComponent(TXT + ' ' + url);
$('tg').href = 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(TXT);
let tt; const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3500) };
const copy = async () => {
  const v = TXT + ' ' + url;
  try { await navigator.clipboard.writeText(v) } catch (e) {
    const a = document.createElement('textarea'); a.value = v; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select();
    let ok = false; try { ok = document.execCommand('copy') } catch (_) {} a.remove();
    if (!ok) { toast('Скопируй ссылку: ' + url); return }
  }
  toast('Ссылка скопирована, вставь её в чат другу');
};
const doShare = async () => { if (navigator.share) { try { await navigator.share({ title: 'Xmas Party Go Teens', text: TXT, url }); return } catch (e) { if (e.name === 'AbortError') return } } copy() };
$('cp').addEventListener('click', copy); $('shr').addEventListener('click', doShare);

// маска телефона
const sel = $('fa'), ph = $('fp'); let pm = null;
if (window.IMask) {
  pm = IMask(ph, { mask: '+{7} ({7}00) 000-00-00', lazy: true });
  ph.addEventListener('focus', () => { pm.updateOptions({ lazy: false }); requestAnimationFrame(() => { const n = pm.value.indexOf('_'); if (n > 0) ph.setSelectionRange(n, n) }) });
  ph.addEventListener('blur', () => { if (pm.unmaskedValue.length <= 2) { pm.updateOptions({ lazy: true }); pm.value = '' } });
}
const phoneOk = () => pm ? pm.masked.isComplete : ph.value.replace(/\D/g, '').length >= 11;
// подсказка об ошибке прямо под полем
const feClear = id => { $(id).removeAttribute('aria-invalid'); const e = $('fe-' + id); if (e) e.remove() };
const feShow = (id, text) => {
  const el = $(id); el.setAttribute('aria-invalid', 'true');
  let e = $('fe-' + id); if (!e) { e = document.createElement('small'); e.className = 'fe'; e.id = 'fe-' + id; (id === 'fc' ? el.closest('label') : el).after(e) }
  e.textContent = text.charAt(0).toUpperCase() + text.slice(1);
};
['fn', 'fl', 'fa', 'fp'].forEach(id => $(id).addEventListener(id === 'fa' ? 'change' : 'input', () => feClear(id)));

// билет
const showTicket = name => { $('f').style.display = 'none'; $('tkn').textContent = name; $('tk').classList.add('on'); $('after').classList.add('on') };
const saved = store.get('gt_reg'); if (saved) showTicket(saved);

// проверка имени и фамилии: одно слово, только буквы (кириллица, казахские, латиница), от 2 до 30 символов
const LT = "A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІіЇїЄєҐґ", reW = new RegExp("^[" + LT + "]+(?:[-'’][" + LT + "]+)*$");
const nm = v => { v = v.trim().replace(/\s+/g, ' ').replace(/[’`]/g, "'"); if (v === v.toLowerCase() || v.slice(1) === v.slice(1).toUpperCase()) v = v.toLowerCase(); return v.replace(/(^|[-'])(\S)/g, (m, a, b) => a + b.toUpperCase()) };
const chk = (v, w, acc) => !v ? 'впиши ' + acc : /\s/.test(v) ? w + ' одним словом' + (w === 'имя' ? ', фамилию впиши в соседнее поле' : '') : /\d/.test(v) ? w + ' без цифр' : !reW.test(v) ? w + ' только буквами' : v.replace(/[-']/g, '').length < 2 ? w + ' от 2 букв' : v.length > 30 ? w + ' до 30 символов' : '';
['fn', 'fl'].forEach(id => $(id).addEventListener('blur', () => { const el = $(id); if (el.value.trim()) el.value = nm(el.value) }));

// раскрывающиеся условия согласия
$('fct').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const x = $('fcx'), op = x.hidden; x.hidden = !op; $('fct').setAttribute('aria-expanded', String(op)) });
$('fc').addEventListener('change', () => feClear('fc'));

// отправка
$('f').addEventListener('submit', async e => {
  e.preventDefault(); const m = $('fm');
  try {
    $('fn').value = $('fn').value.trim() ? nm($('fn').value) : ''; $('fl').value = $('fl').value.trim() ? nm($('fl').value) : '';
    const name = $('fn').value, surname = $('fl').value, age = sel.value, phone = ph.value.trim(), instagram = $('fi').value.trim(), friend = $('ff').value.trim();
    const bad = []; const e1 = chk(name, 'имя', 'имя'), e2 = chk(surname, 'фамилия', 'фамилию');
    if (e1) bad.push(['fn', e1]); if (e2) bad.push(['fl', e2]); if (!age) bad.push(['fa', 'выбери возраст']);
    if (!phoneOk()) bad.push(['fp', 'впиши телефон полностью']); if (!$('fc').checked) bad.push(['fc', 'отметь согласие на обработку данных']);
    if (bad.length) { bad.forEach(b => feShow(b[0], b[1])); m.className = 'msg err'; m.textContent = 'Проверь, пожалуйста: ' + bad.map(b => b[1]).join('; '); $(bad[0][0]).focus(); return }
    m.className = 'msg';
    if ($('fw').value) { showTicket(name); return } // ловушка для ботов
    $('fs').disabled = true; m.textContent = 'Отправляем…';
    const body = () => new URLSearchParams({ name, surname, age, phone, instagram, friend, consent: '1', t: String(Math.round((Date.now() - T0) / 1000)) });
    const send = async mode => { const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 15000); try { return await fetch(CFG.script, { method: 'POST', mode, body: body(), signal: ac.signal }) } finally { clearTimeout(to) } };
    const done = () => { store.set('gt_reg', name); showTicket(name); window.dispatchEvent(new Event('gt:reg')); $('tk').scrollIntoView({ behavior: 'smooth', block: 'center' }) };
    const fail = t => { m.className = 'msg err'; m.textContent = t; $('fs').disabled = false };
    let res = null;
    try { res = await send('cors') } catch (err) {
      if (err.name === 'AbortError') { fail('Сервер долго не отвечает. Попробуй ещё раз через минуту'); return }
      try { await new Promise(r => setTimeout(r, 800)); await send('no-cors'); done() } catch (e2) { fail('Не получилось отправить. Проверь интернет или открой сайт в Safari или Chrome') }
      return;
    }
    let j = null; try { j = await res.json() } catch (e) {}
    if (j && j.ok === false) { fail(j.error || 'Не получилось отправить. Попробуй ещё раз'); return }
    if (!res.ok && !j) { fail('Не получилось отправить. Попробуй ещё раз'); return }
    done();
  } catch (err) { m.className = 'msg err'; m.textContent = 'Не получилось отправить (' + (err && err.message || err) + '). Открой сайт в Safari или Chrome и попробуй ещё раз'; $('fs').disabled = false }
});
}

// вопросы: открыт только один ответ
(function(){
  var qs=document.querySelectorAll('.qa .q'), tm;
  for(var i=0;i<qs.length;i++)qs[i].addEventListener('click',function(){
    var li=this.parentNode, open=!li.classList.contains('open'), all=document.querySelectorAll('.qa li.open');
    for(var j=0;j<all.length;j++){all[j].classList.remove('open');all[j].querySelector('.q').setAttribute('aria-expanded','false')}
    if(open){li.classList.add('open');this.setAttribute('aria-expanded','true')}
    clearTimeout(tm);tm=setTimeout(function(){if(window.ScrollTrigger)window.ScrollTrigger.refresh()},700);
  });
})();
