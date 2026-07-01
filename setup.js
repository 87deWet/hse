/* ================================================================
   HSE REPORT LAYOUT ENHANCEMENT
   Developed by M de Wet

   - Beautiful print/PDF/Word document styling
   - Comment field on every checklist item
   - Comment field on every audit criterion
   - Rich document preview with header band, section dividers,
     footer with page info, colour-coded status and risk badges
   ================================================================ */

/* ----------------------------------------------------------------
   OVERRIDE EXPORT_CSS  in core.js with a richer version
   Called at load time — replaces the const defined in core.js
   ---------------------------------------------------------------- */
(function overrideExportCSS() {
  const RICH_CSS = `
    /* ====== RESET & BASE ====== */
    *, *::before, *::after { box-sizing: border-box; }
    body {
      font-family: 'Calibri', 'Segoe UI', Arial, sans-serif;
      font-size: 10.5pt;
      color: #1a1a2e;
      margin: 0;
      padding: 0;
      background: #fff;
    }
    h1,h2,h3,h4 { margin: 0; font-family: 'Calibri', Arial, sans-serif; }
    p { margin: 0 0 6pt 0; }
    a { color: #1565A8; }

    /* ====== DOCUMENT WRAPPER ====== */
    .doc-wrap {
      max-width: 720px;
      margin: 0 auto;
      padding: 20pt 24pt 30pt;
    }

    /* ====== LETTERHEAD ====== */
    .lh {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 10pt;
      margin-bottom: 14pt;
      border-bottom: 3pt solid var(--accent, #F5C400);
    }
    .lh-biz {
      font-size: 16pt;
      font-weight: 700;
      color: #0D1B2A;
      letter-spacing: -0.2pt;
    }
    .lh-meta {
      font-size: 8.5pt;
      color: #666;
      margin-top: 4pt;
      line-height: 1.55;
    }
    .lh img {
      max-height: 52pt;
      max-width: 130pt;
      object-fit: contain;
    }

    /* ====== DOCUMENT TITLE BAND ====== */
    .doc-title-band {
      background: #0D1B2A;
      color: #fff;
      padding: 8pt 12pt;
      margin-bottom: 14pt;
      border-radius: 3pt;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .doc-title-band .dt-title {
      font-size: 13pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5pt;
    }
    .doc-title-band .dt-ref {
      font-size: 8.5pt;
      color: rgba(255,255,255,0.7);
      font-family: 'Consolas', 'Courier New', monospace;
    }

    /* ====== META GRID (key-value pairs) ====== */
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3pt 16pt;
      margin-bottom: 14pt;
      font-size: 9.5pt;
      background: #f5f7fa;
      border: 1pt solid #dde2ea;
      border-radius: 3pt;
      padding: 8pt 10pt;
    }
    .meta-grid .k {
      color: #6b7a8d;
      font-weight: 600;
    }
    .meta-grid .v {
      color: #1a1a2e;
      font-weight: 500;
    }

    /* ====== SECTION HEADERS ====== */
    .sec-head {
      font-size: 10pt;
      font-weight: 700;
      color: #0D1B2A;
      text-transform: uppercase;
      letter-spacing: 0.5pt;
      padding: 5pt 0 4pt 8pt;
      border-left: 3pt solid #F5C400;
      margin: 14pt 0 8pt 0;
    }

    /* ====== TABLES ====== */
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12pt;
      font-size: 9.5pt;
      page-break-inside: auto;
    }
    thead { display: table-header-group; }
    tr { page-break-inside: avoid; }
    th {
      background: #0D1B2A;
      color: #fff;
      padding: 5pt 7pt;
      text-align: left;
      font-size: 8pt;
      text-transform: uppercase;
      letter-spacing: 0.3pt;
      font-weight: 700;
    }
    td {
      padding: 5pt 7pt;
      border-bottom: 1pt solid #e0e4ea;
      vertical-align: top;
    }
    tbody tr:nth-child(even) td { background: #f8f9fb; }
    tbody tr:last-child td { border-bottom: 2pt solid #dde2ea; }
    .num { text-align: right; font-family: 'Consolas','Courier New',monospace; }

    /* ====== STATUS / RISK BADGES ====== */
    .badge {
      display: inline-block;
      padding: 1.5pt 6pt;
      border-radius: 2pt;
      font-size: 8pt;
      font-weight: 700;
      letter-spacing: 0.2pt;
    }
    .b-green  { background: #e8f5ee; color: #1A7A4A; border: 1pt solid #9dd4b5; }
    .b-red    { background: #fdecea; color: #B5271E; border: 1pt solid #f5a8a4; }
    .b-amber  { background: #fef3e2; color: #C97D10; border: 1pt solid #f0cf8a; }
    .b-blue   { background: #e8f0fb; color: #1565A8; border: 1pt solid #b8d0f0; }
    .b-grey   { background: #edf0f4; color: #6b7a8d; border: 1pt solid #c8d0db; }

    /* ====== RISK RATING BADGES ====== */
    .risk-vh { background: #B5271E; color: #fff; padding: 2pt 7pt; border-radius: 2pt; font-size: 8pt; font-weight:700; }
    .risk-h  { background: #D45A10; color: #fff; padding: 2pt 7pt; border-radius: 2pt; font-size: 8pt; font-weight:700; }
    .risk-m  { background: #C97D10; color: #fff; padding: 2pt 7pt; border-radius: 2pt; font-size: 8pt; font-weight:700; }
    .risk-l  { background: #5BA03A; color: #fff; padding: 2pt 7pt; border-radius: 2pt; font-size: 8pt; font-weight:700; }
    .risk-vl { background: #1A7A4A; color: #fff; padding: 2pt 7pt; border-radius: 2pt; font-size: 8pt; font-weight:700; }

    /* ====== CHECKLIST / AUDIT ITEM BLOCKS ====== */
    .item-block {
      border: 1pt solid #dde2ea;
      border-radius: 3pt;
      margin-bottom: 8pt;
      overflow: hidden;
      page-break-inside: avoid;
    }
    .item-header {
      display: flex;
      align-items: center;
      gap: 8pt;
      padding: 5pt 8pt;
      background: #f5f7fa;
      border-bottom: 1pt solid #dde2ea;
    }
    .item-num {
      background: #0D1B2A;
      color: #fff;
      font-size: 8pt;
      font-weight: 700;
      padding: 1.5pt 5pt;
      border-radius: 2pt;
      flex-shrink: 0;
    }
    .item-text {
      flex: 1;
      font-size: 9.5pt;
      font-weight: 600;
      color: #1a1a2e;
    }
    .item-status {
      flex-shrink: 0;
    }
    .item-body {
      padding: 5pt 8pt;
    }
    .item-comment {
      font-size: 9pt;
      color: #444;
      font-style: italic;
      line-height: 1.5;
    }
    .item-comment-label {
      font-size: 7.5pt;
      font-weight: 700;
      color: #6b7a8d;
      text-transform: uppercase;
      letter-spacing: 0.3pt;
      margin-bottom: 2pt;
    }
    .item-empty-comment {
      font-size: 8.5pt;
      color: #bbb;
    }

    /* ====== SCORE BANNER ====== */
    .score-banner {
      display: flex;
      align-items: center;
      gap: 16pt;
      background: #f5f7fa;
      border: 1pt solid #dde2ea;
      border-left: 4pt solid #F5C400;
      border-radius: 3pt;
      padding: 10pt 12pt;
      margin-bottom: 14pt;
    }
    .score-big {
      font-size: 28pt;
      font-weight: 800;
      line-height: 1;
      color: #0D1B2A;
      flex-shrink: 0;
    }
    .score-detail {
      flex: 1;
      font-size: 9pt;
      color: #6b7a8d;
      line-height: 1.6;
    }
    .score-bar-bg {
      height: 6pt;
      background: #dde2ea;
      border-radius: 3pt;
      margin-top: 4pt;
    }
    .score-bar-fill {
      height: 100%;
      border-radius: 3pt;
    }

    /* ====== FREQUENCY RATES BOX ====== */
    .rates-box {
      background: #0D1B2A;
      color: #fff;
      border-radius: 4pt;
      padding: 10pt 14pt;
      margin-bottom: 14pt;
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 8pt;
    }
    .rate-item .rl { font-size: 7.5pt; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.3pt; }
    .rate-item .rv {
      font-size: 18pt;
      font-weight: 800;
      line-height: 1.1;
      color: #fff;
      font-family: 'Calibri','Arial',sans-serif;
    }
    .rate-item .rv.zero { color: #6BE59A; }
    .rate-item .rv.nonzero { color: #FF8080; }

    /* ====== TREND BAR (annual report) ====== */
    .trend-section {
      margin-bottom: 14pt;
    }
    .trend-bars-print {
      display: flex;
      gap: 4pt;
      align-items: flex-end;
      height: 60pt;
      border-bottom: 1pt solid #dde2ea;
      padding-bottom: 0;
    }
    .trend-bar-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2pt;
    }
    .trend-bar-val { font-size: 7pt; color: #6b7a8d; font-family: 'Consolas',monospace; }
    .trend-bar-rect { width: 100%; border-radius: 1pt 1pt 0 0; }
    .trend-bar-lbl { font-size: 7pt; color: #6b7a8d; }

    /* ====== SIGNATURES ====== */
    .sign-block {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24pt;
      margin-top: 40pt;
      padding-top: 12pt;
      border-top: 1pt solid #dde2ea;
    }
    .sign-line {
      border-top: 1pt solid #999;
      padding-top: 4pt;
      font-size: 8.5pt;
      color: #6b7a8d;
    }

    /* ====== FOOTER ====== */
    .doc-footer {
      margin-top: 24pt;
      padding-top: 8pt;
      border-top: 1pt solid #edf0f4;
      display: flex;
      justify-content: space-between;
      font-size: 7.5pt;
      color: #aaa;
    }

    /* ====== BODY TEXT (pre-wrap for linebreaks) ====== */
    .body-text {
      font-size: 10pt;
      line-height: 1.7;
      white-space: pre-wrap;
      margin-bottom: 12pt;
    }
    .body-text strong { color: #0D1B2A; }

    /* ====== PRINT ====== */
    @page { size: A4; margin: 15mm 12mm 18mm 12mm; }
    @media print {
      body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .no-print { display: none !important; }
    }
  `;

  // Patch buildDocHtml in core.js to use the richer layout
  // We override the global EXPORT_CSS and previewDoc/buildDocHtml
  window._RICH_CSS = RICH_CSS;
})();

