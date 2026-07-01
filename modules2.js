/* ================================================================
   LETTERHEAD & DOCUMENT DESIGNER
   Full control over the header/logo/footer that appears on every
   exported HSE document (Print, PDF, Word). Live preview updates
   instantly in an isolated iframe (exactly what Print/PDF/Word see).
   Nothing is saved to DB.setup.letterhead until "Save Design" is
   clicked — Cancel/navigate away safely discards changes.
   ================================================================ */

const HEADER_STYLES = [
  { val:'classic',  label:'Classic',  hint:'Logo one side, business name & address the other' },
  { val:'modern',    label:'Modern',   hint:'Dark navy band, reversed text, logo aligned' },
  { val:'centered',  label:'Centered', hint:'Logo on top, name & address centered below' },
  { val:'minimal',   label:'Minimal',  hint:'Slim single-line strip, small logo' },
  { val:'split',     label:'Split Band', hint:'Accent colour band across the top of the page' },
];
const FOOTER_STYLES = [
  { val:'full',    label:'Full ISO Footer', hint:'Doc No / Rev / Date / Page / Controlled copy stamp' },
  { val:'minimal', label:'Minimal',         hint:'Company name & date only' },
  { val:'none',    label:'No Footer',       hint:'Footer removed entirely' },
];
const LH_FONTS = ['Calibri, Arial, sans-serif','Arial, sans-serif','"Segoe UI", Arial, sans-serif','Georgia, serif','"Times New Roman", Times, serif','Verdana, sans-serif'];

VIEWS.letterhead = function(el) {
  const saved = DB.setup.letterhead || {};
  window._lhDraft = Object.assign({}, defaultDB().setup.letterhead, saved);

  el.innerHTML = `
    <div class="view-head">
      <div>
        <h2>Letterhead &amp; Document Designer</h2>
        <div class="desc">Design the header, logo and footer that appear — auto-fitted and repeating — on every exported document, report and letter. Nothing is saved until you click Save Design.</div>
      </div>
      <div class="actions">
        <button class="btn" onclick="resetLHDesign()">&#8635; Reset to Defaults</button>
        <button class="btn btn-accent" onclick="saveLHDesign()">&#10003; Save Design</button>
      </div>
    </div>
    <div class="lh-designer-grid">
      <div class="card card-pad lh-controls" id="lh-controls"></div>
      <div class="lh-preview-wrap">
        <iframe id="lh-preview-frame" title="Letterhead preview" style="width:720px;min-height:960px;border:0;background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.2)"></iframe>
      </div>
    </div>`;

  renderLHControls();
  renderLHPreview();
};

function lhOptCards(name, options, current) {
  return `<div class="opt-cards" id="lh-opt-${name}">
    ${options.map(o => `<div class="opt-card${o.val===current?' active':''}" data-val="${o.val}" onclick="setLHOpt('${name}','${o.val}')" title="${esc(o.hint||'')}">${esc(o.label)}</div>`).join('')}
  </div>`;
}

