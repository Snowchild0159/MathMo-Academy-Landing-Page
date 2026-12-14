'use strict';

const regions = {
  eg:  { currency: 'EGP', ig: 10000, certificate: 7500, en: 'Egypt', ar: 'مصر' },
  ae:  { currency: 'AED', ig: 750, certificate: 500, en: 'the UAE', ar: 'الإمارات' },
  sa:  { currency: 'SAR', ig: 750, certificate: 500, en: 'Saudi Arabia', ar: 'السعودية' },
  usd: { currency: 'USD', ig: 200, certificate: 150, en: 'International', ar: 'دول أخرى' }
};

const courseNames = {
  ig: { en: 'IGCSE / O Level Maths', ar: 'رياضيات IGCSE و O Level' },
  arabic: { en: 'Sudanese Certificate Maths (Arabic)', ar: 'رياضيات الشهادة السودانية (عربي)' },
  translated: { en: 'Sudanese Certificate Maths (Translated)', ar: 'رياضيات الشهادة السودانية (مترجم)' }
};

// The script lives at the site root, even when the page opens in the ar folder.
// Derive the base once so switching languages keeps the repository path.
const siteRoot = new URL('.', document.currentScript.src);
const query = new URLSearchParams(window.location.search);
const regionNames = new Map([
  ['uae','ae'], ['ksa','sa'], ['egypt','eg'], ['international','usd']
]);
const requested = (query.get('region') || '').toLowerCase();
const regionFromUrl = regionNames.get(requested) || requested;
let currentRegion = Object.hasOwn(regions,regionFromUrl) ? regionFromUrl : 'eg';
let language = document.documentElement.lang;
if (['ar','en'].includes(query.get('lang'))) language = query.get('lang');
const root = document.documentElement;
const header = document.querySelector('header');
const languageButton = document.querySelector('#language');
const menu = document.querySelector('#menu');
const navigation = document.querySelector('#main-nav');
const regionSwitch = document.querySelector('.region-switch');
const tabs = [...regionSwitch.querySelectorAll('[role=tab]')];
const slider = regionSwitch.querySelector('.slider');
const panel = document.querySelector('#fees');
const rows = [...panel.querySelectorAll('.course')];
const announcement = document.querySelector('#price-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const strings = [...document.querySelectorAll('[data-ar], [data-en]')].map(el => ({
  el, en: el.dataset.en ?? el.textContent, ar: el.dataset.ar ?? el.textContent
}));
const labelStrings = [...document.querySelectorAll('[data-label-ar], [data-label-en]')].map(el => ({
  el, en: el.dataset.labelEn ?? el.getAttribute('aria-label'), ar: el.dataset.labelAr ?? el.getAttribute('aria-label')
}));
const titles = {
  en: 'MathMo Academy | IGCSE, O Level & Sudanese Certificate Maths',
  ar: 'ماثمو أكاديمي | رياضيات الشهادة السودانية و IGCSE و O Level'
};
const formatFee = number => number.toLocaleString('en-US');
const whatsapp = message => 'https://wa.me/201129487598?text=' + encodeURIComponent(message);

// Only write the selected options. Keep campaign codes and the current anchor intact.
function updateAddress() {
  if (window.location.protocol === 'file:') return;
  const url = new URL(window.location.href);
  url.searchParams.set('region',currentRegion);
  url.searchParams.delete('lang');
  url.pathname = new URL(language === 'ar' ? 'ar/' : './', siteRoot).pathname;
  window.history.replaceState(null,'',url);
}

function bookingMessage(course, courseFee) {
  const name = courseNames[course][language];
  const region = regions[currentRegion];
  if (language === 'ar') {
    const where = currentRegion === 'usd' ? 'بالدولار' : 'في ' + region.ar;
    return 'السلام عليكم ماثمو! ممكن أحجز أول حصة مجانية في كورس ' + name +
      '؟ شفت إن رسوم الكورس ' + where + ' هي ' + courseFee + '. ممكن ترسلوا لي موعد الحصة الجاية؟';
  }
  const where = currentRegion === 'usd' ? 'international' : 'for ' + region.en;
  return 'Hi MathMo! I’d like to book my free first lesson for ' + name + '. I saw the ' +
    (currentRegion === 'usd' ? where + ' course fee' : 'course fee ' + where) + ' is ' +
    courseFee + '. When is the next class?';
}

