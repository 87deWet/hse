/* ================================================================
   HSE MANAGEMENT SYSTEM
   Developed by M de Wet
   Flexible, user-configurable — all lists, registers, formats
   defined by the user during setup.
   ================================================================ */
'use strict';

const STORE_KEY = 'hse_v1';

/* ----------------------------------------------------------------
   DEFAULT DATABASE — every collection starts empty;
   user builds their own lists during Setup.
   ---------------------------------------------------------------- */
function defaultDB() {
  return {
    /* ---- SYSTEM SETTINGS (set during Setup) ---- */
    setup: {
      systemName:       'HSE Management System',
      developedBy:      'Developed by M de Wet',
      company:          '',
      tradingAs:        '',
      address:          '',
      city:             '',
      province:         '',
      postal:           '',
      country:          'South Africa',
      phone:            '',
      email:            '',
      website:          '',
      logo:             '',
      accentColor:      '#F5C400',
      /* Company registration / legal details */
      regNumber:        '',   // CIPC company registration number
      vatNumber:        '',
      coidNumber:       '',   // Compensation Fund / COID registration (letter of good standing)
      fscmNumber:       '',   // FEM / industry-specific registration if applicable
      /* Document numbering */
      docNumberFormat:  '{PREFIX}-{YEAR}-{SEQ}',   // tokens: {PREFIX} {YEAR} {MONTH} {SEQ}
      docPrefix:        'HSE',
      docSeqNext:       1001,
      docSeqPad:        4,
      /* Letterhead / header & footer designer */
      letterhead: {
        headerStyle:        'classic',   // classic | modern | centered | minimal | split
        logoPosition:       'right',     // left | right | center
        logoWidthMm:        32,
        logoMaxHeightMm:    20,
        headerBorderWidth:  3,
        headerBorderColor:  '#F5C400',
        showAddressInHeader:true,
        showRegNosInHeader: false,
        showTaglineInHeader:false,
        tagline:            '',
        fontFamily:         "Calibri, Arial, sans-serif",
        bodyFontSizePt:     11,
        marginTopMm:        15,
        marginBottomMm:     15,
        marginSideMm:       12,
        footerStyle:        'full',      // full | minimal | none
        showDocNumber:      true,
        showRevision:       true,
        showEffectiveDate:  true,
        showPageNumbers:    true,
        showControlledCopy: true,
        showRegNosInFooter: true,
        controlledCopyText: 'CONTROLLED DOCUMENT — Uncontrolled if printed or saved outside the HSE system',
        footerCustomText:   '',
      },
      /* User-defined lists */
      departments:      [],   // e.g. ['Melting','Engineering','HR']
      workAreas:        [],   // e.g. ['Furnace Bay','Workshop A']
      documentTypes:    [],   // e.g. ['Procedure','Work Instruction','Form']
      permitTypes:      [],   // e.g. ['Hot Work','Confined Space']
      inspectionTypes:  [],   // e.g. ['Daily Safety Walk','Fire Equipment Check']
      riskCategories:   [],   // e.g. ['Safety','Environmental','Health']
      contractorChecklistItems: [], // items every contractor must provide
      inductionSections: [],  // sections for the induction module
      customRegisters:  [],   // [{id, name, columns:[]}]
      rewardTypes:      [],   // e.g. ['Safety Star','Zero LTI Month']
      regulatoryRefs:   [],   // e.g. ['OHS Act s8','ISO 45001 §6.1']
      setupDone:        false,
    },

    /* ---- RISK REGISTER ---- */
    risks:            [],   // full risk register entries

    /* ---- INCIDENTS ---- */
    incidents:        [],

    /* ---- INSPECTIONS ---- */
    inspections:      [],

    /* ---- PERMITS ---- */
    permits:          [],

    /* ---- NCRs / CORRECTIVE ACTIONS ---- */
    ncrs:             [],

    /* ---- AUDITS ---- */
    audits:           [],

    /* ---- PPE ---- */
    ppeItems:         [],
    ppeIssues:        [],

    /* ---- TRAINING ---- */
    trainingRecords:  [],

    /* ---- MEDICAL ---- */
    medicalRecords:   [],

    /* ---- EMPLOYEES (full profile) ---- */
    employees:        [],

    /* ---- INDUCTIONS ---- */
    inductions:       [],   // completed inductions (employee/visitor/contractor)

    /* ---- CONTRACTORS ---- */
    contractors:      [],
    contractorDocs:   [],   // per-contractor compliance documents

    /* ---- LEGAL REGISTER ---- */
    legalRegister:    [],

    /* ---- LEGAL APPOINTMENTS ---- */
    appointments:     [],

    /* ---- ENVIRONMENTAL ---- */
    envMonitoring:    [],

    /* ---- EMERGENCY ---- */
    drills:           [],
    emergencyPlans:   [],

    /* ---- SHE COMMITTEE ---- */
    sheMeetings:      [],

    /* ---- DOCUMENT REGISTER + UPLOADS ---- */
    docRegister:      [],
    uploadedDocs:     [],

    /* ---- CHECKLISTS ---- */
    checklists:       [],   // checklist templates
    checklistResults: [],   // completed checklist instances

    /* ---- CUSTOM REGISTERS ---- */
    customData:       {},   // keyed by register id

    /* ---- REWARDS ---- */
    rewards:          [],

    /* ---- MONTHLY STATS ---- */
    monthlyStats:     [],
    reportSettings:   { hoursPerWorkerPerMonth: 176, workerCount: 0 },
  };
}

