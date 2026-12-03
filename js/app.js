/**
 * AUTO CHECK RO — UI & Navigație principală
 */
import { sanitizeVin, validateVin } from './vin-decoder.js';
import { mountLanguageSelector } from './i18n.js';

const RECENT_STORAGE_KEY = 'autocheckro_recent_vins_v1';

export function showToast(message) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

export function getRecentVins() {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRecentVin(entry) {
  if (!entry?.vin) return;
  try {
    const list = getRecentVins().filter((item) => item.vin !== entry.vin);
    list.unshift({
      vin: entry.vin,
      title: entry.title || 'Vehicul verificat',
      year: entry.year || '',
      checkedAt: new Date().toISOString()
    });
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(list.slice(0, 6)));
  } catch {
    // Ignorăm dacă localStorage este blocat
  }
}

function initMobileNav() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('nav-links');
  if (!menuBtn || !navLinks) return;

  menuBtn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('mobile-open');
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  });
}

function initFaq() {
  const items = document.querySelectorAll('.faq-item');
  items.forEach((item) => {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;
    btn.addEventListener('click', () => {
      item.classList.toggle('open');
    });
  });
}

function initVinForm() {
  const form = document.getElementById('vin-search-form');
  const input = document.getElementById('vin-input');
  const counter = document.getElementById('vin-counter');
  const feedback = document.getElementById('vin-feedback');
  if (!form || !input) return;

  const updateState = () => {
    const cleaned = sanitizeVin(input.value);
    if (input.value !== cleaned) {
      input.value = cleaned;
    }
    if (counter) {
      counter.textContent = `${cleaned.length}/17`;
      counter.classList.toggle('ready', cleaned.length === 17 && !/[IOQ]/.test(cleaned));
    }

    input.classList.remove('is-valid', 'is-invalid');
    if (feedback) {
      feedback.className = 'vin-feedback';
      if (!cleaned) {
        feedback.textContent = 'Introdu cele 17 caractere ale seriei de șasiu (VIN).';
        return;
      }
      const check = validateVin(cleaned);
      if (check.valid) {
        input.classList.add('is-valid');
        feedback.classList.add('success');
        feedback.textContent = check.message;
      } else if (/[IOQ]/.test(cleaned)) {
        input.classList.add('is-invalid');
        feedback.classList.add('error');
        feedback.textContent = check.message;
      } else {
        feedback.textContent = `Mai sunt necesare ${17 - cleaned.length} caractere.`;
      }
    }
  };

  input.addEventListener('input', updateState);

  document.querySelectorAll('[data-vin-example]').forEach((chip) => {
    chip.addEventListener('click', () => {
      input.value = chip.getAttribute('data-vin-example') || '';
      updateState();
      input.focus();
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const check = validateVin(input.value);
    if (!check.valid) {
      input.classList.add('is-invalid');
      if (feedback) {
        feedback.className = 'vin-feedback error';
        feedback.textContent = check.message;
      }
      input.focus();
      return;
    }
    window.location.href = `raport.html?vin=${encodeURIComponent(check.vin)}`;
  });

  updateState();
}

function renderRecentSearches() {
  const container = document.getElementById('recent-searches-container');
  const wrapper = document.getElementById('recent-searches-section');
  if (!container || !wrapper) return;

  const items = getRecentVins();
  if (!items.length) {
    wrapper.style.display = 'none';
    return;
  }

  wrapper.style.display = 'block';
  container.innerHTML = '';
  items.forEach((item) => {
    const link = document.createElement('a');
    link.href = `raport.html?vin=${encodeURIComponent(item.vin)}`;
    link.className = 'recent-chip';

    const code = document.createElement('code');
    code.textContent = item.vin;

    const label = document.createElement('span');
    label.textContent = item.year ? `${item.title} (${item.year})` : item.title;

    link.appendChild(code);
    link.appendChild(label);
    container.appendChild(link);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  mountLanguageSelector();
  initMobileNav();
  initFaq();
  initVinForm();
  renderRecentSearches();
});