/* ----------------------------------------------------------------
   OVERRIDE buildDocHtml — rich layout with title band, meta grid,
   section heads, banded tables, badges, sign block, footer
   ---------------------------------------------------------------- */
window.buildDocHtml = function(title, content, metaKV) {
  const s = DB.setup;
  const addr = [s.address, s.city, s.province, s.postal, s.country].filter(Boolean).join(', ');
  const metaHtml = metaKV && Object.keys(metaKV).length
    ? `<div class="meta-grid">${Object.entries(metaKV).map(([k,v])=>`<div class="k">${esc(k)}</div><div class="v">${v}</div>`).join('')}</div>`
    : '';
  const accent = s.accentColor || '#F5C400';
  return `
    <style>:root{--accent:${accent}}</style>
    <div class="doc-wrap">
      <div class="lh">
        <div>
          <div class="lh-biz">${esc(s.company || s.systemName || 'HSE System')}</div>
          <div class="lh-meta">
            ${addr ? esc(addr) + '<br>' : ''}
            ${s.phone ? 'Tel: ' + esc(s.phone) + '&nbsp;&nbsp;' : ''}${s.email ? 'Email: ' + esc(s.email) : ''}
          </div>
        </div>
        ${s.logo ? `<img src="${s.logo}" alt="logo">` : ''}
      </div>

      <div class="doc-title-band">
        <div class="dt-title">${esc(title)}</div>
        <div class="dt-ref">${fmtDate(today())}</div>
      </div>

      ${metaHtml}
      ${content}

      <div class="sign-block">
        <div class="sign-line">Prepared by &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Date</div>
        <div class="sign-line">Authorised by &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Date</div>
      </div>

      <div class="doc-footer">
        <span>${esc(s.company || s.systemName || 'HSE System')}</span>
        <span>${esc(s.developedBy || 'Developed by M de Wet')}</span>
        <span>${fmtDate(today())}</span>
      </div>
    </div>`;
};