/* ---- Load / Save ---- */
let DB = (() => {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return deepMerge(defaultDB(), JSON.parse(raw));
  } catch(e) { console.error('Load error', e); }
  return defaultDB();
})();

function saveDB() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); }
  catch(e) {
    if (e.name === 'QuotaExceededError' || String(e).includes('quota')) {
      alert('Storage is nearly full. Please backup your data and remove large uploaded files.');
    } else { console.error('Save error', e); }
  }
}

function deepMerge(base, over) {
  if (Array.isArray(base)) return Array.isArray(over) ? over : base;
  const out = { ...base };
  for (const k in over) {
    if (over[k] !== null && typeof over[k] === 'object' && !Array.isArray(over[k]) &&
        base[k] !== null && typeof base[k] === 'object' && !Array.isArray(base[k])) {
      out[k] = deepMerge(base[k], over[k]);
    } else { out[k] = over[k]; }
  }
  return out;
}

/* ----------------------------------------------------------------
   UTILITIES
   ---------------------------------------------------------------- */
function uid(p)  { return (p||'x')+'_'+Math.random().toString(36).slice(2,9)+Date.now().toString(36); }
function today() { return new Date().toISOString().slice(0,10); }
function esc(s)  {
  if (s == null) return '';
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function fmtDate(d) {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-ZA',{day:'2-digit',month:'short',year:'numeric'}); }
  catch(e) { return d; }
}
function daysUntil(d) {
  if (!d) return null;
  return Math.round((new Date(d) - new Date()) / 86400000);
}
function duePill(d) {
  if (!d) return '<span class="pill pill-grey">—</span>';
  const n = daysUntil(d);
  if (n < 0)   return `<span class="pill pill-red">Overdue ${Math.abs(n)}d</span>`;
  if (n <= 30) return `<span class="pill pill-amber">Due in ${n}d</span>`;
  return `<span class="pill pill-green">${fmtDate(d)}</span>`;
}
function pill(label, type) {
  const map = {
    green:'pill-green', red:'pill-red', amber:'pill-amber',
    blue:'pill-blue', grey:'pill-grey', yellow:'pill-yellow'
  };
  const statusMap = {
    'Open':'red','Overdue':'red','Non-Conformance':'red','Failed':'red','Revoked':'red','Expired':'red','Critical':'red',
    'Pending':'amber','In Progress':'amber','Due Soon':'amber','Under Review':'amber','Awaiting':'amber','High':'amber',
    'Closed':'green','Compliant':'green','Approved':'green','Active':'green','Pass':'green','Complete':'green','Current':'green','Low':'green',
    'Draft':'grey','N/A':'grey','Suspended':'grey','Medium':'blue',
    'Very High':'red','Very Low':'green'
  };
  const cls = type ? (map[type]||'pill-grey') : (statusMap[label]||'pill-grey');
  return `<span class="pill ${cls}">${esc(label||'—')}</span>`;
}
function toast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  document.getElementById('toast-msg').textContent = msg;
  t.classList.add('show');
  clearTimeout(window._tt);
  window._tt = setTimeout(() => t.classList.remove('show'), 3000);
}

/* ---- Document number generator ---- */
function genDocNumber() {
  const s   = DB.setup;
  const fmt = s.docNumberFormat || '{PREFIX}-{YEAR}-{SEQ}';
  const now = new Date();
  const seq = String(s.docSeqNext || 1001).padStart(Number(s.docSeqPad)||4, '0');
  let num = fmt
    .replace('{PREFIX}', s.docPrefix || 'HSE')
    .replace('{YEAR}',   now.getFullYear())
    .replace('{MONTH}',  String(now.getMonth()+1).padStart(2,'0'))
    .replace('{SEQ}',    seq);
  s.docSeqNext = (s.docSeqNext || 1001) + 1;
  saveDB();
  return num;
}

/* ---- Risk matrix ---- */
function riskLevel(score) {
  if (score >= 60) return { label:'Very High', cls:'risk-vh', color:'#B5271E' };
  if (score >= 30) return { label:'High',      cls:'risk-h',  color:'#D45A10' };
  if (score >= 15) return { label:'Medium',    cls:'risk-m',  color:'#C97D10' };
  if (score >= 5)  return { label:'Low',       cls:'risk-l',  color:'#5BA03A' };
  return             { label:'Very Low', cls:'risk-vl', color:'#1A7A4A' };
}
function calcRisk(severity, probability, exposure) {
  const score = Number(severity||0) * Number(probability||0) * Number(exposure||0);
  return { score, ...riskLevel(score) };
}
function calcResidual(initial, effectiveness) {
  const eff = Math.min(100, Math.max(0, Number(effectiveness||0)));
  const residualScore = Math.round(initial * (1 - eff/100));
  return { score: residualScore, effectiveness: eff, ...riskLevel(residualScore) };
}

/* ---- Frequency rates (LTIFR etc) ---- */
function calcRates(mh, lti, mtc, dartDays, restricted, daysLost) {
  const h = Number(mh) || 1;
  return {
    LTIFR:  +((Number(lti||0)  * 200000 / h).toFixed(3)),
    MTCFR:  +((Number(mtc||0)  * 200000 / h).toFixed(3)),
    DARTFR: +((((Number(dartDays||0)+Number(restricted||0))) * 200000 / h).toFixed(3)),
    TRIFR:  +(((Number(lti||0)+Number(mtc||0)) * 200000 / h).toFixed(3)),
    SR:     +((Number(daysLost||0) * 1000000 / h).toFixed(3)),
  };
}

