const motion = matchMedia('(prefers-reduced-motion: reduce)');
const translations = [...document.querySelectorAll('[data-tr]')].map(element => [element, element.textContent]);
const languageButton = document.querySelector('#lang');
const localized = (english, turkish) => document.documentElement.lang === 'tr' ? turkish : english;

function setLanguage(language) {
  document.documentElement.lang = language;
  translations.forEach(([element, english]) => {
    element.textContent = localized(english, element.dataset.tr);
  });
  document.querySelectorAll('[data-label-tr]').forEach(element => {
    element.dataset.labelEn ??= element.getAttribute('aria-label');
    element.setAttribute('aria-label', localized(element.dataset.labelEn, element.dataset.labelTr));
  });
  if (languageButton) {
    languageButton.textContent = localized('TR', 'EN');
    languageButton.setAttribute('aria-label', localized('Türkçeye geç', 'Switch to English'));
  }
  document.dispatchEvent(new Event('languagechange'));
}

let language = 'en';
try { if (localStorage.getItem('ssk-lang') === 'tr') language = 'tr'; } catch {}
setLanguage(language);
languageButton?.addEventListener('click', () => {
  language = localized('tr', 'en');
  try { localStorage.setItem('ssk-lang', language); } catch {}
  setLanguage(language);
});

function animateOnce(element, className, duration) {
  if (element.classList.contains(className)) return;
  element.classList.add(className);
  setTimeout(() => element.classList.remove(className), duration);
}

function animateInteraction(element, className, duration, activateOnClick = false) {
  const play = () => animateOnce(element, className, duration);
  element.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') play();
  });
  element.addEventListener('focusin', play);
  if (activateOnClick) element.addEventListener('click', play);
}
document.querySelectorAll('.brand').forEach(element => animateInteraction(element, 'is-blinking', 400));
document.querySelectorAll('.greet').forEach(element => animateInteraction(element, 'is-greeting', 1550, true));
document.querySelectorAll('.area').forEach(element => animateInteraction(element, 'is-active', 1000, true));