function moveSlider(animate = false) {
  const selected = tabs.find(tab => tab.id === currentRegion);
  regionSwitch.classList.toggle('animate', animate);
  slider.style.width = selected.offsetWidth + 'px';
  slider.style.transform = 'translateX(' + selected.offsetLeft + 'px)';
  regionSwitch.classList.add('ready');
}

function renderFees(animate = false) {
  const region = regions[currentRegion];
  for (const tab of tabs) {
    const active = tab.id === currentRegion;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  }
  panel.setAttribute('aria-labelledby',currentRegion);
  const fees = [];
  for (const row of rows) {
    const link = row.querySelector('.book');
    const course = link.dataset.chat;
    const price = row.querySelector('.price');
    const fee = formatFee(course === 'ig' ? region.ig : region.certificate);
    price.querySelector('span').textContent = region.currency;
    price.querySelector('strong').textContent = fee;
    const total = region.currency + ' ' + fee;
    link.href = whatsapp(bookingMessage(course,total));
    link.setAttribute('aria-label',link.textContent.trim() + ' — ' + courseNames[course][language]);
    fees.push(courseNames[course][language] + ' ' + total);
    if (animate && !reducedMotion.matches && price.animate) {
      for (const animation of price.getAnimations()) animation.cancel();
      price.animate(
        [{opacity:.18,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:290,easing:'cubic-bezier(.22,.7,.33,1)'}
      );
    }
  }
  if (animate) announcement.textContent = fees.join(' • ');
  moveSlider(animate);
}

function selectRegion(key) {
  if (currentRegion === key) return;
  currentRegion = key;
  renderFees(true);
  updateAddress();
}

function renderLanguage() {
  const ar = language === 'ar';
  root.lang = language;
  root.dir = ar ? 'rtl' : 'ltr';
  document.title = titles[language];
  for (const item of strings) item.el.textContent = item[language];
  for (const item of labelStrings) item.el.setAttribute('aria-label',item[language]);
  languageButton.querySelector('span').lang = ar ? 'en' : 'ar';
  document.querySelector('.portrait').alt = ar ? 'الأستاذ منذر عمر' : 'Mr. Monzer Omer';
  document.querySelector('[data-chat=trial]').href = whatsapp(ar
    ? 'السلام عليكم ماثمو! ممكن أحجز أول حصة رياضيات مجانية؟ متين أقرب موعد؟'
    : 'Hi MathMo! I’d like to book my free first maths lesson. Could you send me the class times?');
  document.querySelector('[data-chat=contact]').href = whatsapp(ar
    ? 'السلام عليكم ماثمو! ممكن أعرف تفاصيل كورسات الرياضيات؟'
    : 'Hi MathMo! I have a question about your maths courses.');
  renderFees();
}

function setMenu(open) {
  navigation.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}

for (const tab of tabs) {
  tab.addEventListener('click', () => selectRegion(tab.id));
  tab.addEventListener('keydown', event => {
    const order = language === 'ar' ? -1 : 1;
    const index = tabs.indexOf(tab);
    let next;
    switch (event.key) {
      case 'ArrowRight': next = index + order; break;
      case 'ArrowLeft': next = index - order; break;
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    const focus = tabs[(next + tabs.length) % tabs.length];
    focus.focus({preventScroll:true});
    selectRegion(focus.id);
  });
}
languageButton.addEventListener('click', () => {
  language = language === 'ar' ? 'en' : 'ar';
  setMenu(false);
  renderLanguage();
  updateAddress();
});
menu.addEventListener('click',() => {
  const opening = !navigation.classList.contains('open');
  setMenu(opening);
  if (opening) navigation.querySelector('a').focus({preventScroll:true});
});
header.addEventListener('click',event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout',event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
window.matchMedia('(min-width: 768px)').addEventListener('change',() => setMenu(false));
renderLanguage();
window.addEventListener('resize',() => moveSlider());
document.fonts.ready.then(() => moveSlider());
if ('ResizeObserver' in window) {
  const fitTabs = new ResizeObserver(() => moveSlider());
  fitTabs.observe(regionSwitch);
}