/* ----------------------------------------------------------------
   MODALS
   ---------------------------------------------------------------- */
function modal(id) {
  let m = document.getElementById(id);
  if (!m) {
    m = document.createElement('div');
    m.className = 'modal-bg'; m.id = id;
    m.innerHTML = `<div class="modal">
      <div class="modal-head"><h3></h3><button class="modal-x" onclick="closeModal('${id}')">&times;</button></div>
      <div class="modal-body scrollbar-thin"></div>
      <div class="modal-foot"></div>
    </div>`;
    m.onclick = e => { if (e.target === m) closeModal(id); };
    document.body.appendChild(m);
  }
  return m;
}
function openModal(id, title, body, foot, wide) {
  const m = modal(id);
  m.querySelector('.modal-head h3').textContent = title;
  m.querySelector('.modal-body').innerHTML = body;
  m.querySelector('.modal-foot').innerHTML = foot ||
    `<button class="btn" onclick="closeModal('${id}')">Close</button>`;
  if (wide) m.querySelector('.modal').style.maxWidth = wide;
  m.classList.add('open');
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) { m.classList.remove('open'); m.querySelector('.modal').style.maxWidth = ''; }
}

/* ---- Compliance strip ---- */
function complianceStrip(arr, dateField, label) {
  const now = new Date();
  const active = arr.filter(r => r.status !== 'Closed' && r.status !== 'Complete' && r.status !== 'Revoked');
  const overdue  = active.filter(r => r[dateField] && new Date(r[dateField]) < now).length;
  const dueSoon  = active.filter(r => { const d = daysUntil(r[dateField]); return d !== null && d >= 0 && d <= 30; }).length;
  const ok       = Math.max(0, active.length - overdue - dueSoon);
  return `<div class="cs-strip">
    <div class="cs-cell red"><div class="cs-dot"></div><div class="cs-num">${overdue}</div><div class="cs-lbl"><strong>Overdue</strong>${label||''}</div></div>
    <div class="cs-cell amber"><div class="cs-dot"></div><div class="cs-num">${dueSoon}</div><div class="cs-lbl"><strong>Due ≤30 days</strong>attention needed</div></div>
    <div class="cs-cell green"><div class="cs-dot"></div><div class="cs-num">${ok}</div><div class="cs-lbl"><strong>On Track</strong>compliant</div></div>
  </div>`;
}

/* ----------------------------------------------------------------
   EXPORT ENGINE — 100% offline, no CDN needed
   Fully driven by DB.setup.letterhead so every export (Print, PDF,
   Word) shares one auto-fitting, repeating header/footer design.
   ---------------------------------------------------------------- */
let PREV = null; // current preview context

function LH_SETTINGS(override) {
  return Object.assign({}, DB.setup.letterhead || {}, override || {});
}