function renderLHControls() {
  const d = window._lhDraft;
  const c = document.getElementById('lh-controls');
  if (!c) return;
  c.innerHTML = `
    <div class="lh-section-title">Header Layout</div>
    ${lhOptCards('headerStyle', HEADER_STYLES, d.headerStyle)}

    <div class="lh-section-title">Logo</div>
    <div class="opt-cards">
      <div class="opt-card${d.logoPosition==='left'?' active':''}" data-val="left" onclick="setLHOpt('logoPosition','left')">Logo Left</div>
      <div class="opt-card${d.logoPosition!=='left'?' active':''}" data-val="right" onclick="setLHOpt('logoPosition','right')">Logo Right</div>
    </div>
    <div class="hint" style="margin-bottom:8px">Ignored by Centered and Split styles, which place the logo automatically.</div>
    <div class="range-row"><label style="width:110px;font-size:11.5px;color:var(--slate)">Logo width</label>
      <input type="range" min="12" max="60" value="${d.logoWidthMm}" oninput="setLHVal('logoWidthMm',this.value);this.nextElementSibling.textContent=this.value+'mm'">
      <span class="range-val">${d.logoWidthMm}mm</span></div>
    <div class="range-row"><label style="width:110px;font-size:11.5px;color:var(--slate)">Logo max height</label>
      <input type="range" min="8" max="40" value="${d.logoMaxHeightMm}" oninput="setLHVal('logoMaxHeightMm',this.value);this.nextElementSibling.textContent=this.value+'mm'">
      <span class="range-val">${d.logoMaxHeightMm}mm</span></div>
    <div class="hint" style="margin-bottom:10px">The logo auto-scales to fit inside this box on every page — it will never overflow or distort, regardless of the source image's shape.</div>

    <div class="lh-section-title">Header Details</div>
    <div class="check-row"><input type="checkbox" id="lh_addr" ${d.showAddressInHeader?'checked':''} onchange="setLHVal('showAddressInHeader',this.checked)"><label for="lh_addr">Show address in header</label></div>
    <div class="check-row"><input type="checkbox" id="lh_regh" ${d.showRegNosInHeader?'checked':''} onchange="setLHVal('showRegNosInHeader',this.checked)"><label for="lh_regh">Show Reg/VAT/COID numbers in header</label></div>
    <div class="check-row"><input type="checkbox" id="lh_tag" ${d.showTaglineInHeader?'checked':''} onchange="setLHVal('showTaglineInHeader',this.checked)"><label for="lh_tag">Show tagline / slogan</label></div>
    <div class="field"><input type="text" placeholder="e.g. Brass, Bronze &amp; Copper Foundry" value="${esc(d.tagline||'')}" oninput="setLHVal('tagline',this.value)"></div>
    <div class="field"><label>Header accent / border colour</label>
      <input type="color" value="${d.headerBorderColor||'#F5C400'}" oninput="setLHVal('headerBorderColor',this.value)"></div>
    <div class="range-row"><label style="width:110px;font-size:11.5px;color:var(--slate)">Border thickness</label>
      <input type="range" min="0" max="8" value="${d.headerBorderWidth}" oninput="setLHVal('headerBorderWidth',this.value);this.nextElementSibling.textContent=this.value+'px'">
      <span class="range-val">${d.headerBorderWidth}px</span></div>

    <div class="lh-section-title">Footer &amp; Document Control Block</div>
    ${lhOptCards('footerStyle', FOOTER_STYLES, d.footerStyle)}
    <div class="check-row"><input type="checkbox" id="lh_docno" ${d.showDocNumber?'checked':''} onchange="setLHVal('showDocNumber',this.checked)"><label for="lh_docno">Show document number</label></div>
    <div class="check-row"><input type="checkbox" id="lh_rev" ${d.showRevision?'checked':''} onchange="setLHVal('showRevision',this.checked)"><label for="lh_rev">Show revision number</label></div>
    <div class="check-row"><input type="checkbox" id="lh_effd" ${d.showEffectiveDate?'checked':''} onchange="setLHVal('showEffectiveDate',this.checked)"><label for="lh_effd">Show effective / issue date</label></div>
    <div class="check-row"><input type="checkbox" id="lh_pg" ${d.showPageNumbers?'checked':''} onchange="setLHVal('showPageNumbers',this.checked)"><label for="lh_pg">Show page numbers (live in Word export)</label></div>
    <div class="check-row"><input type="checkbox" id="lh_regf" ${d.showRegNosInFooter?'checked':''} onchange="setLHVal('showRegNosInFooter',this.checked)"><label for="lh_regf">Show Reg/VAT/COID numbers in footer</label></div>
    <div class="check-row"><input type="checkbox" id="lh_ctrl" ${d.showControlledCopy?'checked':''} onchange="setLHVal('showControlledCopy',this.checked)"><label for="lh_ctrl">Show "Controlled Document" stamp</label></div>
    <div class="field"><label>Controlled copy stamp text</label>
      <input type="text" value="${esc(d.controlledCopyText||'')}" oninput="setLHVal('controlledCopyText',this.value)"></div>
    <div class="field"><label>Custom footer note (optional)</label>
      <input type="text" placeholder="e.g. ISO 45001:2018 / ISO 9001:2015 certified" value="${esc(d.footerCustomText||'')}" oninput="setLHVal('footerCustomText',this.value)"></div>

    <div class="lh-section-title">Typography &amp; Page Margins</div>
    <div class="field"><label>Document font</label>
      <select onchange="setLHVal('fontFamily',this.value)">
        ${LH_FONTS.map(f=>`<option value='${f}' ${d.fontFamily===f?'selected':''}>${f.split(',')[0].replace(/"/g,'')}</option>`).join('')}
      </select></div>
    <div class="range-row"><label style="width:110px;font-size:11.5px;color:var(--slate)">Body text size</label>
      <input type="range" min="9" max="13" value="${d.bodyFontSizePt}" oninput="setLHVal('bodyFontSizePt',this.value);this.nextElementSibling.textContent=this.value+'pt'">
      <span class="range-val">${d.bodyFontSizePt}pt</span></div>
    <div class="range-row"><label style="width:110px;font-size:11.5px;color:var(--slate)">Top margin</label>
      <input type="range" min="8" max="30" value="${d.marginTopMm}" oninput="setLHVal('marginTopMm',this.value);this.nextElementSibling.textContent=this.value+'mm'">
      <span class="range-val">${d.marginTopMm}mm</span></div>
    <div class="range-row"><label style="width:110px;font-size:11.5px;color:var(--slate)">Bottom margin</label>
      <input type="range" min="8" max="30" value="${d.marginBottomMm}" oninput="setLHVal('marginBottomMm',this.value);this.nextElementSibling.textContent=this.value+'mm'">
      <span class="range-val">${d.marginBottomMm}mm</span></div>
    <div class="range-row"><label style="width:110px;font-size:11.5px;color:var(--slate)">Side margins</label>
      <input type="range" min="8" max="25" value="${d.marginSideMm}" oninput="setLHVal('marginSideMm',this.value);this.nextElementSibling.textContent=this.value+'mm'">
      <span class="range-val">${d.marginSideMm}mm</span></div>

    <div class="info-box mt-8">Company name, address, contact details and Reg/VAT/COID numbers themselves are set in <a href="#" onclick="navigate('setup');return false;">System Setup &rarr; Contact</a>.</div>
  `;
}

function setLHOpt(key, val) {
  window._lhDraft[key] = val;
  const group = document.getElementById('lh-opt-'+key);
  if (group) group.querySelectorAll('.opt-card').forEach(c => c.classList.toggle('active', c.dataset.val === val));
  renderLHPreview();
}
function setLHVal(key, val) {
  const numeric = ['logoWidthMm','logoMaxHeightMm','headerBorderWidth','bodyFontSizePt','marginTopMm','marginBottomMm','marginSideMm'];
  window._lhDraft[key] = numeric.includes(key) ? Number(val) : val;
  renderLHPreview();
}

function renderLHPreview() {
  const ov = window._lhDraft;
  const sampleMeta = { 'Ref':'HSE-2026-1042', 'Rev':'2', 'Date': fmtDate(today()), 'Prepared By':'M de Wet' };
  const sampleContent = `
    <p>This preview shows exactly how a typical HSE document — a procedure, inspection report, risk assessment or appointment letter — will look once exported to Print, PDF or Word. Body text, tables and the sign-off block all re-flow automatically to fit the page, and this header and footer repeat identically on every subsequent page.</p>
    <table class="datatable"><thead><tr><th>Ref</th><th>Description</th><th>Responsible</th><th>Status</th></tr></thead><tbody>
      <tr><td>1</td><td>Sample hazard control measure</td><td>Line Manager</td><td>Compliant</td></tr>
      <tr><td>2</td><td>Sample inspection finding</td><td>SHEQ Officer</td><td>Open</td></tr>
      <tr><td>3</td><td>Sample corrective action</td><td>Contractor</td><td>Closed</td></tr>
    </tbody></table>
    <p>Additional narrative text can run to multiple pages — the letterhead auto-fits and repeats on each one, so the logo never overlaps content or gets cut off.</p>`;
  const inner = buildDocHtml('Sample HSE Document Title', sampleContent, sampleMeta, null, ov);
  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>${buildExportCSS(ov)}</style></head><body>${inner}</body></html>`;
  const frame = document.getElementById('lh-preview-frame');
  if (frame) frame.srcdoc = html;
}

function saveLHDesign() {
  DB.setup.letterhead = Object.assign({}, window._lhDraft);
  saveDB();
  toast('Letterhead design saved — applied to every document export');
}
function resetLHDesign() {
  if (!confirm('Reset the letterhead design to the default layout? This does not affect Company Details.')) return;
  window._lhDraft = Object.assign({}, defaultDB().setup.letterhead);
  renderLHControls();
  renderLHPreview();
}