const header = document.querySelector('header');
const progress = document.querySelector('.reading-progress');
if (progress) {
  const links = [...document.querySelectorAll('nav a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  let frame;
  function updateReading() {
    const headerHeight = header.offsetHeight;
    document.documentElement.style.setProperty('--header-offset', (headerHeight + 12) + 'px');
    const end = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (end > 0 ? Math.max(0, Math.min(1, scrollY / end)) : 0) + ')';
    const reached = sections.filter(section => section.getBoundingClientRect().top <= headerHeight + 24);
    const active = end > 0 && scrollY >= end - 2 ? sections.at(-1) : reached.at(-1);
    links.forEach(link => {
      if (link.hash === '#' + active?.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleReading() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(updateReading);
  }
  addEventListener('scroll', scheduleReading, { passive: true });
  new ResizeObserver(scheduleReading).observe(document.body);
  new ResizeObserver(scheduleReading).observe(header);
  updateReading();
}

function configureGallery(gallery) {
  const tabs = [...gallery.querySelectorAll('[data-category]')];
  const decks = [...gallery.querySelectorAll('[data-deck], .album-frame')];
  const thumbnails = gallery.querySelector('.corner-thumbs');
  const toggle = gallery.querySelector('.auto-toggle');
  const counter = gallery.querySelector('.counter');
  const announcement = gallery.querySelector('.gallery-status');
  let deck = decks[0];
  let slides;
  let index = 0;
  let paused = false;
  let visible = false;
  let hovered = false;
  let timer;

  const title = slide => slide.querySelector('strong').textContent;

  function restart() {
    clearTimeout(timer);
    if (paused || !visible || hovered || gallery.contains(document.activeElement) || document.hidden || motion.matches) return;
    timer = setTimeout(() => show(index + 1), tabs.length ? 8500 : 7000);
  }

  function updateLabels() {
    toggle.textContent = paused ? '▶' : 'Ⅱ';
    toggle.disabled = motion.matches;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.setAttribute('aria-label', motion.matches
      ? localized('Autoplay disabled by reduced motion', 'Hareket azaltma ayarı nedeniyle otomatik geçiş kapalı')
      : localized('Pause slideshow', 'Slayt gösterisini duraklat'));
    [...thumbnails.children].forEach((button, position) => button.setAttribute('aria-label', title(slides[position])));
  }

  function show(position, announce = false) {
    index = (position + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => { slide.hidden = slideIndex !== index; });
    const current = slides[index];
    if (tabs.length) {
      const picture = current.querySelector('.corner-image');
      const url = picture.querySelector('img').getAttribute('src');
      picture.style.setProperty('--art', 'url("' + url + '")');
    }
    counter.textContent = (index + 1) + ' / ' + slides.length;
    [...thumbnails.children].forEach((button, slideIndex) => {
      if (slideIndex === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    if (announce) announcement.textContent = title(current) + ', ' + counter.textContent;
    restart();
  }

  function selectDeck(selected, announce = false) {
    deck = selected;
    decks.forEach(item => { item.hidden = item !== deck; });
    slides = [...deck.querySelectorAll('.corner-slide')];
    thumbnails.replaceChildren(...slides.map((slide, position) => {
      const button = document.createElement('button');
      const image = slide.querySelector('img').cloneNode();
      image.alt = '';
      button.type = 'button';
      button.append(image);
      button.addEventListener('click', () => show(position, true));
      return button;
    }));
    updateLabels();
    show(0, announce);
  }

  gallery.querySelector('.prev').addEventListener('click', () => show(index - 1, true));
  gallery.querySelector('.next').addEventListener('click', () => show(index + 1, true));
  toggle.addEventListener('click', () => {
    paused = !paused;
    updateLabels();
    announcement.textContent = paused ? localized('Slideshow paused', 'Slayt gösterisi duraklatıldı')
      : localized('Slideshow will resume when you leave the gallery controls', 'Galeri kontrollerinden ayrıldığınızda gösteri devam edecek');
    restart();
  });
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(button => button.setAttribute('aria-pressed', String(button === tab)));
    selectDeck(decks.find(item => item.dataset.deck === tab.dataset.category), true);
  }));
  gallery.addEventListener('pointerenter', event => { hovered = event.pointerType === 'mouse'; restart(); });
  gallery.addEventListener('pointerleave', () => { hovered = false; restart(); });
  gallery.addEventListener('focusin', restart);
  gallery.addEventListener('focusout', () => setTimeout(restart, 0));
  document.addEventListener('visibilitychange', restart);
  document.addEventListener('languagechange', updateLabels);
  motion.addEventListener('change', () => { updateLabels(); restart(); });
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.35;
    restart();
  }, { threshold: [0, 0.35] }).observe(gallery);
  selectDeck(deck);
}

document.querySelectorAll('[data-gallery]').forEach(configureGallery);

const copyButton = document.querySelector('#copy-email');
if (copyButton) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    const email = document.querySelector('#email-address');
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      status.textContent = localized('Email address copied.', 'E-posta adresi kopyalandı.');
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(email);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = localized('Address selected. Copy it using your browser or keyboard.', 'Adres seçildi. Tarayıcınızla veya klavyenizle kopyalayabilirsiniz.');
    }
  });
  document.addEventListener('languagechange', () => { document.querySelector('#copy-status').textContent = ''; });
}

document.querySelector('#print-resume')?.addEventListener('click', () => window.print());

const contactForm = document.querySelector('#contact-form');
const endpoint = contactForm?.dataset.endpoint;
if (/^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(endpoint ?? '')) {
  const button = contactForm.querySelector('[type="submit"]');
  const status = document.querySelector('#form-status');
  contactForm.action = endpoint;
  contactForm.hidden = false;
  contactForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = localized('Sending…', 'Gönderiliyor…');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15000)
      });
      if (!response.ok) throw new Error('Submission failed');
      contactForm.reset();
      status.textContent = localized('Your message was accepted.', 'Mesajınız alındı.');
    } catch {
      status.textContent = localized('Your message could not be sent. Try again or use the email link.', 'Mesaj gönderilemedi. Tekrar deneyebilir veya e-posta bağlantısını kullanabilirsiniz.');
    } finally {
      button.disabled = false;
    }
  });
  document.addEventListener('languagechange', () => {
    status.textContent = button.disabled ? localized('Sending…', 'Gönderiliyor…') : '';
  });
}
