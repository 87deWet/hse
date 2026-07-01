/* ================================================================
   SETUP MODULE — Full system configuration
   User defines: system name, departments, work areas, document types,
   permit types, inspection types, risk categories, contractor
   checklist items, induction sections, reward types, doc numbering,
   regulatory references and document upload categories.
   ================================================================ */

VIEWS.setup = function(el) {
  const s = DB.setup;
  el.innerHTML = `
    <div class="view-head">
      <div>
        <h2>System Setup</h2>
        <div class="desc">Configure every aspect of your HSE system — names, lists, formats and branding.</div>
      </div>
      <div class="actions">
        <button class="btn btn-accent" onclick="saveSetup()">&#10003; Save All Settings</button>
      </div>
    </div>
    ${!s.setupDone?`<div class="warn-box">&#9888; Complete setup before using the system. Fill in your details below and click <strong>Save All Settings</strong>.</div>`:''}

    <div class="tabs" id="setup-tabs">
      <div class="tab active" data-pane="identity">Identity</div>
      <div class="tab" data-pane="contact">Contact</div>
      <div class="tab" data-pane="numbering">Document Numbering</div>
      <div class="tab" data-pane="lists">Lists &amp; Types</div>
      <div class="tab" data-pane="risk">Risk Setup</div>
      <div class="tab" data-pane="contractor">Contractor Setup</div>
      <div class="tab" data-pane="induction">Induction Setup</div>
      <div class="tab" data-pane="rewards">Reward Types</div>
      <div class="tab" data-pane="brand">Branding</div>
      <div class="tab" data-pane="regulatory">Regulatory Refs</div>
    </div>

    <!-- IDENTITY -->
    <div class="setup-pane card card-pad" data-pane="identity">
      <div class="grid g2">
        <div class="field"><label class="req">System Name</label>
          <input type="text" id="s_sysName" value="${esc(s.systemName)}" placeholder="e.g. HSE Management System">
          <div class="hint">Displayed in the sidebar header and on all documents.</div>
        </div>
        <div class="field"><label>Developed by</label>
          <input type="text" id="s_devBy" value="${esc(s.developedBy||'Developed by M de Wet')}">
          <div class="hint">Appears in document footers.</div>
        </div>
        <div class="field"><label>Company / Organisation Name</label>
          <input type="text" id="s_company" value="${esc(s.company)}">
        </div>
        <div class="field"><label>Trading As (if different)</label>
          <input type="text" id="s_tradingAs" value="${esc(s.tradingAs)}">
        </div>
      </div>
    </div>

    <!-- CONTACT -->
    <div class="setup-pane card card-pad" data-pane="contact" style="display:none">
      <div class="grid g2">
        <div class="field"><label>Physical Address</label>
          <input type="text" id="s_addr" value="${esc(s.address)}" placeholder="Street address or P.O. Box">
        </div>
        <div class="field"><label>City / Town</label>
          <input type="text" id="s_city" value="${esc(s.city)}">
        </div>
        <div class="field"><label>Province</label>
          <input type="text" id="s_prov" value="${esc(s.province)}">
        </div>
        <div class="field"><label>Postal Code</label>
          <input type="text" id="s_postal" value="${esc(s.postal)}">
        </div>
        <div class="field"><label>Country</label>
          <input type="text" id="s_country" value="${esc(s.country||'South Africa')}">
        </div>
        <div class="field"><label>Phone</label>
          <input type="tel" id="s_phone" value="${esc(s.phone)}">
        </div>
        <div class="field"><label>Email</label>
          <input type="email" id="s_email" value="${esc(s.email)}">
        </div>
        <div class="field"><label>Website</label>
          <input type="url" id="s_web" value="${esc(s.website)}">
        </div>
      </div>
      <h3 style="margin-top:18px">Company Registration Details</h3>
      <div class="desc" style="margin-bottom:10px">Used on the Letterhead Designer footer and available to the Contractor / Letter of Good Standing modules.</div>
      <div class="grid g2">
        <div class="field"><label>CIPC Company Registration No.</label>
          <input type="text" id="s_regNo" value="${esc(s.regNumber)}" placeholder="e.g. 1998/012345/07">
        </div>
        <div class="field"><label>VAT Registration No.</label>
          <input type="text" id="s_vatNo" value="${esc(s.vatNumber)}">
        </div>
        <div class="field"><label>COID / Compensation Fund Reg. No.</label>
          <input type="text" id="s_coidNo" value="${esc(s.coidNumber)}">
          <div class="hint">Feeds the Letter of Good Standing reference.</div>
        </div>
        <div class="field"><label>FEM / Industry Registration No. (if applicable)</label>
          <input type="text" id="s_fscmNo" value="${esc(s.fscmNumber)}">
        </div>
      </div>
    </div>

    <!-- DOCUMENT NUMBERING -->
    <div class="setup-pane card card-pad" data-pane="numbering" style="display:none">
      <div class="info-box">
        Build your document number format using tokens:<br>
        <strong>{PREFIX}</strong> = your prefix (e.g. HSE or TBK-HSE) &nbsp;
        <strong>{YEAR}</strong> = 4-digit year &nbsp;
        <strong>{MONTH}</strong> = 2-digit month &nbsp;
        <strong>{SEQ}</strong> = auto-incrementing sequence number
      </div>
      <div class="grid g2">
        <div class="field"><label>Document Number Format</label>
          <input type="text" id="s_fmt" value="${esc(s.docNumberFormat||'{PREFIX}-{YEAR}-{SEQ}')}"
            placeholder="{PREFIX}-{YEAR}-{SEQ}" oninput="previewDocNum()">
          <div class="hint">Example: <strong id="doc-num-preview">${previewFormat(s.docNumberFormat, s.docPrefix, s.docSeqNext, s.docSeqPad)}</strong></div>
        </div>
        <div class="field"><label>Prefix</label>
          <input type="text" id="s_prefix" value="${esc(s.docPrefix||'HSE')}" oninput="previewDocNum()">
        </div>
        <div class="field"><label>Next Sequence Number</label>
          <input type="number" id="s_seq" value="${s.docSeqNext||1001}">
        </div>
        <div class="field"><label>Sequence Number Padding (digits)</label>
          <select id="s_pad">
            ${[3,4,5,6].map(n=>`<option value="${n}" ${(s.docSeqPad||4)==n?'selected':''}>${n} digits (e.g. ${'0'.repeat(n-1)}1)</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field"><label>Document Types (define here — used in Document Register)</label>
        <div id="le-docTypes"></div>
      </div>
    </div>

    <!-- LISTS & TYPES -->
    <div class="setup-pane card card-pad" data-pane="lists" style="display:none">
      <div class="grid g2">
        <div class="field"><label>Departments</label>
          <div id="le-depts"></div>
        </div>
        <div class="field"><label>Work Areas / Sites / Projects</label>
          <div id="le-areas"></div>
        </div>
        <div class="field"><label>Permit Types</label>
          <div id="le-permits"></div>
        </div>
        <div class="field"><label>Inspection Types</label>
          <div id="le-insp"></div>
        </div>
      </div>
    </div>

    <!-- RISK SETUP -->
    <div class="setup-pane card card-pad" data-pane="risk" style="display:none">
      <div class="info-box">
        Risk Score = Severity &times; Probability &times; Exposure<br>
        <strong>Very High</strong> &#8805; 60 &nbsp;
        <strong>High</strong> &#8805; 30 &nbsp;
        <strong>Medium</strong> &#8805; 15 &nbsp;
        <strong>Low</strong> &#8805; 5 &nbsp;
        <strong>Very Low</strong> &lt; 5
      </div>
      <div class="field"><label>Risk / Hazard Categories</label>
        <div id="le-riskCats"></div>
      </div>
      <div class="field"><label>Regulatory / Standard References (shown on risk entries)</label>
        <div id="le-regs"></div>
      </div>
    </div>

    <!-- CONTRACTOR SETUP -->
    <div class="setup-pane card card-pad" data-pane="contractor" style="display:none">
      <div class="info-box">
        Define the compliance documents / checklist items every contractor must provide before starting work.
        These appear as checkboxes on each contractor record.
      </div>
      <div class="field"><label>Contractor Compliance Checklist Items</label>
        <div id="le-conChk"></div>
      </div>
    </div>

    <!-- INDUCTION SETUP -->
    <div class="setup-pane card card-pad" data-pane="induction" style="display:none">
      <div class="info-box">
        Define the sections that make up your induction programme.
        Each completed induction records which sections were covered.
      </div>
      <div class="field"><label>Induction Sections</label>
        <div id="le-inductSections"></div>
      </div>
    </div>

    <!-- REWARD TYPES -->
    <div class="setup-pane card card-pad" data-pane="rewards" style="display:none">
      <div class="field"><label>HSE Reward / Recognition Types</label>
        <div id="le-rewardTypes"></div>
      </div>
    </div>

    <!-- BRANDING -->
    <div class="setup-pane card card-pad" data-pane="brand" style="display:none">
      <div class="grid g2">
        <div class="field"><label>Company Logo</label>
          <input type="file" id="logo-input" accept="image/*">
          <div class="hint">PNG or JPG — shown on sidebar and all documents.</div>
          ${s.logo?`<div class="mt-8"><img src="${s.logo}" style="max-height:56px;border:1px solid var(--line);border-radius:4px;padding:3px;">
            <a href="#" onclick="clearLogo();return false;" style="font-size:11px;margin-left:8px;color:var(--signal-red)">Remove</a></div>`:''}
        </div>
        <div class="field"><label>Accent / Highlight Colour</label>
          <input type="color" id="s_color" value="${s.accentColor||'#F5C400'}">
          <div class="hint">Used throughout the system and on document headers.</div>
        </div>
      </div>
      <div class="info-box mt-8">For full control over the header layout, logo size/position, footer content, doc numbering block and ISO-compliant controlled-copy stamp on every exported document, use the
        <a href="#" onclick="navigate('letterhead');return false;"><strong>Letterhead Designer</strong></a> under Overview in the sidebar.</div>
    </div>

    <!-- REGULATORY REFS -->
    <div class="setup-pane card card-pad" data-pane="regulatory" style="display:none">
      <div class="info-box">
        Build your own list of regulatory references. These can be selected when adding legal register entries, risk records and audit findings.
      </div>
      <div class="field"><label>Regulatory References</label>
        <div id="le-regRefs"></div>
      </div>
    </div>
  `;

  /* Tab switching */
  el.querySelectorAll('#setup-tabs .tab').forEach(tab => {
    tab.onclick = () => {
      el.querySelectorAll('#setup-tabs .tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      el.querySelectorAll('.setup-pane').forEach(p => p.style.display = 'none');
      el.querySelector(`.setup-pane[data-pane="${tab.dataset.pane}"]`).style.display = 'block';
      initSetupPaneLists(tab.dataset.pane);
    };
  });

  /* Init visible pane */
  initSetupPaneLists('identity');

  /* Logo handler */
  document.getElementById('logo-input').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    if (f.size > 500*1024 && !confirm(`Logo is ${(f.size/1024).toFixed(0)} KB. Large logos slow backup files. Continue?`)) return;
    const r = new FileReader();
    r.onload = ev => { DB.setup.logo = ev.target.result; saveDB(); applyBrand(); navigate('setup'); toast('Logo updated'); };
    r.readAsDataURL(f);
  };
};

function initSetupPaneLists(pane) {
  if (pane === 'numbering') {
    bindListEditor('le-docTypes', 'setup.documentTypes', 'e.g. Procedure');
  }
  if (pane === 'lists') {
    bindListEditor('le-depts',   'setup.departments',  'e.g. Melting');
    bindListEditor('le-areas',   'setup.workAreas',    'e.g. Furnace Bay');
    bindListEditor('le-permits', 'setup.permitTypes',  'e.g. Hot Work');
    bindListEditor('le-insp',    'setup.inspectionTypes', 'e.g. Daily Safety Walk');
  }
  if (pane === 'risk') {
    bindListEditor('le-riskCats','setup.riskCategories','e.g. Safety');
    bindListEditor('le-regs',    'setup.regulatoryRefs','e.g. OHS Act s8');
  }
  if (pane === 'contractor') {
    bindListEditor('le-conChk',  'setup.contractorChecklistItems', 'e.g. COID Good Standing Letter');
  }
  if (pane === 'induction') {
    bindListEditor('le-inductSections','setup.inductionSections','e.g. Emergency Procedures');
  }
  if (pane === 'rewards') {
    bindListEditor('le-rewardTypes','setup.rewardTypes','e.g. Safety Star of the Month');
  }
  if (pane === 'regulatory') {
    bindListEditor('le-regRefs', 'setup.regulatoryRefs', 'e.g. OHS Act s8');
  }
}

function previewFormat(fmt, prefix, seq, pad) {
  if (!fmt) fmt = '{PREFIX}-{YEAR}-{SEQ}';
  const now = new Date();
  const s   = String(seq||1001).padStart(Number(pad)||4,'0');
  return fmt
    .replace('{PREFIX}', prefix||'HSE')
    .replace('{YEAR}',   now.getFullYear())
    .replace('{MONTH}',  String(now.getMonth()+1).padStart(2,'0'))
    .replace('{SEQ}',    s);
}

function previewDocNum() {
  const fmt    = document.getElementById('s_fmt')?.value || '{PREFIX}-{YEAR}-{SEQ}';
  const prefix = document.getElementById('s_prefix')?.value || 'HSE';
  const pad    = document.getElementById('s_pad')?.value || 4;
  const seq    = DB.setup.docSeqNext || 1001;
  const prev   = document.getElementById('doc-num-preview');
  if (prev) prev.textContent = previewFormat(fmt, prefix, seq, pad);
}

function saveSetup() {
  const g = id => document.getElementById(id)?.value?.trim() || '';
  const s = DB.setup;

  s.systemName       = g('s_sysName')  || 'HSE Management System';
  s.developedBy      = g('s_devBy')    || 'Developed by M de Wet';
  s.company          = g('s_company');
  s.tradingAs        = g('s_tradingAs');
  s.address          = g('s_addr');
  s.city             = g('s_city');
  s.province         = g('s_prov');
  s.postal           = g('s_postal');
  s.country          = g('s_country')  || 'South Africa';
  s.phone            = g('s_phone');
  s.email            = g('s_email');
  s.website          = g('s_web');
  s.regNumber        = g('s_regNo');
  s.vatNumber        = g('s_vatNo');
  s.coidNumber       = g('s_coidNo');
  s.fscmNumber       = g('s_fscmNo');
  s.docNumberFormat  = g('s_fmt')      || '{PREFIX}-{YEAR}-{SEQ}';
  s.docPrefix        = g('s_prefix')   || 'HSE';
  s.docSeqNext       = Number(document.getElementById('s_seq')?.value) || 1001;
  s.docSeqPad        = Number(document.getElementById('s_pad')?.value) || 4;
  s.accentColor      = document.getElementById('s_color')?.value || '#F5C400';
  s.setupDone        = !!s.systemName;

  saveDB(); applyBrand(); renderNav(); navigate('setup');
  toast('Setup saved');
}

function clearLogo() {
  DB.setup.logo = '';
  saveDB(); applyBrand(); navigate('setup'); toast('Logo removed');
}