/* Builds the full print CSS from the current (or previewed) letterhead settings */
function buildExportCSS(override) {
  const s  = DB.setup;
  const lh = LH_SETTINGS(override);
  const accent = lh.headerBorderColor || s.accentColor || '#F5C400';
  return `
  body{font-family:${lh.fontFamily||'Calibri,Arial,sans-serif'};font-size:${lh.bodyFontSizePt||11}pt;color:#1a1a1a;margin:0}
  .doc-wrap{width:100%;border-collapse:collapse}
  .doc-wrap > thead > tr > td, .doc-wrap > tfoot > tr > td{padding:0}
  .doc-wrap > tbody > tr > td{padding:0}
  .doc-body-inner{padding:2mm ${lh.marginSideMm||12}mm 4mm}
  h1{font-size:15pt;color:#0D1B2A;margin:0 0 4px}
  h2{font-size:12.5pt;color:#0D1B2A;margin:16px 0 6px;border-bottom:1px solid #e2e6ec;padding-bottom:3px}
  h3{font-size:11pt;color:#0D1B2A;margin:12px 0 5px}
  p{margin:0 0 8px;line-height:1.6}

  /* ---- HEADER (letterhead) ---- */
  .lh{padding:${lh.marginTopMm||15}mm ${lh.marginSideMm||12}mm 8px;border-bottom:${lh.headerBorderWidth||3}px solid ${accent};margin-bottom:14px}
  .lh-row{display:flex;align-items:center;gap:14px}
  .lh-biz{font-size:15pt;font-weight:bold;color:#0D1B2A;line-height:1.25}
  .lh-tagline{font-size:9pt;font-style:italic;color:#888;margin-top:1px}
  .lh-meta{font-size:8.5pt;color:#666;margin-top:3px;line-height:1.5}
  .lh img{width:${lh.logoWidthMm||32}mm;max-height:${lh.logoMaxHeightMm||20}mm;object-fit:contain;display:block}
  .lh.lh-classic .lh-row{justify-content:space-between}
  .lh.lh-classic .lh-logo{order:2}
  .lh.lh-classic.logo-left .lh-row{flex-direction:row-reverse}
  .lh.lh-modern{background:#0D1B2A;border-bottom:${lh.headerBorderWidth||3}px solid ${accent};margin-left:-${lh.marginSideMm||12}mm;margin-right:-${lh.marginSideMm||12}mm;padding-left:${lh.marginSideMm||12}mm;padding-right:${lh.marginSideMm||12}mm}
  .lh.lh-modern .lh-biz{color:#fff}
  .lh.lh-modern .lh-meta{color:#c3cad6}
  .lh.lh-modern .lh-row{justify-content:space-between}
  .lh.lh-modern.logo-left .lh-row{flex-direction:row-reverse}
  .lh.lh-centered .lh-row{flex-direction:column;align-items:center;text-align:center}
  .lh.lh-centered .lh-meta{margin-top:5px}
  .lh.lh-minimal{padding-top:${Math.max(6,(lh.marginTopMm||15)/2)}mm;padding-bottom:5px;border-bottom-width:1px}
  .lh.lh-minimal .lh-row{justify-content:space-between;align-items:center}
  .lh.lh-minimal .lh-biz{font-size:11.5pt}
  .lh.lh-minimal img{width:${Math.min(lh.logoWidthMm||32,20)}mm;max-height:12mm}
  .lh.lh-split{padding:0}
  .lh.lh-split .lh-band{background:${accent};height:6px;width:100%}
  .lh.lh-split .lh-row{justify-content:space-between;padding:${lh.marginTopMm||15}mm ${lh.marginSideMm||12}mm 8px}

  .doc-title{font-size:13pt;font-weight:bold;text-transform:uppercase;letter-spacing:.5px;color:#0D1B2A;margin:0 0 10px;border-left:4px solid ${accent};padding-left:8px;page-break-after:avoid}
  .meta-grid{display:grid;grid-template-columns:1fr 1fr;gap:3px 16px;margin-bottom:12px;font-size:10pt;padding:8px 10px;background:#f7f8fa;border:1px solid #eceff3;border-radius:4px}
  .meta-grid .k{color:#888}
  .body-text{font-size:${lh.bodyFontSizePt||11}pt;line-height:1.7;white-space:pre-wrap;margin-bottom:14px}
  table.datatable, table.datatable + table{width:100%;border-collapse:collapse;margin-bottom:12px;font-size:10pt}
  table{page-break-inside:auto}
  tr{page-break-inside:avoid;page-break-after:auto}
  th{background:#0D1B2A;color:#fff;padding:5px 7px;text-align:left;font-size:9pt;text-transform:uppercase}
  td{padding:5px 7px;border-bottom:1px solid #e0e0e0;vertical-align:top}
  tr:nth-child(even) td{background:#f9f9f9}
  .sec{margin-bottom:14px}
  .sign{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:36px;page-break-inside:avoid}
  .sign-line{border-top:1px solid #999;padding-top:4px;font-size:9pt;color:#777}

  /* ---- FOOTER ---- */
  .doc-footer{padding:6px ${lh.marginSideMm||12}mm ${lh.marginBottomMm||15}mm;border-top:1px solid #e2e6ec;font-size:8pt;color:#8a93a0}
  .doc-footer .df-row{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
  .doc-footer .df-controlled{text-align:center;font-weight:600;letter-spacing:.3px;color:#a3792a;margin-top:3px;font-size:7.5pt}
  .doc-footer .df-regs{margin-top:2px;font-size:7.5pt;color:#a7afba}

  .risk-vh{background:#B5271E;color:#fff;padding:2px 7px;border-radius:3px;font-size:9pt}
  .risk-h{background:#D45A10;color:#fff;padding:2px 7px;border-radius:3px;font-size:9pt}
  .risk-m{background:#C97D10;color:#fff;padding:2px 7px;border-radius:3px;font-size:9pt}
  .risk-l{background:#5BA03A;color:#fff;padding:2px 7px;border-radius:3px;font-size:9pt}
  .risk-vl{background:#1A7A4A;color:#fff;padding:2px 7px;border-radius:3px;font-size:9pt}
  @page{size:A4;margin:0}
  @media print{body{margin:0}}
  `;
}
/* Kept for any legacy reference */
const EXPORT_CSS = '';

function buildLH(override) {
  const s  = DB.setup;
  const lh = LH_SETTINGS(override);
  const addr = [s.address,s.city,s.province,s.postal,s.country].filter(Boolean).join(', ');
  const regBits = [
    s.regNumber?  'Reg No: '+esc(s.regNumber)  : '',
    s.vatNumber?  'VAT No: '+esc(s.vatNumber)  : '',
    s.coidNumber? 'COID No: '+esc(s.coidNumber): '',
  ].filter(Boolean).join('&nbsp;&nbsp;|&nbsp;&nbsp;');
  const bizBlock = `<div>
      <div class="lh-biz">${esc(s.company||s.systemName||'HSE System')}</div>
      ${lh.showTaglineInHeader && lh.tagline ? `<div class="lh-tagline">${esc(lh.tagline)}</div>` : ''}
      <div class="lh-meta">
        ${lh.showAddressInHeader && addr ? esc(addr)+'<br>' : ''}
        ${s.phone?'Tel: '+esc(s.phone)+'&nbsp;&nbsp;':''}${s.email?'Email: '+esc(s.email):''}${s.website?'&nbsp;&nbsp;'+esc(s.website):''}
        ${lh.showRegNosInHeader && regBits ? '<br>'+regBits : ''}
      </div>
    </div>`;
  const logoBlock = s.logo ? `<div class="lh-logo"><img src="${s.logo}" alt="logo"></div>` : '<div class="lh-logo"></div>';
  const style = lh.headerStyle || 'classic';
  const posCls = lh.logoPosition === 'left' ? ' logo-left' : '';

  if (style === 'split') {
    return `<div class="lh lh-split${posCls}"><div class="lh-band"></div><div class="lh-row">${lh.logoPosition==='left'?logoBlock+bizBlock:bizBlock+logoBlock}</div></div>`;
  }
  if (style === 'centered') {
    return `<div class="lh lh-centered"><div class="lh-row">${logoBlock}${bizBlock}</div></div>`;
  }
  return `<div class="lh lh-${style}${posCls}"><div class="lh-row">${bizBlock}${logoBlock}</div></div>`;
}

