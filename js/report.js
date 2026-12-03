/**
 * AUTO CHECK RO — Dashboard Complet Raport Istoric Auto (12 Module)
 * Fără date inventate. Fiecare informație afișează sursa și data interogării.
 */
import {
  validateVin,
  parseVinStructure,
  decodeVinFromNhtsa,
  fetchNhtsaRecalls,
  fetchNhtsaComplaints,
  fetchNhtsaSafetyRatings,
  fetchRepresentativeModelPhoto,
  computeRealRiskAssessment,
  analyzeOdometerRecords
} from './vin-decoder.js';
import { saveRecentVin, showToast } from './app.js';
import { t } from './i18n.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function formatDateRo(isoString) {
  try {
    return new Date(isoString).toLocaleString('ro-RO');
  } catch {
    return isoString;
  }
}

function createSourceFooter(sourceText, dateText) {
  const footer = el('div', 'module-source-bar');
  footer.innerHTML = `<span><strong>Sursă:</strong> ${sourceText}</span><span><strong>Dată interogare:</strong> ${dateText}</span>`;
  return footer;
}

function createSpecItem(label, value) {
  const item = el('div', 'spec-item');
  const lbl = el('div', 'spec-label', label);
  const hasVal = value !== undefined && value !== null && String(value).trim() !== '';
  const val = el(
    'div',
    hasVal ? 'spec-value' : 'spec-value empty',
    hasVal ? String(value) : 'Nu există date disponibile'
  );
  item.appendChild(lbl);
  item.appendChild(val);
  return item;
}

function formatEngineText(engine) {
  const parts = [];
  if (engine.displacementL) parts.push(`${Number(engine.displacementL).toFixed(1)} L`);
  if (engine.displacementCC) parts.push(`${engine.displacementCC} cm³`);
  if (engine.cylinders) parts.push(`${engine.cylinders} cilindri`);
  if (engine.hp) parts.push(`${Math.round(Number(engine.hp))} CP`);
  if (engine.kw) parts.push(`${Math.round(Number(engine.kw))} kW`);
  return parts.length ? parts.join(' • ') : 'Nu există date disponibile';
}

function createGaugeSvg(score, labelText, colorVar) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;
  return `
    <div class="gauge-wrap">
      <svg width="112" height="112" viewBox="0 0 112 112" aria-label="${labelText}">
        <circle cx="56" cy="56" r="${radius}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10"/>
        <circle cx="56" cy="56" r="${radius}" fill="none" stroke="${colorVar}" stroke-width="10"
          stroke-linecap="round"
          stroke-dasharray="${circumference}"
          stroke-dashoffset="${offset}"
          transform="rotate(-90 56 56)"/>
        <text x="56" y="54" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="800">${score}</text>
        <text x="56" y="72" text-anchor="middle" fill="#7c8291" font-size="11" font-weight="600">/ 100</text>
      </svg>
      <div class="gauge-caption">${labelText}</div>
    </div>
  `;
}

function renderBarRow(label, count, maxCount, color) {
  const pct = maxCount > 0 ? Math.max(4, Math.round((count / maxCount) * 100)) : 0;
  return `
    <div class="chart-bar-row">
      <div class="chart-bar-meta">
        <span>${label}</span>
        <strong>${count}</strong>
      </div>
      <div class="chart-bar-track">
        <div class="chart-bar-fill" style="width:${count === 0 ? 0 : pct}%;background:${color};"></div>
      </div>
    </div>
  `;
}

function renderStars(val) {
  const n = Number(val);
  if (!n || Number.isNaN(n)) return 'Nu există date';
  return '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n)) + ` (${n}/5)`;
}

function renderErrorState(root, title, message) {
  root.innerHTML = '';
  const box = el('div', 'report-panel');
  const h2 = el('h2', '', title);
  h2.style.marginBottom = '10px';
  const p = el('p', '', message);
  p.style.color = 'var(--text-secondary)';
  p.style.marginBottom = '20px';

  const backBtn = el('a', 'btn btn-primary', 'Înapoi la verificare VIN');
  backBtn.href = 'index.html';

  box.appendChild(h2);
  box.appendChild(p);
  box.appendChild(backBtn);
  root.appendChild(box);
}

function renderOdometerSvgChart(records) {
  if (!records.length) {
    return `
      <div class="odometer-chart-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <h4 style="margin:0;">Grafic evoluție kilometraj</h4>
          <span class="status-badge badge-neutral">${t('no_data')}</span>
        </div>
        <svg viewBox="0 0 600 160" width="100%" height="160" role="img" aria-label="Grafic kilometraj indisponibil">
          <line x1="40" y1="20" x2="40" y2="130" stroke="#cbd5e1" stroke-width="1.5"/>
          <line x1="40" y1="130" x2="570" y2="130" stroke="#cbd5e1" stroke-width="1.5"/>
          <line x1="40" y1="75" x2="570" y2="75" stroke="#e2e8f0" stroke-dasharray="4 4"/>
          <text x="305" y="79" text-anchor="middle" fill="#64748b" font-size="13" font-weight="600">Nu există citiri reale disponibile pentru trasarea graficului</text>
        </svg>
      </div>
    `;
  }

  const maxKm = Math.max(...records.map((r) => r.km), 1000);
  const minX = 50;
  const maxX = 560;
  const minY = 25;
  const maxY = 125;
  const stepX = records.length > 1 ? (maxX - minX) / (records.length - 1) : 0;

  const points = records.map((r, i) => {
    const x = records.length === 1 ? 305 : minX + i * stepX;
    const y = maxY - ((r.km / maxKm) * (maxY - minY));
    return { x, y, ...r };
  });

  const polylinePts = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const circles = points.map((p) => `
    <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" fill="${p.isRollback ? '#ef4444' : '#0f172a'}" stroke="#facc15" stroke-width="2"/>
    <text x="${p.x.toFixed(1)}" y="148" text-anchor="middle" fill="#475569" font-size="11">${p.year}</text>
  `).join('');

  return `
    <div class="odometer-chart-card">
      <h4 style="margin-bottom:12px;">Grafic evoluție kilometraj (citiri reale)</h4>
      <svg viewBox="0 0 600 160" width="100%" height="160" role="img" aria-label="Grafic evoluție kilometraj">
        <line x1="40" y1="20" x2="40" y2="130" stroke="#cbd5e1" stroke-width="1.5"/>
        <line x1="40" y1="130" x2="570" y2="130" stroke="#cbd5e1" stroke-width="1.5"/>
        <polyline fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${polylinePts}"/>
        ${circles}
      </svg>
    </div>
  `;
}