/* Patch previewDoc and print/PDF/Word to use new builder */
window.previewDoc = function(title, content, metaKV) {
  window.PREV = { title, content, metaKV };
  const inner = buildDocHtml(title, content, metaKV);
  openModal('previewModal', 'Preview — ' + title,
    `<div class="doc-preview-wrap"><div class="doc-page" id="doc-page">${inner}</div></div>`,
    `<button class="btn" onclick="closeModal('previewModal')">Close</button>
     <button class="btn" onclick="doPrint()">&#128438; Print</button>
     <button class="btn" onclick="doWord()">Save as Word</button>
     <button class="btn btn-accent" onclick="doExcel()">Save as Excel</button>
     <button class="btn btn-primary" onclick="doPDF()">Save as PDF</button>`,
    '900px');
};

window.doPrint = function() {
  const inner = buildDocHtml(PREV.title, PREV.content, PREV.metaKV);
  const w = window.open('', '_blank');
  w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${esc(PREV.title)}</title>
    <style>${window._RICH_CSS}</style></head><body>${inner}</body></html>`);
  w.document.close(); setTimeout(() => { w.focus(); w.print(); }, 450);
};

window.doPDF = function() {
  const fn  = (PREV.title || 'HSE').replace(/[^a-z0-9\-_]/gi, '_');
  const inner = buildDocHtml(PREV.title, PREV.content, PREV.metaKV);
  const w = window.open('', '_blank');
  w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${fn}</title>
    <style>${window._RICH_CSS}</style>
    <script>window.onload=function(){document.title='${fn}';setTimeout(function(){window.print();},400);}<\/script>
    </head><body>${inner}</body></html>`);
  w.document.close();
  toast('Print dialog opened — choose "Save as PDF" as your printer destination');
};

window.doWord = function() {
  const inner = buildDocHtml(PREV.title, PREV.content, PREV.metaKV);
  const s = DB.setup;
  const html = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office"
    xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="UTF-8"><title>${esc(PREV.title)}</title>
    <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]-->
    <style>${window._RICH_CSS}
      @page WordSection1{size:21cm 29.7cm;margin:2cm 1.8cm} div.doc-wrap{page:WordSection1}
    </style></head><body>${inner}</body></html>`;
  triggerDL(new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-word;charset=utf-8' }),
    (PREV.title || 'HSE').replace(/[^a-z0-9\-_]/gi, '_') + '.doc');
  toast('Word document saved — opens in Microsoft Word or LibreOffice');
};

/* ----------------------------------------------------------------
   REPORT HELPER FUNCTIONS — used by all modules to build content
   ---------------------------------------------------------------- */

/* Render a nicely styled table with banded rows */
window.reportTable = function(headers, rows, opts) {
  opts = opts || {};
  const headerCells = headers.map(h =>
    `<th${h.num ? ' class="num"' : ''}>${esc(h.label || h)}</th>`).join('');
  const bodyCells = rows.map(row =>
    `<tr>${row.map((cell, i) => {
      const h = headers[i];
      const num = h && h.num;
      return `<td${num ? ' class="num"' : ''}>${cell == null ? '—' : cell}</td>`;
    }).join('')}</tr>`).join('');
  return `<table><thead><tr>${headerCells}</tr></thead><tbody>${bodyCells}</tbody></table>`;
};

/* Render a score banner (for checklists, audits, contractor files) */
window.reportScoreBanner = function(score, label, detail) {
  if (score === null || score === undefined) return '';
  const color = score === 100 ? '#1A7A4A' : score >= 70 ? '#C97D10' : '#B5271E';
  return `<div class="score-banner">
    <div class="score-big" style="color:${color}">${score}%</div>
    <div class="score-detail">
      <strong>${esc(label || 'Score')}</strong><br>
      ${esc(detail || '')}
      <div class="score-bar-bg">
        <div class="score-bar-fill" style="width:${score}%;background:${color}"></div>
      </div>
    </div>
  </div>`;
};

/* Render frequency rates box */
window.reportRatesBox = function(rates) {
  const items = [
    ['LTIFR',  rates.LTIFR],
    ['MTCFR',  rates.MTCFR],
    ['DART Rate', rates.DARTFR],
    ['TRIFR',  rates.TRIFR],
    ['Sev Rate', rates.SR],
  ];
  return `<div class="rates-box">${items.map(([l, v]) => `
    <div class="rate-item">
      <div class="rl">${l}</div>
      <div class="rv ${Number(v)>0?'nonzero':'zero'}">${v}</div>
    </div>`).join('')}</div>`;
};

/* Render item blocks (checklist / audit) with comment */
window.reportItemBlock = function(num, itemText, response, comment, responseColor) {
  const statusBadge = response
    ? `<span class="badge ${responseColor||'b-grey'}">${esc(response)}</span>`
    : '';
  const commentHtml = comment
    ? `<div class="item-body"><div class="item-comment-label">Comment</div><div class="item-comment">${esc(comment)}</div></div>`
    : `<div class="item-body"><div class="item-empty-comment">No comment</div></div>`;
  return `<div class="item-block">
    <div class="item-header">
      <span class="item-num">${num}</span>
      <span class="item-text">${esc(itemText)}</span>
      <span class="item-status">${statusBadge}</span>
    </div>
    ${commentHtml}
  </div>`;
};

/* Sec head helper */
window.reportSecHead = function(title) {
  return `<div class="sec-head">${esc(title)}</div>`;
};

/* ----------------------------------------------------------------
   PATCH CHECKLIST COMPLETION — add comment field per item
   ---------------------------------------------------------------- */
window.openChecklistCompletion = function(templateId) {
  const templates = DB.checklists;
  if (!templates.length) { toast('Create a checklist template first'); return; }
  const t = templateId ? templates.find(x => x.id === templateId) : templates[0];
  if (!t) return;

  openModal('clComplModal', 'Complete Checklist', `
    <div class="grid g2">
      <div class="field"><label>Checklist</label>
        <select id="clc_tmpl" onchange="reloadChecklistItemsWithComments()">
          ${templates.map(x => `<option value="${x.id}" ${x.id===t.id?'selected':''}>${esc(x.title)}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>Date</label><input type="date" id="clc_date" value="${today()}"></div>
      <div class="field"><label class="req">Completed By</label><input type="text" id="clc_by"></div>
      <div class="field"><label>Area / Location</label>
        <select id="clc_area"><option value="">— Select —</option>${(DB.setup.workAreas||[]).map(a=>`<option>${esc(a)}</option>`).join('')}</select>
      </div>
    </div>
    <div id="clc-items" class="mt-8"></div>
    <div class="field mt-8"><label>Overall Notes / Findings</label>
      <textarea id="clc_notes"></textarea>
    </div>
    <div class="field"><label>Upload Scanned Copy (optional)</label>
      <input type="file" id="clc_scan" accept=".pdf,.jpg,.jpeg,.png">
    </div>
  `, `<button class="btn" onclick="closeModal('clComplModal')">Cancel</button>
      <button class="btn btn-primary" onclick="saveChecklistResultWithComments()">Save Result</button>`, '760px');

  setTimeout(reloadChecklistItemsWithComments, 50);
};