function buildFooterHtml(metaKV, docMeta, override) {
  const s  = DB.setup;
  const lh = LH_SETTINGS(override);
  if (lh.footerStyle === 'none') return '';
  const meta = metaKV || {};
  const findVal = re => { const k = Object.keys(meta).find(k=>re.test(k)); return k ? meta[k] : ''; };
  const docNo   = (docMeta && docMeta.docNumber) || findVal(/^ref$|doc.?no|reference/i) || '';
  const rev     = (docMeta && docMeta.revision)  || findVal(/rev(ision)?$/i) || '0';
  const effDate = (docMeta && docMeta.effectiveDate) || findVal(/date/i) || fmtDate(today());

  const regBits = [
    s.regNumber?  'Reg: '+esc(s.regNumber)  : '',
    s.vatNumber?  'VAT: '+esc(s.vatNumber)  : '',
    s.coidNumber? 'COID: '+esc(s.coidNumber): '',
  ].filter(Boolean).join('&nbsp;&nbsp;·&nbsp;&nbsp;');

  if (lh.footerStyle === 'minimal') {
    return `<div class="doc-footer"><div class="df-row"><span>${esc(s.company||s.systemName||'')}</span><span>${fmtDate(today())}</span></div></div>`;
  }

  const left  = `${esc(s.company||s.systemName||'')} &bull; ${esc(s.developedBy||'Developed by M de Wet')}`;
  const right = [
    lh.showDocNumber && docNo ? 'Doc No: '+esc(docNo) : '',
    lh.showRevision          ? 'Rev: '+esc(rev)       : '',
    lh.showEffectiveDate     ? esc(effDate)           : '',
    lh.showPageNumbers       ? 'Page <span class="pagenum"></span>' : '',
  ].filter(Boolean).join('&nbsp;&nbsp;|&nbsp;&nbsp;');

  return `<div class="doc-footer">
    <div class="df-row"><span>${left}</span><span>${right}</span></div>
    ${lh.showRegNosInFooter && regBits ? `<div class="df-regs">${regBits}</div>` : ''}
    ${lh.showControlledCopy && lh.controlledCopyText ? `<div class="df-controlled">${esc(lh.controlledCopyText)}</div>` : ''}
    ${lh.footerCustomText ? `<div class="df-regs">${esc(lh.footerCustomText)}</div>` : ''}
  </div>`;
}

/* Wraps header + content + footer in a table so the header/footer
   repeat automatically on every printed/PDF page (thead/tfoot repeat
   across page breaks in all major browsers), and the logo/letterhead
   auto-fits via the CSS above instead of being fixed pixel sizes. */
function buildDocHtml(title, content, metaKV, docMeta, override) {
  const meta = metaKV ? Object.entries(metaKV).map(([k,v])=>`<div class="k">${k}:</div><div>${v}</div>`).join('') : '';
  const header = buildLH(override);
  const footer = buildFooterHtml(metaKV, docMeta, override);
  const body = `<div class="doc-body-inner">
      <div class="doc-title">${esc(title)}</div>
      ${meta?`<div class="meta-grid">${meta}</div>`:''}
      <div class="sec">${content}</div>
      <div class="sign"><div class="sign-line">Prepared by / Date</div><div class="sign-line">Authorised by / Date</div></div>
    </div>`;
  return `<table class="doc-wrap"><thead><tr><td>${header}</td></tr></thead>
    <tfoot><tr><td>${footer}</td></tr></tfoot>
    <tbody><tr><td>${body}</td></tr></tbody></table>`;
}

function previewDoc(title, content, metaKV, docMeta) {
  PREV = { title, content, metaKV, docMeta };
  const inner = buildDocHtml(title, content, metaKV, docMeta);
  openModal('previewModal', 'Preview — ' + title,
    `<div class="doc-preview-wrap"><div class="doc-page" id="doc-page"><style>#doc-page{padding:0}</style>${inner}</div></div>`,
    `<button class="btn" onclick="closeModal('previewModal')">Close</button>
     <button class="btn" onclick="doPrint()">&#128438; Print</button>
     <button class="btn" onclick="doWord()">Save as Word</button>
     <button class="btn btn-accent" onclick="doExcel()">Save as Excel</button>
     <button class="btn btn-primary" onclick="doPDF()">Save as PDF</button>`,
    '880px');
}

function doPrint() {
  const inner = buildDocHtml(PREV.title, PREV.content, PREV.metaKV, PREV.docMeta);
  const w = window.open('','_blank');
  w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${esc(PREV.title)}</title><style>${buildExportCSS()}</style></head><body>${inner}</body></html>`);
  w.document.close(); setTimeout(()=>{ w.focus(); w.print(); }, 400);
}

function doPDF() {
  const fn = (PREV.title||'HSE').replace(/[^a-z0-9\-_]/gi,'_');
  const inner = buildDocHtml(PREV.title, PREV.content, PREV.metaKV, PREV.docMeta);
  const w = window.open('','_blank');
  w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${fn}</title>
    <style>${buildExportCSS()} @media print{body{margin:0};-webkit-print-color-adjust:exact;print-color-adjust:exact}</style>
    <script>window.onload=function(){document.title='${fn}';setTimeout(function(){window.print();},350);}<\/script>
    </head><body>${inner}</body></html>`);
  w.document.close();
  toast('Print dialog opened — choose "Save as PDF" as destination');
}