function renderDashboard(root, vin, structure, decoded, recallsResult, complaintsResult, safetyResult, photoResult, odometerRecords = [], damageRecords = []) {
  root.innerHTML = '';

  const { summary, engine, technical, safety, hasCoreMatch } = decoded;
  const nowStr = formatDateRo(decoded.fetchedAt);
  const risk = computeRealRiskAssessment({ structure, decoded, recallsResult, complaintsResult, safetyResult });

  const generationVariant = [summary.series, summary.trim, summary.trim2].filter(Boolean).join(' • ') || 'Nu există date disponibile';
  const vehicleTitle = [summary.make, summary.model, summary.year].filter(Boolean).join(' ')
    || 'Vehicul identificat parțial (date limitate în NHTSA)';
  const yearDisplay = summary.year
    || (structure.yearCandidates.length ? `${structure.yearCandidates.join(' sau ')} (estimat ISO 3779)` : 'Nu există date disponibile');

  // =========================================================================
  // 0. IDENTIFICARE VIZUALĂ A MAȘINII (FOTOGRAFIE MARE SUS + 11 DETALII CHEIE)
  // =========================================================================
  const visualCard = el('section', 'visual-hero-card');
  const photoFrame = el('div', 'visual-photo-frame');

  if (photoResult?.available && photoResult.url) {
    const img = document.createElement('img');
    img.src = photoResult.url;
    img.alt = `Fotografie ilustrativă pentru ${vehicleTitle}`;
    img.loading = 'eager';

    photoFrame.appendChild(img);
    photoFrame.appendChild(el('div', 'visual-photo-overlay'));
    photoFrame.appendChild(el('span', 'visual-photo-badge', t('photo_badge')));
    photoFrame.appendChild(el('span', 'visual-photo-source', `${t('source_lbl')}: ${photoResult.source}`));
  } else {
    photoFrame.innerHTML = `
      <div class="visual-photo-fallback">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="color:var(--yellow-primary);opacity:0.7;">
          <rect x="3" y="11" width="18" height="8" rx="2"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="16.5" cy="19" r="1.5"/><path d="M5 11l2-5h10l2 5"/>
        </svg>
        <strong>${t('photo_none')}</strong>
        <span style="font-size:0.84rem;">Nu afișăm imagini aleatorii dacă modelul nu a putut fi identificat vizual.</span>
      </div>
    `;
  }
  visualCard.appendChild(photoFrame);

  const heroBody = el('div', 'visual-hero-body');
  const titleRow = el('div', 'vehicle-title-row');

  const titleWrap = el('div');
  const badge = el(
    'span',
    hasCoreMatch ? 'status-badge badge-success' : 'status-badge badge-warning',
    hasCoreMatch ? 'Identificare vizuală & tehnică NHTSA vPIC' : 'Date parțiale (VIN non-SUA)'
  );
  badge.style.marginBottom = '10px';
  const h1 = el('h1', '', vehicleTitle);
  const subtitle = el('p', '', `Raport generat la ${nowStr} • 12 module verificate cu surse reale`);
  subtitle.style.color = 'var(--text-secondary)';
  subtitle.style.fontSize = '0.9rem';
  subtitle.style.marginTop = '6px';

  titleWrap.appendChild(badge);
  titleWrap.appendChild(h1);
  titleWrap.appendChild(subtitle);
  titleRow.appendChild(titleWrap);
  titleRow.appendChild(el('div', 'vin-pill', vin));
  heroBody.appendChild(titleRow);

  const visualSpecsGrid = el('div', 'visual-specs-grid');
  const displacementText = engine.displacementL
    ? `${Number(engine.displacementL).toFixed(1)} L${engine.displacementCC ? ` (${engine.displacementCC} cm³)` : ''}`
    : (engine.displacementCC ? `${engine.displacementCC} cm³` : '');
  const powerText = (engine.hp || engine.kw)
    ? `${engine.hp ? `${Math.round(Number(engine.hp))} CP` : ''}${engine.hp && engine.kw ? ' / ' : ''}${engine.kw ? `${Math.round(Number(engine.kw))} kW` : ''}`
    : '';
  const transmissionText = [
    technical.transmission,
    technical.transmissionSpeeds ? `${technical.transmissionSpeeds} ${Number(technical.transmissionSpeeds) === 1 ? 'treaptă' : 'trepte'}` : ''
  ].filter(Boolean).join(' • ');

  [
    [t('lbl_make'), summary.make],
    [t('lbl_model'), summary.model],
    [t('lbl_gen'), generationVariant],
    [t('lbl_year'), yearDisplay],
    [t('lbl_engine'), [engine.configuration, engine.cylinders ? `${engine.cylinders} cilindri` : '', engine.model].filter(Boolean).join(' • ') || (engine.fuelPrimary === 'Electric' ? 'Propulsie Electrică' : '')],
    [t('lbl_disp'), displacementText],
    [t('lbl_fuel'), [engine.fuelPrimary, engine.fuelSecondary].filter(Boolean).join(' / ')],
    [t('lbl_power'), powerText],
    [t('lbl_body'), technical.bodyClass],
    [t('lbl_trans'), transmissionText],
    [t('lbl_color'), `${t('no_data')} (VIN)`],
    [t('lbl_origin'), technical.plantCountry || structure.originCountryWmi]
  ].forEach(([label, val]) => {
    const box = el('div', 'kpi-box');
    box.appendChild(el('div', 'kpi-label', label));
    const hasVal = val && String(val).trim() !== '' && !String(val).startsWith(t('no_data'));
    const vEl = el('div', 'kpi-value', val || t('no_data'));
    if (!hasVal) {
      vEl.style.color = 'var(--text-muted)';
      vEl.style.fontSize = '0.9rem';
      vEl.style.fontWeight = '500';
    }
    box.appendChild(vEl);
    visualSpecsGrid.appendChild(box);
  });

  heroBody.appendChild(visualSpecsGrid);
  visualCard.appendChild(heroBody);
  root.appendChild(visualCard);

  // carVertical-Style 4-Card Status Strip (Furt, Kilometraj, Statut legal, Daune)
  const statusStrip = el('section', 'cv-status-strip');
  const recallCnt = recallsResult.recalls.length;
  [
    {
      href: '#mod-furt',
      title: t('sec_theft'),
      badge: t('no_data'),
      cls: 'badge-neutral',
      icon: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
    },
    {
      href: '#mod-km',
      title: t('sec_odometer'),
      badge: t('no_data'),
      cls: 'badge-neutral',
      icon: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>'
    },
    {
      href: '#mod-taxi',
      title: t('sec_legal'),
      badge: hasCoreMatch ? 'NHTSA vPIC OK' : t('no_data'),
      cls: hasCoreMatch ? 'badge-info' : 'badge-neutral',
      icon: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>'
    },
    {
      href: '#mod-accidente',
      title: t('sec_damage'),
      badge: recallCnt > 0 ? `${recallCnt} NHTSA Recalls` : t('no_data'),
      cls: recallCnt > 0 ? 'badge-warning' : 'badge-neutral',
      icon: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>'
    }
  ].forEach((c) => {
    const card = el('a', 'cv-status-card');
    card.href = c.href;
    card.innerHTML = `<div class="cv-status-icon">${c.icon}</div><div class="cv-status-title">${c.title}</div><span class="cv-dot-badge ${c.cls}">${c.badge}</span>`;
    statusStrip.appendChild(card);
  });
  root.appendChild(statusStrip);

  // Dashboard Quick Navigation Pills (carVertical-style)
  const navBar = el('nav', 'dashboard-quick-nav no-print');
  navBar.setAttribute('aria-label', 'Secțiuni raport');
  [
    ['#mod-risc', t('tab_overview')],
    ['#mod-foto', t('tab_photos')],
    ['#mod-furt', t('tab_theft')],
    ['#mod-km', t('tab_odometer')],
    ['#mod-taxi', t('tab_legal')],
    ['#mod-accidente', t('tab_damage')],
    ['#mod-tehnice', t('tab_specs')],
    ['#mod-cronologie', t('tab_timeline')]
  ].forEach(([href, label]) => {
    const a = el('a', 'quick-nav-pill', label);
    a.href = href;
    navBar.appendChild(a);
  });
  root.appendChild(navBar);

  const sections = el('div', 'report-sections');

  // =========================================================================
  // MODUL 12: SCOR DE RISC, GRAFICE & AVERTIZĂRI BAZATE PE DATE REALE
  // =========================================================================
  const riskPanel = el('section', 'report-panel');
  riskPanel.id = 'mod-risc';
  const riskColor = risk.riskScore >= 45 ? '#ef4444' : risk.riskScore >= 15 ? '#f59e0b' : '#22c55e';
  const coveragePct = Math.round((risk.availableModules / risk.totalModules) * 100);

  riskPanel.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        <span>Scor de risc, acoperire date și avertizări</span>
      </div>
      <span class="status-badge ${risk.riskClass}">${risk.riskLabel}</span>
    </div>
    <div class="dashboard-charts-grid">
      <div class="chart-card">
        <h4>Indicatori vizuali (date reale)</h4>
        <div class="gauges-row">
          ${createGaugeSvg(risk.riskScore, 'Indice risc identificat', riskColor)}
          ${createGaugeSvg(coveragePct, `Acoperire surse gratuite (${risk.availableModules}/${risk.totalModules})`, '#facc15')}
        </div>
      </div>
      <div class="chart-card">
        <h4>Statistici NHTSA ODI (model/an)</h4>
        ${complaintsResult.available ? `
          ${renderBarRow('Total plângeri siguranță', complaintsResult.total, Math.max(complaintsResult.total, 1), '#38bdf8')}
          ${renderBarRow('Cu accident asociat', complaintsResult.crashes, Math.max(complaintsResult.total, 1), '#f59e0b')}
          ${renderBarRow('Cu incendiu raportat', complaintsResult.fires, Math.max(complaintsResult.total, 1), '#ef4444')}
          ${renderBarRow('Rechemări oficiale (Recalls)', recallsResult.recalls.length, Math.max(complaintsResult.total, recallsResult.recalls.length, 1), '#facc15')}
        ` : `<p style="color:var(--text-muted);font-size:0.9rem;">Nu există date NHTSA ODI pentru acest model/an (${complaintsResult.reason || 'indisponibil'}).</p>`}
      </div>
    </div>
    <div class="warnings-stack">
      ${risk.warnings.map((w) => `
        <div class="warning-banner warning-${w.severity}">
          <div>
            <strong>${w.title}</strong>
            <p>${w.detail}</p>
            <span class="warning-source">Sursă: ${w.source}</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  riskPanel.appendChild(createSourceFooter('Agregare NHTSA vPIC, Recalls, ODI Complaints & ISO 3779', nowStr));
  sections.appendChild(riskPanel);

  // =========================================================================
  // MODULELE 1 & 5: VERIFICARE TAXI & UTILIZARE COMERCIALĂ
  // =========================================================================
  const taxiPanel = el('section', 'report-panel');
  taxiPanel.id = 'mod-taxi';
  const isCommercialType = /TRUCK|BUS|TRAILER/i.test(summary.rawVehicleType || '');
  taxiPanel.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M9 11V7h6v4"/></svg>
        <span>Utilizare ca TAXI și utilizare comercială</span>
      </div>
      <span class="status-badge badge-neutral">Nu există date disponibile (Taxi)</span>
    </div>
    <div class="cards-grid-2">
      <div class="notice-box">
        <h4>1. Verificare utilizare ca TAXI: Nu există date disponibile</h4>
        <p>Nu există niciun API public gratuit în România sau Uniunea Europeană care să ofere istoricul autorizațiilor de taxi asociate unei serii VIN.</p>
        <p><strong>Recomandare:</strong> Verifică uzura interiorului, eventuale urme de colantare/echipament taximetru și solicită istoricul RAROM.</p>
      </div>
      <div class="notice-box">
        <h4>5. Utilizare comercială: ${isCommercialType ? `Vehicul clasificat comercial (${summary.vehicleType})` : 'Nu există date disponibile despre regimul de flotă/închiriere'}</h4>
        <p>${isCommercialType
          ? `Conform NHTSA vPIC, categoria vehiculului este "${summary.vehicleType}".`
          : 'Registrele gratuite nu indică dacă autoturismul a fost utilizat în regim de flotă, leasing operațional, rent-a-car sau ridesharing.'}</p>
      </div>
    </div>
  `;
  taxiPanel.appendChild(createSourceFooter('NHTSA vPIC (categorie vehicul) / Registre publice RO-UE indisponibile gratuit', nowStr));
  sections.appendChild(taxiPanel);

  // =========================================================================
  // MODUL 2: KILOMETRAJ DETALIAT, GRAFIC & SISTEM DE AVERTIZARE
  // =========================================================================
  const odometer = analyzeOdometerRecords(odometerRecords);
  const kmPanel = el('section', 'report-panel');
  kmPanel.id = 'mod-km';

  let kmAlertHtml = '';
  if (odometer.discrepancyDetected && odometer.firstDiscrepancy) {
    const d = odometer.firstDiscrepancy;
    kmAlertHtml = `
      <div class="alert-rollback-red" role="alert">
        <h4>⚠ POSIBIL KILOMETRAJ MODIFICAT</h4>
        <p style="margin:0;">A fost detectată o scădere suspectă a kilometrajului în înregistrările disponibile.</p>
        <div class="alert-rollback-metrics">
          <div class="alert-metric-box"><span>Anul primei discrepanțe</span><strong>${d.year}</strong></div>
          <div class="alert-metric-box"><span>Kilometraj înainte</span><strong>${d.beforeKm.toLocaleString('ro-RO')} km</strong></div>
          <div class="alert-metric-box"><span>Kilometraj ulterior</span><strong>${d.afterKm.toLocaleString('ro-RO')} km</strong></div>
          <div class="alert-metric-box"><span>Diferență detectată</span><strong>-${d.differenceKm.toLocaleString('ro-RO')} km</strong></div>
        </div>
      </div>
    `;
  } else if (odometer.hasData) {
    kmAlertHtml = `
      <div class="warning-banner warning-info" style="margin-bottom:16px;border-left-color:#22c55e;background:#f0fdf4;">
        <strong>Nu au fost detectate discrepanțe în citirile disponibile</strong>
        <p>Toate înregistrările cronologice disponibile prezintă o evoluție crescătoare a kilometrajului.</p>
      </div>
    `;
  }

  const kmRecordsHtml = odometer.hasData
    ? `<div class="odometer-records-grid">
        ${odometer.records.map((r) => `
          <div class="odometer-record-card ${r.isRollback ? 'is-rollback' : ''}">
            <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:#64748b;margin-bottom:6px;">
              <span>An: <strong>${r.year}</strong></span>
              <span>${r.date}</span>
            </div>
            <div style="font-size:1.15rem;font-weight:800;color:${r.isRollback ? '#dc2626' : '#0f172a'};">
              ${r.km.toLocaleString('ro-RO')} km
            </div>
            <div style="font-size:0.8rem;margin-top:4px;color:${r.isRollback ? '#dc2626' : '#475569'};">
              ${r.diffFromPrev === null ? 'Prima înregistrare' : `${r.diffFromPrev >= 0 ? '+' : ''}${r.diffFromPrev.toLocaleString('ro-RO')} km față de anterior`}
            </div>
            <div style="font-size:0.74rem;color:#64748b;margin-top:6px;">Sursă: ${r.source}</div>
          </div>
        `).join('')}
      </div>`
    : `<div class="notice-box">
        <h4>Înregistrări cronologice pe ani: ${t('no_data')}</h4>
        <p><strong>Cel mai recent kilometraj înregistrat:</strong> ${t('no_data')}. Nu confundăm lipsa unei citiri cu kilometrajul actual al vehiculului — fără citiri reale din ITP/service, kilometrajul curent nu poate fi verificat automat prin API gratuit.</p>
        <p><strong>Verificare gratuită pentru România:</strong> Consultă citirile reale de la ITP pe portalul oficial <a href="https://www.rarom.ro" target="_blank" rel="noopener noreferrer" style="color:#b45309;font-weight:700;text-decoration:underline;">RAROM — Istoric Vehicul</a>.</p>
      </div>`;

  kmPanel.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>
        <span>Kilometraj, evoluție pe ani și verificare discrepanțe</span>
      </div>
      <span class="status-badge ${odometer.discrepancyDetected ? 'badge-danger' : odometer.hasData ? 'badge-success' : 'badge-neutral'}">
        ${odometer.discrepancyDetected ? 'POSIBIL KILOMETRAJ MODIFICAT' : odometer.hasData ? `${odometer.latestRecordedKm.toLocaleString('ro-RO')} km (ultima citire)` : t('no_data')}
      </span>
    </div>
    ${kmAlertHtml}
    <div class="kpi-grid" style="margin-bottom:16px;">
      <div class="kpi-box">
        <div class="kpi-label">Cel mai recent kilometraj înregistrat</div>
        <div class="kpi-value">${odometer.hasData ? `${odometer.latestRecordedKm.toLocaleString('ro-RO')} km` : t('no_data')}</div>
      </div>
      <div class="kpi-box">
        <div class="kpi-label">Dată ultimă înregistrare</div>
        <div class="kpi-value">${odometer.hasData ? odometer.latestRecordedDate : t('no_data')}</div>
      </div>
      <div class="kpi-box">
        <div class="kpi-label">Suspiciune dat înapoi</div>
        <div class="kpi-value" style="color:${odometer.discrepancyDetected ? '#dc2626' : 'inherit'};">${odometer.hasData ? (odometer.discrepancyDetected ? 'DA — Discrepanță detectată' : 'Nu în datele disponibile') : t('no_data')}</div>
      </div>
      <div class="kpi-box">
        <div class="kpi-label">Notă importantă</div>
        <div class="kpi-value" style="font-size:0.84rem;font-weight:500;">Ultima citire ≠ kilometrajul actual</div>
      </div>
    </div>
    ${renderOdometerSvgChart(odometer.records)}
    ${kmRecordsHtml}
  `;
  kmPanel.appendChild(createSourceFooter('Registre odometru indisponibile prin API gratuit (recomandat: rarom.ro)', nowStr));
  sections.appendChild(kmPanel);

  // =========================================================================
  // MODULELE 3 & 4: SECȚIUNEA DAUNE DETALIATĂ & RECHEMĂRI OFICIALE
  // =========================================================================
  const accPanel = el('section', 'report-panel');
  accPanel.id = 'mod-accidente';
  const recallCount = recallsResult.recalls.length;
  const hasConfirmedDamages = Array.isArray(damageRecords) && damageRecords.length > 0;

  const damageCardsMarkup = hasConfirmedDamages
    ? damageRecords.map((dmg) => `
        <div class="cv-damage-card is-confirmed">
          <div class="cv-damage-card-top">
            <span class="badge-confirmed-damage">Daună confirmată</span>
            <span>${dmg.year || t('no_data')} • ${dmg.country || t('no_data')}</span>
          </div>
          <h4>${dmg.title || 'Înregistrare daună'}</h4>
          <div class="cv-damage-field"><div class="cv-damage-field-label">Valoare estimată</div><div class="cv-damage-field-val">${dmg.estimatedValue || t('no_data')}</div></div>
          <div class="cv-damage-field"><div class="cv-damage-field-label">Kilometraj la momentul daunei</div><div class="cv-damage-field-val">${dmg.mileage ? `${Number(dmg.mileage).toLocaleString('ro-RO')} km` : t('no_data')}</div></div>
          <div class="cv-damage-field"><div class="cv-damage-field-label">Gravitate</div><div class="cv-damage-field-val">${dmg.severity || t('no_data')}</div></div>
          <div class="cv-damage-field"><div class="cv-damage-field-label">Descriere</div><div class="cv-damage-field-val">${dmg.description || t('no_data')}</div></div>
          ${dmg.photos?.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">${dmg.photos.map((u) => `<img src="${u}" alt="Fotografie daună" style="width:96px;height:68px;object-fit:cover;border-radius:6px;border:1px solid #ef4444;"/>`).join('')}</div>` : `<div class="cv-damage-field"><div class="cv-damage-field-label">Fotografii daune</div><div class="cv-damage-field-val muted">${t('no_data')}</div></div>`}
        </div>
      `).join('')
    : `
      <div class="cv-damage-card">
        <div class="cv-damage-card-top"><span>Istoric daune individuale (VIN)</span><span>${nowStr.split(',')[0]}</span></div>
        <h4>A avut mașina daune? ${t('no_data')}</h4>
        <div class="cv-damage-field"><div class="cv-damage-field-label">Valoarea estimată a daunelor</div><div class="cv-damage-field-val muted">${t('no_data')}</div></div>
        <div class="cv-damage-field"><div class="cv-damage-field-label">Anul daunei &amp; Țara raportării</div><div class="cv-damage-field-val muted">${t('no_data')}</div></div>
        <div class="cv-damage-field"><div class="cv-damage-field-label">Kilometraj la momentul daunei</div><div class="cv-damage-field-val muted">${t('no_data')}</div></div>
        <div class="cv-damage-field"><div class="cv-damage-field-label">Descriere &amp; Gravitate daune</div><div class="cv-damage-field-val muted">${t('no_data')}</div></div>
        <div class="cv-damage-field" style="margin-bottom:0;"><div class="cv-damage-field-label">Fotografii ale daunelor</div><div class="cv-damage-field-val muted">${t('no_data')}</div></div>
      </div>
      <div class="cv-damage-card">
        <div class="cv-damage-card-top"><span>Statistici oficiale model/an (NHTSA ODI)</span><span>SUA</span></div>
        <h4>Incidente raportate pe model</h4>
        <div class="cv-damage-field"><div class="cv-damage-field-label">Plângeri cu accident asociat</div><div class="cv-damage-field-val">${complaintsResult.available ? complaintsResult.crashes : t('no_data')}</div></div>
        <div class="cv-damage-field"><div class="cv-damage-field-label">Plângeri cu incendiu raportat</div><div class="cv-damage-field-val">${complaintsResult.available ? complaintsResult.fires : t('no_data')}</div></div>
        <div class="cv-damage-field" style="margin-bottom:0;"><div class="cv-damage-field-label">Rechemări oficiale în service (Recalls)</div><div class="cv-damage-field-val">${recallsResult.available ? recallCount : t('no_data')}</div></div>
      </div>
    `;

  accPanel.innerHTML = `
    <div class="cv-split-section">
      <div class="cv-split-aside">
        <h2>${t('sec_damage')}</h2>
        <p>A fost vehiculul avariat în trecut? Care a fost valoarea estimată, anul, țara și gravitatea daunelor?</p>
        <div style="margin-top:12px;">
          <span class="status-badge ${hasConfirmedDamages ? 'badge-danger' : recallCount > 0 ? 'badge-warning' : 'badge-neutral'}">
            ${hasConfirmedDamages ? `${damageRecords.length} daune confirmate` : recallsResult.available ? `${recallCount} rechemări oficiale` : t('no_data')}
          </span>
        </div>
      </div>
      <div>
        <div class="warning-banner warning-info" style="margin-bottom:14px;">
          <strong>Transparență totală privind daunele și sumele financiare</strong>
          <p>Nicio bază publică gratuită nu oferă dosare individuale de daună, devize € sau fotografii de la asigurători. Dacă o sursă conectată confirmă daune, acestea sunt evidențiate automat cu roșu; altfel afișăm „Nu există date disponibile”.</p>
        </div>
        <div class="cv-diagram-box">
          <h4 style="align-self:flex-start;font-size:1rem;">Înregistrări daune</h4>
          <div class="cv-car-topdown">
            <span class="cv-zone-label cv-zone-top">${t('diag_left')}</span>
            <span class="cv-zone-label cv-zone-bottom">${t('diag_right')}</span>
            <span class="cv-zone-label cv-zone-left">${t('diag_rear')}</span>
            <span class="cv-zone-label cv-zone-right">${t('diag_front')}</span>
            <svg width="260" height="112" viewBox="0 0 260 112" fill="none" aria-label="Diagramă caroserie">
              <path d="M22 36 C22 22, 42 18, 72 18 L188 18 C222 18, 240 26, 242 42 L242 70 C240 86, 222 94, 188 94 L72 94 C42 94, 22 90, 22 76 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
              <rect x="156" y="10" width="12" height="8" rx="3" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1.2"/>
              <rect x="156" y="94" width="12" height="8" rx="3" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1.2"/>
              <path d="M174 26 L224 32 M174 86 L224 80" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round"/>
              <path d="M62 28 C62 24, 72 24, 96 24 L152 24 C166 24, 174 30, 176 42 L176 70 C174 82, 166 88, 152 88 L96 88 C72 88, 62 88, 62 84 Z" fill="#334155" stroke="#475569" stroke-width="1.5"/>
              <rect x="86" y="30" width="58" height="52" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
              <path d="M234 26 C240 28, 242 33, 242 38" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
              <path d="M234 86 C240 84, 242 79, 242 74" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
              <path d="M24 28 C21 32, 21 37, 22 42" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
              <path d="M24 84 C21 80, 21 75, 22 70" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="cv-damage-cards-grid" style="width:100%;">
            ${damageCardsMarkup}
          </div>
        </div>
      </div>
    </div>
  `;

  if (recallsResult.available && recallCount > 0) {
    const recTitle = el('h4', '', `Campanii oficiale de rechemare în service (NHTSA Recalls — ${summary.make} ${summary.model} ${summary.year})`);
    recTitle.style.marginBottom = '12px';
    accPanel.appendChild(recTitle);

    const recallList = el('div', 'recall-list');
    recallsResult.recalls.slice(0, 8).forEach((rec) => {
      const card = el('div', 'recall-item');
      const meta = el('div', 'recall-meta', `Campanie: ${rec.NHTSACampaignNumber || 'N/A'} • Dată raport: ${rec.ReportReceivedDate || 'N/A'}`);
      const comp = el('h4', '', rec.Component || 'Componentă nespecificată');
      const sum = el('p', '', rec.Summary || 'Fără descriere suplimentară.');
      card.appendChild(meta);
      card.appendChild(comp);
      card.appendChild(sum);
      if (rec.Remedy) card.appendChild(el('p', '', `Remediu: ${rec.Remedy}`));
      recallList.appendChild(card);
    });
    accPanel.appendChild(recallList);
  }
  accPanel.appendChild(createSourceFooter(recallsResult.source, formatDateRo(recallsResult.fetchedAt)));
  sections.appendChild(accPanel);

  // =========================================================================
  // MODULELE 6, 7, 8 & 9: ÎNMATRICULĂRI, PROVENIENȚĂ, FOTOGRAFII & FURT
  // =========================================================================
  const regPanel = el('section', 'report-panel');
  regPanel.id = 'mod-furt';
  regPanel.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
        <span>Proveniență, înmatriculări, fotografii și verificare furt</span>
      </div>
      <span class="status-badge badge-info">Surse autorizate &amp; ISO 3779</span>
    </div>
    <div class="cards-grid-2">
      <div class="notice-box">
        <h4>7. Țara de proveniență / asamblare</h4>
        <p><strong>Asamblare (NHTSA vPIC):</strong> ${[technical.plantCountry, technical.plantCity, technical.plantCompany].filter(Boolean).join(', ') || 'Nu există date în NHTSA'}</p>
        <p><strong>Origine WMI (ISO 3779, cod ${structure.wmi}):</strong> ${structure.originCountryWmi}</p>
      </div>
      <div class="notice-box">
        <h4>6. Istoric înmatriculări: Nu există date disponibile</h4>
        <p>Registrele naționale de înmatriculări (DRPCIV România / registre UE) nu oferă API public gratuit pentru istoricul schimbărilor de proprietar.</p>
      </div>
      <div class="notice-box">
        <h4>9. Verificare furt (surse autorizate)</h4>
        <p><strong>API automat gratuit:</strong> Nu există date disponibile fără cheie plătită.</p>
        <p>Poți verifica <strong>gratuit și oficial</strong> direct pe portalurile autorităților:</p>
        <p>
          • <a href="https://www.politiaromana.ro/ro/autovehicule-furate" target="_blank" rel="noopener noreferrer" style="color:var(--yellow-primary);text-decoration:underline;">Poliția Română — Autovehicule furate</a><br/>
          • <a href="https://www.stolencars24.eu" target="_blank" rel="noopener noreferrer" style="color:var(--yellow-primary);text-decoration:underline;">StolenCars24.eu (bază europeană gratuită)</a>
        </p>
      </div>
      <div class="notice-box" id="mod-foto">
        <h4>8. Fotografii istorice</h4>
        <p><strong>Fotografii istorice ale acestui vehicul (licitații/daune):</strong> Nu există date disponibile prin servicii gratuite.</p>
        ${safetyResult.available && safetyResult.rating?.VehiclePicture
          ? `<p style="margin-top:8px;"><strong>Imagine de referință model (NHTSA NCAP):</strong></p>
             <img src="${safetyResult.rating.VehiclePicture}" alt="Imagine referință ${vehicleTitle}" style="max-width:100%;border-radius:8px;margin-top:8px;border:1px solid var(--border-strong);" />`
          : ''}
      </div>
    </div>
  `;
  regPanel.appendChild(createSourceFooter('ISO 3779, NHTSA vPIC & NHTSA NCAP SafetyRatings', nowStr));
  sections.appendChild(regPanel);

  // =========================================================================
  // MODUL 10: SPECIFICAȚII TEHNICE COMPLETE & SIGURANȚĂ NCAP
  // =========================================================================
  const techPanel = el('section', 'report-panel');
  techPanel.id = 'mod-tehnice';
  techPanel.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        <span>Specificații tehnice complete și evaluare siguranță</span>
      </div>
      <span class="status-badge badge-info">NHTSA vPIC &amp; NCAP</span>
    </div>
  `;

  const specsGrid = el('div', 'specs-grid');
  [
    ['Marcă', summary.make],
    ['Model', summary.model],
    ['Versiune / Echipare', summary.trim || summary.series],
    ['An model', summary.year],
    ['Tip vehicul', summary.vehicleType],
    ['Producător', summary.manufacturer],
    ['Caroserie', technical.bodyClass],
    ['Combustibil principal', engine.fuelPrimary],
    ['Combustibil secundar', engine.fuelSecondary],
    ['Motorizare', formatEngineText(engine)],
    ['Configurație / Cod motor', [engine.configuration, engine.model, engine.turbo ? `Turbo: ${engine.turbo}` : ''].filter(Boolean).join(' • ')],
    ['Cutie de viteze', [technical.transmission, technical.transmissionSpeeds ? `${technical.transmissionSpeeds} ${Number(technical.transmissionSpeeds) === 1 ? 'treaptă' : 'trepte'}` : ''].filter(Boolean).join(' • ')],
    ['Tracțiune', technical.driveType],
    ['Număr uși / locuri', [technical.doors ? `${technical.doors} uși` : '', technical.seats ? `${technical.seats} locuri` : ''].filter(Boolean).join(' / ')],
    ['Masă maximă autorizată (GVWR)', technical.gvwr],
    ['ABS', safety.abs],
    ['Control stabilitate (ESC)', safety.esc],
    ['TPMS / Airbag-uri', [safety.tpms ? `TPMS: ${safety.tpms}` : '', safety.airbagsFront ? `Frontale: ${safety.airbagsFront}` : ''].filter(Boolean).join(' • ')]
  ].forEach(([k, v]) => specsGrid.appendChild(createSpecItem(k, v)));
  techPanel.appendChild(specsGrid);

  if (safetyResult.available && safetyResult.rating) {
    const r = safetyResult.rating;
    const ncapBox = el('div', 'ncap-box');
    ncapBox.innerHTML = `
      <h4>Evaluare oficială siguranță NHTSA NCAP (5 stele)</h4>
      <div class="specs-grid" style="margin-top:12px;">
        <div class="spec-item"><div class="spec-label">Rating General</div><div class="spec-value" style="color:var(--yellow-primary);">${renderStars(r.OverallRating)}</div></div>
        <div class="spec-item"><div class="spec-label">Impact Frontal</div><div class="spec-value">${renderStars(r.OverallFrontCrashRating)}</div></div>
        <div class="spec-item"><div class="spec-label">Impact Lateral</div><div class="spec-value">${renderStars(r.OverallSideCrashRating)}</div></div>
        <div class="spec-item"><div class="spec-label">Risc Răsturnare</div><div class="spec-value">${renderStars(r.RolloverRating)}</div></div>
      </div>
    `;
    techPanel.appendChild(ncapBox);
  }
  techPanel.appendChild(createSourceFooter('NHTSA vPIC API & NHTSA NCAP SafetyRatings', nowStr));
  sections.appendChild(techPanel);

  // =========================================================================
  // MODUL 11: CRONOLOGIA ISTORICULUI VEHICULULUI (TIMELINE)
  // =========================================================================
  const timelinePanel = el('section', 'report-panel');
  timelinePanel.id = 'mod-cronologie';
  timelinePanel.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        <span>Cronologia istoricului vehiculului</span>
      </div>
      <span class="status-badge badge-info">Evenimente cu sursă &amp; dată</span>
    </div>
  `;

  const events = [];
  events.push({
    date: summary.year || (structure.yearCandidates[0] ? String(structure.yearCandidates[0]) : 'An necunoscut'),
    title: `Fabricație / An model: ${[summary.make, summary.model].filter(Boolean).join(' ') || `Cod WMI ${structure.wmi}`}`,
    detail: `Origine: ${technical.plantCountry || structure.originCountryWmi} • Serie producție: ${structure.serialNumber}`,
    source: decoded.hasCoreMatch ? 'NHTSA vPIC & ISO 3779' : 'ISO 3779'
  });

  if (recallsResult.available && recallsResult.recalls.length > 0) {
    recallsResult.recalls.slice(0, 5).forEach((rec) => {
      events.push({
        date: rec.ReportReceivedDate || 'Dată nespecificată',
        title: `Campanie rechemare NHTSA (${rec.NHTSACampaignNumber || 'N/A'})`,
        detail: rec.Component || 'Componentă nespecificată',
        source: 'NHTSA Recalls API'
      });
    });
  }

  events.push({
    date: 'Perioadă intermediară',
    title: 'Înmatriculări, ITP, kilometraj, daune și taxi: Nu există date disponibile',
    detail: 'Nicio bază publică gratuită nu furnizează cronologia intermediară prin API.',
    source: 'Transparență AUTO CHECK RO'
  });

  events.push({
    date: nowStr,
    title: 'Generare raport AUTO CHECK RO',
    detail: `Verificare completă efectuată pentru VIN ${vin}.`,
    source: 'AUTO CHECK RO'
  });

  const timelineList = el('div', 'timeline-list');
  events.forEach((ev) => {
    const item = el('div', 'timeline-item');
    item.innerHTML = `
      <div class="timeline-dot"></div>
      <div class="timeline-content">
        <div class="timeline-date">${ev.date}</div>
        <h4>${ev.title}</h4>
        <p>${ev.detail}</p>
        <span class="warning-source">Sursă: ${ev.source}</span>
      </div>
    `;
    timelineList.appendChild(item);
  });
  timelinePanel.appendChild(timelineList);
  timelinePanel.appendChild(createSourceFooter('Cronologie agregată din surse reale disponibile', nowStr));
  sections.appendChild(timelinePanel);

  root.appendChild(sections);

  saveRecentVin({
    vin,
    title: [summary.make, summary.model].filter(Boolean).join(' ') || `VIN ${structure.wmi}`,
    year: summary.year || ''
  });
}

async function initReportPage() {
  const root = document.getElementById('report-root');
  if (!root) return;

  const params = new URLSearchParams(window.location.search);
  const rawVin = params.get('vin') || '';
  const check = validateVin(rawVin);

  const printBtn = document.getElementById('btn-print-report');
  const copyBtn = document.getElementById('btn-copy-link');

  if (printBtn) printBtn.addEventListener('click', () => window.print());
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Linkul raportului a fost copiat în clipboard!');
      } catch {
        showToast('Copiază URL-ul direct din bara browserului.');
      }
    });
  }

  if (!rawVin) {
    root.innerHTML = `
      <div class="report-panel" style="margin-top:28px;">
        <h2 style="margin-bottom:8px;">Verifică o serie VIN</h2>
        <p style="color:#475569;margin-bottom:18px;">Introdu seria de șasiu (17 caractere) pentru a genera raportul complet în stil carVertical:</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px;">
          <input id="inline-vin-input" type="text" maxlength="17" class="form-control" style="max-width:340px;font-family:var(--font-mono);text-transform:uppercase;background:#fff;color:#0f172a;border-color:#cbd5e1;" placeholder="Ex: 5YJ3E1EA7JF000001" />
          <button id="inline-vin-btn" class="btn btn-primary" type="button">VERIFICĂ MAȘINA</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:0.85rem;color:#475569;">
          <span>Testează rapid:</span>
          <a class="quick-nav-pill" href="raport.html?vin=5YJ3E1EA7JF000001">Tesla Model 3 (5YJ3E1EA7JF000001)</a>
          <a class="quick-nav-pill" href="raport.html?vin=WBA3A5C50DF358281">BMW 328i (WBA3A5C50DF358281)</a>
          <a class="quick-nav-pill" href="raport.html?vin=1FA6P8CF5H5300001">Ford Mustang (1FA6P8CF5H5300001)</a>
        </div>
      </div>
    `;
    document.getElementById('inline-vin-btn')?.addEventListener('click', () => {
      const val = (document.getElementById('inline-vin-input')?.value || '').trim().toUpperCase();
      if (val) window.location.href = `raport.html?vin=${encodeURIComponent(val)}`;
    });
    return;
  }

  if (!check.valid) {
    renderErrorState(root, 'Serie VIN invalidă', check.message);
    return;
  }

  const vin = check.vin;
  const structure = parseVinStructure(vin);

  try {
    const decoded = await decodeVinFromNhtsa(vin);
    const { make, model, year, series } = decoded.summary;
    const [recallsResult, complaintsResult, safetyResult] = await Promise.all([
      fetchNhtsaRecalls(make, model, year),
      fetchNhtsaComplaints(make, model, year),
      fetchNhtsaSafetyRatings(make, model, year)
    ]);

    const photoResult = await fetchRepresentativeModelPhoto(
      make,
      model,
      year,
      series,
      safetyResult.rating?.VehiclePicture
    );

    const renderCurrent = () => renderDashboard(root, vin, structure, decoded, recallsResult, complaintsResult, safetyResult, photoResult);
    renderCurrent();
    window.addEventListener('autocheck-lang-changed', renderCurrent);
  } catch (err) {
    renderErrorState(
      root,
      'Nu am putut obține datele de la NHTSA',
      err?.message || 'A apărut o eroare de rețea la interogarea serverului gratuit NHTSA.'
    );
  }
}

document.addEventListener('DOMContentLoaded', initReportPage);