window.reloadChecklistItemsWithComments = function() {
  const tmplId = document.getElementById('clc_tmpl')?.value;
  const t = DB.checklists.find(x => x.id === tmplId);
  const div = document.getElementById('clc-items');
  if (!div) return;
  if (!t || !t.items?.length) {
    div.innerHTML = '<div class="text-muted small">No items in this template.</div>';
    return;
  }
  div.innerHTML = `<div class="section-head">Checklist Items — Tick result and add a comment for each</div>
    ${t.items.map((item, i) => `
      <div style="border:1px solid var(--line);border-radius:var(--radius);margin-bottom:8px;overflow:hidden">
        <div style="display:flex;align-items:center;gap:10px;padding:7px 10px;background:var(--mist);border-bottom:1px solid var(--line-soft)">
          <span style="background:var(--navy);color:#fff;font-size:10px;font-weight:700;padding:2px 6px;border-radius:3px;flex-shrink:0">${i+1}</span>
          <span style="flex:1;font-size:12.5px;font-weight:600">${esc(item)}</span>
          <label style="font-size:12px;display:flex;align-items:center;gap:5px;cursor:pointer;color:var(--signal-green)">
            <input type="radio" name="cl_item_${i}" value="yes"> ✓ OK
          </label>
          <label style="font-size:12px;display:flex;align-items:center;gap:5px;cursor:pointer;color:var(--signal-red)">
            <input type="radio" name="cl_item_${i}" value="no"> ✗ Fail
          </label>
          <label style="font-size:12px;display:flex;align-items:center;gap:5px;cursor:pointer;color:var(--slate)">
            <input type="radio" name="cl_item_${i}" value="na"> N/A
          </label>
        </div>
        <div style="padding:6px 10px">
          <input type="text" id="cl_comment_${i}" placeholder="Comment / finding for this item (optional)..."
            style="width:100%;font-size:12px;border:1px solid var(--line);padding:5px 8px;border-radius:3px;color:var(--navy)">
        </div>
      </div>`).join('')}`;
};

window.saveChecklistResultWithComments = function() {
  const tmplId = document.getElementById('clc_tmpl').value;
  const by = document.getElementById('clc_by').value.trim();
  if (!by) { toast('Completed By required'); return; }
  const t = DB.checklists.find(x => x.id === tmplId);
  const responses = (t?.items || []).map((item, i) => {
    const sel = document.querySelector(`input[name="cl_item_${i}"]:checked`);
    const comment = document.getElementById(`cl_comment_${i}`)?.value?.trim() || '';
    return { item, response: sel?.value || 'na', comment };
  });
  const yes = responses.filter(r => r.response === 'yes').length;
  const applicable = responses.filter(r => r.response !== 'na').length;
  const score = applicable > 0 ? Math.round(yes / applicable * 100) : null;
  const file = document.getElementById('clc_scan')?.files?.[0];

  function doSave(scanData, scanName) {
    DB.checklistResults.push({
      id: uid('clr'), templateId: tmplId, title: t?.title || 'Checklist',
      date: document.getElementById('clc_date').value,
      completedBy: by,
      area: document.getElementById('clc_area').value,
      responses, score,
      notes: document.getElementById('clc_notes').value,
      scanData, scanName, uploadDate: today()
    });
    saveDB(); closeModal('clComplModal'); navigate('checklists'); toast('Checklist result saved');
  }

  if (file) {
    if (file.size > 1.5*1024*1024 && !confirm(`File is ${(file.size/1024/1024).toFixed(1)} MB. Continue?`)) return;
    const r = new FileReader();
    r.onload = ev => doSave(ev.target.result, file.name);
    r.readAsDataURL(file);
  } else doSave(null, '');
};

/* Also override reloadChecklistItems to use new version */
window.reloadChecklistItems = window.reloadChecklistItemsWithComments;

/* ----------------------------------------------------------------
   PATCH previewChecklistResult — rich layout with item blocks
   ---------------------------------------------------------------- */