/* Word export uses real mso header/footer sections so the letterhead
   repeats on every page with genuine Word PAGE / NUMPAGES fields —
   this is the export that gives true "page X of Y" numbering. */
function doWord() {
  const s   = DB.setup;
  const lh  = LH_SETTINGS();
  const header = buildLH();
  const footer = buildFooterHtml(PREV.metaKV, PREV.docMeta).replace(
    '<span class="pagenum"></span>',
    `<span style="mso-field-code:' PAGE '"></span> of <span style="mso-field-code:' NUMPAGES '"></span>`
  );
  const meta = PREV.metaKV ? Object.entries(PREV.metaKV).map(([k,v])=>`<div class="k">${k}:</div><div>${v}</div>`).join('') : '';
  const body = `<div class="doc-body-inner">
      <div class="doc-title">${esc(PREV.title)}</div>
      ${meta?`<div class="meta-grid">${meta}</div>`:''}
      <div class="sec">${PREV.content}</div>
      <div class="sign"><div class="sign-line">Prepared by / Date</div><div class="sign-line">Authorised by / Date</div></div>
    </div>`;
  const html = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="UTF-8"><title>${esc(PREV.title)}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->
<style>
${buildExportCSS()}
@page Section1{size:21cm 29.7cm;margin:${lh.marginTopMm||15}mm ${lh.marginSideMm||12}mm ${lh.marginBottomMm||15}mm ${lh.marginSideMm||12}mm;
  mso-header-margin:8mm;mso-footer-margin:8mm;mso-header:h1;mso-footer:f1}
div.Section1{page:Section1}
.lh, .doc-footer{margin:0}
</style>
</head><body>
<div style="mso-element:header" id="h1"><p style="margin:0">${header}</p></div>
<div style="mso-element:footer" id="f1"><p style="margin:0">${footer}</p></div>
<div class="Section1">${body}</div>
</body></html>`;
  triggerDL(new Blob(['\uFEFF'+html],{type:'application/vnd.ms-word;charset=utf-8'}),
    (PREV.title||'HSE').replace(/[^a-z0-9\-_]/gi,'_')+'.doc');
  toast('Word document saved — letterhead repeats on every page with live page numbers');
}

function doExcel() {
  // Extract tables from the current preview
  const page = document.getElementById('doc-page');
  const tables = page ? page.querySelectorAll('table') : [];
  const allRows = [
    [DB.setup.company||DB.setup.systemName||'HSE System'],
    [PREV.title||''],
    [fmtDate(today())],
    []
  ];
  if (tables.length) {
    tables.forEach(tbl => {
      tbl.querySelectorAll('tr').forEach(tr => {
        allRows.push([...tr.querySelectorAll('th,td')].map(td => td.innerText.trim()));
      });
      allRows.push([]);
    });
  }
  buildAndDownloadXLS(allRows, (PREV.title||'HSE').replace(/[^a-z0-9\-_]/gi,'_')+'.xls');
}

/* Export a 2D array as SpreadsheetML .xls — no library needed */
function exportXLS(rows, filename) {
  buildAndDownloadXLS([
    [DB.setup.company||DB.setup.systemName||'HSE System'],
    [filename.replace(/\.xls$/i,'')],
    [fmtDate(today())],
    [],
    ...rows
  ], filename);
}

function buildAndDownloadXLS(rows, filename) {
  function xe(v) {
    if (v == null) return '';
    return String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function cellXML(v, styleId) {
    const s = styleId ? ` ss:StyleID="${styleId}"` : '';
    const n = Number(v);
    const isNum = v !== '' && v != null && !isNaN(n) && String(v).trim() !== '';
    return `<Cell${s}><Data ss:Type="${isNum?'Number':'String'}">${xe(isNum?n:v)}</Data></Cell>`;
  }
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Styles>
  <Style ss:ID="T"><Font ss:Bold="1" ss:Size="13" ss:Color="#0D1B2A"/></Style>
  <Style ss:ID="S"><Font ss:Size="10" ss:Color="#888888"/></Style>
  <Style ss:ID="H"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#0D1B2A" ss:Pattern="Solid"/></Style>
  <Style ss:ID="B"><Font ss:Bold="1"/></Style>
</Styles>
<Worksheet ss:Name="Data"><Table ss:DefaultColumnWidth="110">`;

  rows.forEach((row, ri) => {
    if (!row || (Array.isArray(row) && row.every(c => c==='' || c==null))) {
      xml += `<Row ss:Height="5"><Cell><Data ss:Type="String"></Data></Cell></Row>`;
      return;
    }
    const cells = Array.isArray(row) ? row : [row];
    // Heuristic: row 0 = title, row 1 = subtitle, row 2 = date, headers = all SHORT UPPERCASE
    const isTitle  = ri === 0;
    const isSub    = ri === 1 || ri === 2;
    const isHeader = !isTitle && !isSub && cells.length > 1 &&
      cells.every(c => !c || (String(c).length < 50 && String(c) === String(c).toUpperCase()));
    const style = isTitle ? 'T' : isSub ? 'S' : isHeader ? 'H' : '';
    xml += `<Row${isTitle?' ss:Height="20"':isHeader?' ss:Height="16"':''}>${cells.map(c=>cellXML(c,style)).join('')}</Row>`;
  });

  xml += `</Table><WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel">
    <FreezePanes/><FrozenNoSplit/><SplitHorizontal>4</SplitHorizontal>
    <TopRowBottomPane>4</TopRowBottomPane></WorksheetOptions>
  </Worksheet></Workbook>`;

  triggerDL(new Blob([xml],{type:'application/vnd.ms-excel;charset=utf-8'}), filename);
  toast('Excel file saved — opens in Excel or LibreOffice');
}

function triggerDL(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a   = document.createElement('a');
  a.href = url; a.download = filename; a.style.display = 'none';
  document.body.appendChild(a); a.click();
  setTimeout(()=>{ URL.revokeObjectURL(url); document.body.removeChild(a); }, 1000);
}

/* ---- Backup / Restore ---- */
function backupData() {
  triggerDL(new Blob([JSON.stringify(DB,null,2)],{type:'application/json'}),
    `HSE_backup_${today()}.json`);
  toast('Backup saved');
}
function triggerRestore() { document.getElementById('restore-input').click(); }
function restoreData(input) {
  const file = input.files[0]; if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const p = JSON.parse(r.result);
      if (!confirm('Replace ALL current data with this backup?')) return;
      DB = deepMerge(defaultDB(), p);
      saveDB(); applyBrand(); renderNav(); navigate('dashboard');
      toast('Backup restored');
    } catch(e) { toast('Invalid backup file'); }
  };
  r.readAsText(file); input.value = '';
}

/* ---- Delete helper ---- */
function deleteRec(collection, id, viewId) {
  if (!confirm('Permanently delete this record?')) return;
  if (Array.isArray(DB[collection])) DB[collection] = DB[collection].filter(r=>r.id!==id);
  saveDB(); navigate(viewId || CURRENT_VIEW); toast('Record deleted');
}

/* ----------------------------------------------------------------
   NAVIGATION
   ---------------------------------------------------------------- */
const NAV_STRUCTURE = [
  { section:'Overview', items:[
    { id:'dashboard',    icon:'⬡',  label:'Dashboard' },
    { id:'setup',        icon:'⚙',  label:'System Setup' },
    { id:'letterhead',   icon:'🖹',  label:'Letterhead Designer' },
  ]},
  { section:'Risk & Legal', items:[
    { id:'risks',        icon:'⚠',  label:'Risk Register',        key:'risks',        dateKey:'reviewDate' },
    { id:'legal',        icon:'⚖',  label:'Legal Register',       key:'legalRegister',dateKey:'nextReviewDate' },
    { id:'appointments', icon:'✦',  label:'Legal Appointments',   key:'appointments', dateKey:'expiryDate' },
  ]},
  { section:'Operations', items:[
    { id:'incidents',    icon:'🔴', label:'Incidents',            key:'incidents',    dateKey:'dueDate' },
    { id:'inspections',  icon:'✓',  label:'Inspections',          key:'inspections',  dateKey:'dueDate' },
    { id:'permits',      icon:'📋', label:'Permit to Work',       key:'permits',      dateKey:'expiryDate' },
    { id:'audits',       icon:'🔍', label:'Audits',               key:'audits',       dateKey:'dueDate' },
    { id:'ncrs',         icon:'⊗',  label:'NCR / Corrective Actions', key:'ncrs',    dateKey:'dueDate' },
    { id:'checklists',   icon:'☑',  label:'Checklists',           key:'checklistResults', dateKey:null },
  ]},
  { section:'People', items:[
    { id:'employees',    icon:'👤', label:'Personnel Register',   key:'employees',    dateKey:null },
    { id:'inductions',   icon:'📖', label:'Inductions',           key:'inductions',   dateKey:null },
    { id:'ppe',          icon:'🦺', label:'PPE Register',         key:'ppeItems',     dateKey:'expiryDate' },
    { id:'training',     icon:'📚', label:'Training & Competency',key:'trainingRecords',dateKey:'expiryDate' },
    { id:'medical',      icon:'🏥', label:'Medical Surveillance', key:'medicalRecords',dateKey:'nextDue' },
    { id:'rewards',      icon:'⭐', label:'HSE Rewards',          key:'rewards',      dateKey:null },
  ]},
  { section:'Environment & Emergency', items:[
    { id:'environment',  icon:'🌿', label:'Environmental',        key:'envMonitoring',dateKey:'nextDue' },
    { id:'emergency',    icon:'🚨', label:'Emergency Preparedness',key:'drills',      dateKey:'nextDue' },
  ]},
  { section:'Governance', items:[
    { id:'shecommittee', icon:'👥', label:'SHE Committee',        key:'sheMeetings',  dateKey:'nextMeeting' },
    { id:'contractors',  icon:'🔧', label:'Contractors',          key:'contractors',  dateKey:null },
    { id:'documents',    icon:'📁', label:'Document Register',    key:'docRegister',  dateKey:'reviewDate' },
    { id:'uploads',      icon:'📎', label:'Document Uploads',     key:'uploadedDocs', dateKey:'expiryDate' },
    { id:'registers',    icon:'📋', label:'Custom Registers',     key:null,           dateKey:null },
    { id:'reports_monthly', icon:'📊',label:'Monthly Report',    key:null,           dateKey:null },
    { id:'reports_annual',  icon:'📈',label:'Annual Report',     key:null,           dateKey:null },
  ]},
];

let CURRENT_VIEW = 'dashboard';
const VIEWS = {};