window.previewChecklistResult = function(id) {
  const r = DB.checklistResults.find(x => x.id === id);
  if (!r) return;
  const responses = r.responses || [];
  const yes = responses.filter(x => x.response === 'yes').length;
  const no  = responses.filter(x => x.response === 'no').length;
  const na  = responses.filter(x => x.response === 'na').length;
  const app = yes + no;

  const scoreColor = r.score === 100 ? '#1A7A4A' : (r.score||0) >= 70 ? '#C97D10' : '#B5271E';
  const scoreHtml = r.score !== null && r.score !== undefined
    ? reportScoreBanner(r.score, 'Checklist Score', `${yes} OK / ${no} Fail / ${na} N/A — ${app} applicable items`)
    : '';

  const itemBlocks = responses.map((resp, i) => {
    const resMap = { yes:['✓ OK','b-green'], no:['✗ Fail','b-red'], na:['N/A','b-grey'] };
    const [label, cls] = resMap[resp.response] || ['—','b-grey'];
    return reportItemBlock(i+1, resp.item, label, resp.comment, cls);
  }).join('');

  const content = `
    ${scoreHtml}
    ${reportSecHead('Checklist Items')}
    ${itemBlocks}
    ${r.notes ? `${reportSecHead('Overall Notes / Findings')}<div class="body-text">${esc(r.notes)}</div>` : ''}
    ${r.scanData ? `<div style="margin-top:10pt;font-size:9pt;color:#6b7a8d">&#128206; Signed scanned copy attached (stored separately — download from system)</div>` : ''}
  `;

  previewDoc(
    `Checklist Result — ${r.title}`,
    content,
    {
      'Date':         fmtDate(r.date),
      'Completed By': r.completedBy,
      'Area':         r.area || '—',
      'Score':        r.score !== null ? r.score + '%' : '—',
      'OK / Fail / N/A': `${yes} / ${no} / ${na}`,
      'Signed Scan':  r.scanData ? 'Yes' : 'No',
    }
  );
};

/* ----------------------------------------------------------------
   PATCH openAuditEditor (in modules.js) — add comment per criterion
   ---------------------------------------------------------------- */
window.openAuditEditor = function(id) {
  const r = id ? DB.audits.find(x=>x.id===id) : {
    id:uid('aud'), ref:genDocNumber(), title:'', auditType:'Internal',
    scope:'', auditor:'', auditee:'', dueDate:'', conductedDate:'',
    score:'', status:'Pending',
    criteria:'', findings:'', positives:'', nonConformances:'',
    opportunities:'', actions:'', notes:'',
    criteriaResults: []   // NEW: [{criterion, result, comment}]
  };

  // Parse existing criteria into lines for the structured table
  const criteriaLines = (r.criteriaResults && r.criteriaResults.length)
    ? r.criteriaResults
    : (r.criteria || '').split('\n').filter(Boolean).map(c => ({ criterion: c.replace(/^\d+\.\s*/,''), result:'', comment:'' }));

  window._auditCriteriaResults = criteriaLines;

  openModal('auditModal', id ? `Edit Audit — ${r.ref}` : 'New Audit', `
    <div class="grid g2">
      <div class="field"><label class="req">Audit Title</label>
        <input type="text" id="aud_title" value="${esc(r.title)}" placeholder="e.g. ISO 45001:2018 §6 Internal Audit">
      </div>
      <div class="field"><label>Audit Type</label>
        <select id="aud_type">
          ${['Internal','External','NOSA','Supplier','Management Review','Second Party'].map(t=>`<option ${t===r.auditType?'selected':''}>${t}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>Auditor / Lead</label>
        <input type="text" id="aud_audr" value="${esc(r.auditor)}">
      </div>
      <div class="field"><label>Auditee / Department</label>
        <select id="aud_audte"><option value="">— Select —</option>
          ${(DB.setup.departments||[]).map(d=>`<option ${d===r.auditee?'selected':''}>${esc(d)}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>Status</label>
        <select id="aud_status">
          ${['Pending','In Progress','Complete','Closed'].map(s=>`<option ${s===r.status?'selected':''}>${s}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>Score (%)</label>
        <input type="number" id="aud_score" min="0" max="100" value="${r.score||''}">
      </div>
      <div class="field"><label>Due Date</label>
        <input type="date" id="aud_due" value="${r.dueDate||''}">
      </div>
      <div class="field"><label>Date Conducted</label>
        <input type="date" id="aud_cond" value="${r.conductedDate||''}">
      </div>
    </div>
    <div class="field"><label>Audit Scope</label>
      <textarea id="aud_scope">${esc(r.scope)}</textarea>
    </div>

    <div class="section-head mt-8">Audit Criteria / Clauses
      <span style="font-size:10px;font-weight:400;color:var(--slate);margin-left:8px">Rate each criterion and add a comment</span>
    </div>
    <div id="aud-criteria-table"></div>
    <div class="flex gap-8 mt-8">
      <input type="text" id="aud_new_crit" placeholder="Add criterion (e.g. ISO 45001 §6.1.2 — Risk Assessment)..."
        style="flex:1" onkeydown="if(event.key==='Enter'){event.preventDefault();addAuditCriterion();}">
      <button type="button" class="btn btn-accent" onclick="addAuditCriterion()">+ Add</button>
    </div>

    <div class="section-head mt-12">Narrative Findings</div>
    <div class="field"><label>Positive Findings / Strengths</label>
      <textarea id="aud_pos">${esc(r.positives)}</textarea>
    </div>
    <div class="field"><label>Non-Conformances / Negative Findings</label>
      <textarea id="aud_nc">${esc(r.nonConformances)}</textarea>
    </div>
    <div class="field"><label>Opportunities for Improvement (OFIs)</label>
      <textarea id="aud_opp">${esc(r.opportunities)}</textarea>
    </div>
    <div class="field"><label>Corrective Actions Required</label>
      <textarea id="aud_act">${esc(r.actions)}</textarea>
    </div>
    <div class="field"><label>Notes</label>
      <textarea id="aud_notes">${esc(r.notes)}</textarea>
    </div>
  `, `<button class="btn" onclick="closeModal('auditModal')">Cancel</button>
      <button class="btn btn-primary" onclick="saveAuditEnhanced('${r.id}')">Save Audit</button>`, '820px');

  setTimeout(renderAuditCriteriaTable, 50);
};

function renderAuditCriteriaTable() {
  const div = document.getElementById('aud-criteria-table');
  if (!div) return;
  const criteria = window._auditCriteriaResults || [];
  if (!criteria.length) {
    div.innerHTML = '<div class="text-muted small mb-8">No criteria yet — add one below or load from a template.</div>';
    return;
  }
  div.innerHTML = criteria.map((cr, i) => `
    <div style="border:1px solid var(--line);border-radius:var(--radius);margin-bottom:8px;overflow:hidden">
      <div style="display:flex;align-items:center;gap:8px;padding:6px 10px;background:var(--mist);border-bottom:1px solid var(--line-soft)">
        <span style="background:var(--navy);color:#fff;font-size:10px;font-weight:700;padding:2px 5px;border-radius:2px;flex-shrink:0">${i+1}</span>
        <span style="flex:1;font-size:12px;font-weight:600">${esc(cr.criterion)}</span>
        <div class="flex gap-8" style="flex-shrink:0">
          <label style="font-size:11.5px;display:flex;align-items:center;gap:4px;cursor:pointer;color:var(--signal-green)">
            <input type="radio" name="aud_cr_${i}" value="Conform" ${cr.result==='Conform'?'checked':''}> ✓ Conform
          </label>
          <label style="font-size:11.5px;display:flex;align-items:center;gap:4px;cursor:pointer;color:var(--signal-red)">
            <input type="radio" name="aud_cr_${i}" value="NC" ${cr.result==='NC'?'checked':''}> ✗ NC
          </label>
          <label style="font-size:11.5px;display:flex;align-items:center;gap:4px;cursor:pointer;color:var(--signal-amber)">
            <input type="radio" name="aud_cr_${i}" value="OFI" ${cr.result==='OFI'?'checked':''}> △ OFI
          </label>
          <label style="font-size:11.5px;display:flex;align-items:center;gap:4px;cursor:pointer;color:var(--slate)">
            <input type="radio" name="aud_cr_${i}" value="N/A" ${cr.result==='N/A'?'checked':''}> N/A
          </label>
          <button type="button" class="btn btn-sm btn-danger" onclick="removeAuditCriterion(${i})">✕</button>
        </div>
      </div>
      <div style="padding:6px 10px">
        <input type="text" id="aud_cr_comment_${i}" placeholder="Finding / comment for this criterion..."
          value="${esc(cr.comment||'')}"
          style="width:100%;font-size:12px;border:1px solid var(--line);padding:5px 8px;border-radius:3px;color:var(--navy)">
      </div>
    </div>`).join('');
}

function addAuditCriterion() {
  const input = document.getElementById('aud_new_crit');
  const val = input?.value?.trim();
  if (!val) return;
  window._auditCriteriaResults = window._auditCriteriaResults || [];
  window._auditCriteriaResults.push({ criterion: val, result: '', comment: '' });
  input.value = '';
  renderAuditCriteriaTable();
}
function removeAuditCriterion(i) {
  window._auditCriteriaResults.splice(i, 1);
  renderAuditCriteriaTable();
}

window.saveAuditEnhanced = function(id) {
  const title = document.getElementById('aud_title')?.value?.trim();
  if (!title) { toast('Audit title required'); return; }

  // Collect criterion results + comments
  const criteriaResults = (window._auditCriteriaResults || []).map((cr, i) => {
    const sel = document.querySelector(`input[name="aud_cr_${i}"]:checked`);
    const comment = document.getElementById(`aud_cr_comment_${i}`)?.value?.trim() || '';
    return { criterion: cr.criterion, result: sel?.value || '', comment };
  });

  // Auto-calculate score from conform/nc/ofi
  const autoScoreEl = document.getElementById('aud_score');
  let scoreVal = autoScoreEl?.value;
  if (!scoreVal && criteriaResults.length) {
    const applicable = criteriaResults.filter(cr => cr.result && cr.result !== 'N/A');
    const conform = criteriaResults.filter(cr => cr.result === 'Conform').length;
    if (applicable.length > 0) scoreVal = Math.round(conform / applicable.length * 100);
  }

  const data = {
    id, ref: DB.audits.find(x=>x.id===id)?.ref || genDocNumber(),
    title, auditType: document.getElementById('aud_type').value,
    auditor: document.getElementById('aud_audr').value,
    auditee: document.getElementById('aud_audte').value,
    status: document.getElementById('aud_status').value,
    score: scoreVal,
    dueDate: document.getElementById('aud_due').value,
    conductedDate: document.getElementById('aud_cond').value,
    scope: document.getElementById('aud_scope').value,
    criteriaResults,
    // Keep legacy fields
    criteria: criteriaResults.map((cr,i)=>`${i+1}. ${cr.criterion}`).join('\n'),
    positives: document.getElementById('aud_pos').value,
    nonConformances: document.getElementById('aud_nc').value,
    opportunities: document.getElementById('aud_opp').value,
    actions: document.getElementById('aud_act').value,
    notes: document.getElementById('aud_notes').value,
  };
  const idx = DB.audits.findIndex(x=>x.id===id);
  if(idx>=0) DB.audits[idx]=data; else DB.audits.push(data);
  saveDB(); closeModal('auditModal'); navigate('audits'); toast('Audit saved');
};

/* ----------------------------------------------------------------
   PATCH previewAuditReport — rich layout with criterion blocks
   ---------------------------------------------------------------- */
window.previewAuditReport = function(id) {
  const r = DB.audits.find(x => x.id === id);
  if (!r) return;

  const criteria = r.criteriaResults || [];
  const conform  = criteria.filter(c => c.result === 'Conform').length;
  const nc       = criteria.filter(c => c.result === 'NC').length;
  const ofi      = criteria.filter(c => c.result === 'OFI').length;
  const na       = criteria.filter(c => c.result === 'N/A').length;
  const app      = conform + nc + ofi;
  const score    = r.score !== '' && r.score !== null && r.score !== undefined
    ? Number(r.score)
    : app > 0 ? Math.round(conform / app * 100) : null;

  const scoreHtml = score !== null
    ? reportScoreBanner(score, 'Audit Score', `${conform} Conform / ${nc} NC / ${ofi} OFI / ${na} N/A — ${app} applicable criteria`)
    : '';

  const resMap = {
    'Conform': ['✓ Conform', 'b-green'],
    'NC':      ['✗ Non-Conformance', 'b-red'],
    'OFI':     ['△ Opportunity for Improvement', 'b-amber'],
    'N/A':     ['N/A', 'b-grey'],
    '':        ['Not rated', 'b-grey'],
  };

  const criteriaBlocks = criteria.map((cr, i) => {
    const [label, cls] = resMap[cr.result] || resMap[''];
    return reportItemBlock(i+1, cr.criterion, label, cr.comment, cls);
  }).join('');

  const narrativeHtml = [
    r.scope          && `${reportSecHead('Audit Scope')}<div class="body-text">${esc(r.scope)}</div>`,
    r.positives      && `${reportSecHead('Positive Findings / Strengths')}<div class="body-text">${esc(r.positives)}</div>`,
    r.nonConformances && `${reportSecHead('Non-Conformances')}<div class="body-text">${esc(r.nonConformances)}</div>`,
    r.opportunities  && `${reportSecHead('Opportunities for Improvement')}<div class="body-text">${esc(r.opportunities)}</div>`,
    r.actions        && `${reportSecHead('Corrective Actions Required')}<div class="body-text">${esc(r.actions)}</div>`,
    r.notes          && `${reportSecHead('Notes')}<div class="body-text">${esc(r.notes)}</div>`,
  ].filter(Boolean).join('');

  const content = `
    ${scoreHtml}
    ${criteria.length ? reportSecHead('Audit Criteria Results') : ''}
    ${criteriaBlocks}
    ${narrativeHtml}
  `;

  previewDoc(`Audit Report — ${r.title}`, content, {
    'Ref':        r.ref,
    'Type':       r.auditType,
    'Auditor':    r.auditor || '—',
    'Auditee':    r.auditee || '—',
    'Date Conducted': fmtDate(r.conductedDate || r.dueDate),
    'Score':      score !== null ? score + '%' : '—',
    'Status':     r.status,
    'NC Count':   nc,
    'OFI Count':  ofi,
  });
};

/* Also patch the audit template "Use" to go through new editor */
window.openAuditEditorWithTemplate = function(t) {
  openAuditEditor();
  setTimeout(() => {
    const titleEl = document.getElementById('aud_title');
    if (titleEl && !titleEl.value) titleEl.value = t.name;
    window._auditCriteriaResults = (t.criteria || []).map(c => ({ criterion: c, result: '', comment: '' }));
    renderAuditCriteriaTable();
  }, 150);
};

/* ----------------------------------------------------------------
   PATCH monthly and annual report previews to use rich layout
   ---------------------------------------------------------------- */

/* Override previewMonthlyReport from reports.js */
const _origMonthly = window.previewMonthlyReport;
window.previewMonthlyReport = function(id) {
  const s   = DB.monthlyStats.find(x => x.id === id);
  if (!s) return;
  const r   = calcRates(s.manHours, s.lti, s.mtc, s.dart, s.restricted, s.daysLost);
  const period = `${(window.MONTHS_FULL||['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'])[s.month-1]} ${s.year}`;

  const ytdArr = (DB.monthlyStats||[]).filter(x => x.year===s.year && x.month<=s.month);
  const ytd    = (window.aggregateStats||function(a){return a.reduce((t,x)=>{Object.keys(t).forEach(k=>{t[k]+=Number(x[k]||0)});return t},{manHours:0,lti:0,mtc:0,nearMiss:0,firstAid:0,dart:0,restricted:0,daysLost:0,propDamage:0,envInc:0,inspections:0,ncrs:0,drills:0});})(ytdArr);
  const ytdR   = calcRates(ytd.manHours, ytd.lti, ytd.mtc, ytd.dart, ytd.restricted, ytd.daysLost);

  const thisMonthIncs = DB.incidents.filter(i => {
    const d = new Date(i.date);
    return d.getFullYear()===s.year && d.getMonth()+1===s.month;
  });

  const content = `
    ${reportSecHead('Incident Frequency Rates — ' + period)}
    ${reportRatesBox(r)}

    ${reportSecHead('Statistics — This Month vs YTD ' + s.year)}
    <table>
      <thead><tr><th>Category</th><th class="num">This Month</th><th class="num">YTD ${s.year}</th></tr></thead>
      <tbody>
        <tr><td>Lost Time Injuries (LTI)</td><td class="num" style="font-weight:bold;color:${Number(s.lti)>0?'#B5271E':'#1A7A4A'}">${s.lti||0}</td><td class="num">${ytd.lti}</td></tr>
        <tr><td>Medical Treatment Cases (MTC)</td><td class="num">${s.mtc||0}</td><td class="num">${ytd.mtc}</td></tr>
        <tr><td>First Aid Cases (FAC)</td><td class="num">${s.firstAid||0}</td><td class="num">${ytd.firstAid}</td></tr>
        <tr><td>Near Misses</td><td class="num">${s.nearMiss||0}</td><td class="num">${ytd.nearMiss}</td></tr>
        <tr><td>Property Damage</td><td class="num">${s.propDamage||0}</td><td class="num">${ytd.propDamage}</td></tr>
        <tr><td>Environmental Incidents</td><td class="num">${s.envInc||0}</td><td class="num">${ytd.envInc}</td></tr>
        <tr><td>Calendar Days Lost</td><td class="num">${s.daysLost||0}</td><td class="num">${ytd.daysLost}</td></tr>
        <tr><td><strong>Total Man-Hours Worked</strong></td><td class="num" style="font-weight:bold">${Number(s.manHours||0).toLocaleString()}</td><td class="num">${Number(ytd.manHours).toLocaleString()}</td></tr>
        <tr><td>Workers on Site</td><td class="num">${s.workers||0}</td><td class="num">—</td></tr>
      </tbody>
    </table>

    ${reportSecHead('YTD Frequency Rates — ' + s.year)}
    ${reportRatesBox(ytdR)}

    ${reportSecHead('HSEQ System Activities')}
    <table>
      <thead><tr><th>Activity</th><th class="num">This Month</th><th class="num">YTD</th></tr></thead>
      <tbody>
        <tr><td>Inspections Conducted</td><td class="num">${s.inspections||0}</td><td class="num">${ytd.inspections}</td></tr>
        <tr><td>NCRs Raised</td><td class="num">${s.ncrs||0}</td><td class="num">${ytd.ncrs}</td></tr>
        <tr><td>Emergency Drills</td><td class="num">${s.drills||0}</td><td class="num">${ytd.drills}</td></tr>
      </tbody>
    </table>

    ${thisMonthIncs.length ? `
      ${reportSecHead('Incidents Logged This Period')}
      <table>
        <thead><tr><th>Date</th><th>Type</th><th>Person / Area</th><th>Severity</th><th>Status</th></tr></thead>
        <tbody>${thisMonthIncs.map(i=>`<tr><td>${fmtDate(i.date)}</td><td>${esc(i.type)}</td><td>${esc(i.person)}</td><td>${esc(i.severity)}</td><td>${esc(i.status)}</td></tr>`).join('')}</tbody>
      </table>` : ''}

    ${s.highlights ? `${reportSecHead('Highlights / Achievements')}<div class="body-text">${esc(s.highlights)}</div>` : ''}
    ${s.concerns   ? `${reportSecHead('Concerns / Areas for Improvement')}<div class="body-text">${esc(s.concerns)}</div>` : ''}
    ${s.notes      ? `${reportSecHead('Notes')}<div class="body-text">${esc(s.notes)}</div>` : ''}
  `;

  previewDoc(`Monthly HSE Report — ${period}`, content, {
    'Reporting Period': period,
    'Company':          DB.setup.company || DB.setup.systemName || '',
    'Report Date':      fmtDate(today()),
    'Man-Hours Worked': Number(s.manHours||0).toLocaleString(),
    'LTIFR':            r.LTIFR,
    'TRIFR':            r.TRIFR,
  });
};

/* Override previewAnnualReport from reports.js */
window.previewAnnualReport = function(year) {
  const stats = [...(DB.monthlyStats||[])].filter(s=>s.year===year).sort((a,b)=>a.month-b.month);
  if (!stats.length) { toast(`No monthly data for ${year}`); return; }
  const agg   = (window.aggregateStats||function(arr){const t={manHours:0,lti:0,mtc:0,nearMiss:0,firstAid:0,dart:0,restricted:0,daysLost:0,propDamage:0,envInc:0,inspections:0,ncrs:0,drills:0};arr.forEach(s=>Object.keys(t).forEach(k=>t[k]+=Number(s[k]||0)));return t;})(stats);
  const ytdR  = calcRates(agg.manHours, agg.lti, agg.mtc, agg.dart, agg.restricted, agg.daysLost);

  const MO = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const maxLTIFR = Math.max(...stats.map(s=>calcRates(s.manHours,s.lti,s.mtc,s.dart,s.restricted,s.daysLost).LTIFR),0.001);

  const trendBars = stats.map(s => {
    const rv = calcRates(s.manHours,s.lti,s.mtc,s.dart,s.restricted,s.daysLost).LTIFR;
    const pct = Math.round((rv / maxLTIFR) * 55);
    const col = Number(rv)>0 ? '#B5271E' : '#1A7A4A';
    return `<div class="trend-bar-col">
      <div class="trend-bar-val">${rv}</div>
      <div class="trend-bar-rect" style="height:${Math.max(pct,2)}pt;background:${col}"></div>
      <div class="trend-bar-lbl">${MO[s.month-1]}</div>
    </div>`;
  }).join('');

  const tableRows = stats.map(s => {
    const rv = calcRates(s.manHours,s.lti,s.mtc,s.dart,s.restricted,s.daysLost);
    return `<tr>
      <td>${MO[s.month-1]}</td>
      <td class="num">${Number(s.manHours||0).toLocaleString()}</td>
      <td class="num" style="font-weight:bold;color:${Number(s.lti)>0?'#B5271E':'#1A7A4A'}">${s.lti||0}</td>
      <td class="num">${s.mtc||0}</td>
      <td class="num">${s.firstAid||0}</td>
      <td class="num">${s.nearMiss||0}</td>
      <td class="num">${s.daysLost||0}</td>
      <td class="num" style="font-weight:bold;color:${Number(rv.LTIFR)>0?'#B5271E':'#1A7A4A'}">${rv.LTIFR}</td>
      <td class="num">${rv.MTCFR}</td>
      <td class="num">${rv.TRIFR}</td>
    </tr>`;
  }).join('');

  const content = `
    ${reportSecHead('Annual Frequency Rates — ' + year)}
    ${reportRatesBox(ytdR)}

    ${reportSecHead('LTIFR Monthly Trend — ' + year)}
    <div class="trend-section">
      <div class="trend-bars-print" style="height:65pt">${trendBars}</div>
      <div style="font-size:7.5pt;color:#aaa;margin-top:4pt">&#9632; Red = LTI recorded &nbsp; &#9632; Green = Zero LTI month</div>
    </div>

    ${reportSecHead('Monthly Breakdown')}
    <table>
      <thead><tr>
        <th>Month</th><th class="num">Man-Hours</th>
        <th class="num">LTI</th><th class="num">MTC</th>
        <th class="num">FAC</th><th class="num">Near Miss</th>
        <th class="num">Days Lost</th>
        <th class="num">LTIFR</th><th class="num">MTCFR</th><th class="num">TRIFR</th>
      </tr></thead>
      <tbody>
        ${tableRows}
        <tr style="font-weight:bold;background:#f5f7fa">
          <td>ANNUAL TOTAL</td>
          <td class="num">${Number(agg.manHours).toLocaleString()}</td>
          <td class="num" style="color:${agg.lti>0?'#B5271E':'#1A7A4A'}">${agg.lti}</td>
          <td class="num">${agg.mtc}</td><td class="num">${agg.firstAid}</td>
          <td class="num">${agg.nearMiss}</td><td class="num">${agg.daysLost}</td>
          <td class="num" style="color:${Number(ytdR.LTIFR)>0?'#B5271E':'#1A7A4A'}">${ytdR.LTIFR}</td>
          <td class="num">${ytdR.MTCFR}</td><td class="num">${ytdR.TRIFR}</td>
        </tr>
      </tbody>
    </table>

    ${reportSecHead('Annual Incident Summary')}
    <table>
      <thead><tr><th>Category</th><th class="num">Total ${year}</th></tr></thead>
      <tbody>
        <tr><td>Lost Time Injuries (LTI)</td><td class="num" style="font-weight:bold;color:${agg.lti>0?'#B5271E':'#1A7A4A'}">${agg.lti}</td></tr>
        <tr><td>Medical Treatment Cases (MTC)</td><td class="num">${agg.mtc}</td></tr>
        <tr><td>First Aid Cases (FAC)</td><td class="num">${agg.firstAid}</td></tr>
        <tr><td>Near Misses</td><td class="num">${agg.nearMiss}</td></tr>
        <tr><td>Property Damage Incidents</td><td class="num">${agg.propDamage}</td></tr>
        <tr><td>Environmental Incidents</td><td class="num">${agg.envInc}</td></tr>
        <tr><td>Total Calendar Days Lost</td><td class="num">${agg.daysLost}</td></tr>
        <tr><td>Inspections Conducted</td><td class="num">${agg.inspections}</td></tr>
        <tr><td>NCRs Raised</td><td class="num">${agg.ncrs}</td></tr>
        <tr><td>Emergency Drills</td><td class="num">${agg.drills}</td></tr>
        <tr><td>TRIFR (Total Recordable Injury Frequency Rate)</td><td class="num" style="font-weight:bold">${ytdR.TRIFR}</td></tr>
      </tbody>
    </table>
  `;

  previewDoc(`Annual HSE Report — ${year}`, content, {
    'Year':           year,
    'Company':        DB.setup.company || DB.setup.systemName || '',
    'Report Date':    fmtDate(today()),
    'Total Man-Hours': Number(agg.manHours).toLocaleString(),
    'Annual LTIFR':   ytdR.LTIFR,
    'Annual TRIFR':   ytdR.TRIFR,
    'Total LTI':      agg.lti,
  });
};