function renderNav() {
  const nav = document.getElementById('nav-scroll');
  if (!nav) return;
  nav.innerHTML = '';
  NAV_STRUCTURE.forEach(sec => {
    const g = document.createElement('div');
    g.className = 'nav-section';
    g.innerHTML = `<div class="nav-section-label">${sec.section}</div>`;
    sec.items.forEach(item => {
      let badgeHtml = '';
      if (item.key && DB[item.key] && item.dateKey) {
        const n = DB[item.key].filter(r => {
          const d = r[item.dateKey];
          return d && daysUntil(d) < 0 &&
            r.status !== 'Closed' && r.status !== 'Complete' && r.status !== 'Revoked';
        }).length;
        if (n > 0) badgeHtml = `<span class="n-badge">${n}</span>`;
      }
      const el = document.createElement('div');
      el.className = 'nav-item' + (item.id === CURRENT_VIEW ? ' active' : '');
      el.innerHTML = `<span class="n-icon">${item.icon}</span><span class="n-label">${item.label}</span>${badgeHtml}`;
      el.onclick = () => navigate(item.id);
      g.appendChild(el);
    });
    nav.appendChild(g);
  });
}

function navigate(viewId) {
  CURRENT_VIEW = viewId;
  renderNav();
  const allItems = NAV_STRUCTURE.flatMap(s => s.items);
  const item = allItems.find(i => i.id === viewId) || {};
  document.getElementById('topbar-title').textContent = item.label || viewId;

  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  let el = document.getElementById('view-'+viewId);
  if (!el) {
    el = document.createElement('div');
    el.id = 'view-'+viewId; el.className = 'view';
    document.getElementById('canvas').appendChild(el);
  }
  el.classList.add('active');
  document.getElementById('canvas').scrollTop = 0;
  if (VIEWS[viewId]) VIEWS[viewId](el);
}

function applyBrand() {
  const s = DB.setup;
  const sysName = s.systemName || 'HSE System';
  const co = s.company || '';
  document.getElementById('brand-name').textContent  = co || sysName;
  document.getElementById('brand-sub').textContent   = sysName;
  document.getElementById('brand-footer').textContent = s.developedBy || 'Developed by M de Wet';
  document.documentElement.style.setProperty('--accent', s.accentColor || '#F5C400');
  document.documentElement.style.setProperty('--accent-dark', shadeColor(s.accentColor||'#F5C400',-30));
  const icon = document.getElementById('brand-icon');
  if (s.logo) {
    icon.innerHTML = `<img src="${s.logo}" alt="logo">`;
  } else {
    const init = (co||sysName).split(' ').filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('');
    icon.textContent = init || 'HS';
    icon.style.background = s.accentColor || '#F5C400';
  }
}
function shadeColor(hex, pct) {
  try {
    let r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
    r = Math.max(0,Math.min(255,r+Math.round(r*pct/100)));
    g = Math.max(0,Math.min(255,g+Math.round(g*pct/100)));
    b = Math.max(0,Math.min(255,b+Math.round(b*pct/100)));
    return '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
  } catch(e) { return hex; }
}

/* ---- List-builder widget (reused throughout Setup) ---- */
function listEditor(containerId, arr, placeholder, onchange) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = `
    <div class="list-editor">
      <div class="list-editor-items" id="${containerId}-items">
        ${arr.map((item,i) => `
          <div class="list-item" data-i="${i}">
            <span>${esc(item)}</span>
            <button type="button" class="btn btn-sm btn-danger" onclick="removeListItem('${containerId}',${i})">✕</button>
          </div>`).join('')}
      </div>
      <div class="flex gap-8 mt-8">
        <input type="text" id="${containerId}-new" placeholder="${esc(placeholder||'Add item...')}" style="flex:1"
          onkeydown="if(event.key==='Enter'){event.preventDefault();addListItem('${containerId}');}">
        <button type="button" class="btn btn-accent" onclick="addListItem('${containerId}')">+ Add</button>
      </div>
    </div>`;
}

function addListItem(containerId) {
  const input = document.getElementById(containerId+'-new');
  const val   = input?.value?.trim();
  if (!val) return;
  // Get current array from the data attribute on the container
  const container = document.getElementById(containerId);
  if (!container) return;
  const key = container.dataset.listKey;
  if (key) {
    const parts = key.split('.');
    let ref = DB;
    for (let i=0;i<parts.length-1;i++) ref=ref[parts[i]];
    ref[parts[parts.length-1]].push(val);
    saveDB();
    listEditor(containerId, ref[parts[parts.length-1]], container.dataset.placeholder);
    // Re-attach dataset
    document.getElementById(containerId).dataset.listKey = key;
    document.getElementById(containerId).dataset.placeholder = container.dataset.placeholder;
  }
  input.value = '';
}

function removeListItem(containerId, i) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const key = container.dataset.listKey;
  if (key) {
    const parts = key.split('.');
    let ref = DB;
    for (let j=0;j<parts.length-1;j++) ref=ref[parts[j]];
    ref[parts[parts.length-1]].splice(i,1);
    saveDB();
    listEditor(containerId, ref[parts[parts.length-1]], container.dataset.placeholder);
    document.getElementById(containerId).dataset.listKey = key;
    document.getElementById(containerId).dataset.placeholder = container.dataset.placeholder;
  }
}

function bindListEditor(containerId, dbKey, placeholder) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.dataset.listKey = dbKey;
  container.dataset.placeholder = placeholder||'Add item...';
  const parts = dbKey.split('.');
  let ref = DB;
  for (const p of parts) ref = ref[p] || [];
  listEditor(containerId, Array.isArray(ref)?ref:[], placeholder);
  document.getElementById(containerId).dataset.listKey = dbKey;
  document.getElementById(containerId).dataset.placeholder = placeholder||'Add item...';
}

/* ---- Init ---- */
function initApp() {
  applyBrand();
  renderNav();
  navigate(DB.setup.setupDone ? 'dashboard' : 'setup');
}
document.addEventListener('DOMContentLoaded', initApp);
