/* ================================================================
   HSE MODULES
   Risk | Legal | Appointments | Incidents | Inspections | Permits
   Audits | NCRs | Checklists | PPE | Training | Medical | Environment
   Emergency | SHE Committee | Contractors | Documents | Uploads
   Custom Registers
   ================================================================ */

/* ---- shared delete with nav ---- */
function delRec(col, id) { deleteRec(col, id, CURRENT_VIEW); }

/* ---- Report button helper ---- */
function reportBtn(label, fn) {
  return `<button class="btn" onclick="${fn}">&#128438; ${label}</button>`;
}

/* ---- Setup list selectors ---- */
function deptOptions(sel) {
  return (DB.setup.departments||[]).map(d=>`<option ${d===sel?'selected':''}>${esc(d)}</option>`).join('');
}
function areaOptions(sel) {
  return (DB.setup.workAreas||[]).map(d=>`<option ${d===sel?'selected':''}>${esc(d)}</option>`).join('');
}
function riskCatOptions(sel) {
  return (DB.setup.riskCategories||[]).map(d=>`<option ${d===sel?'selected':''}>${esc(d)}</option>`).join('');
}
function refOptions(sel) {
  return (DB.setup.regulatoryRefs||[]).map(d=>`<option ${d===sel?'selected':''}>${esc(d)}</option>`).join('');
}

/* ================================================================
   RISK REGISTER
   Severity × Probability × Exposure = Risk Score
   After controls: Residual Score = Initial × (1 - Effectiveness%)
   ================================================================ */
VIEWS.risks = function(el) {
  const arr = DB.risks;
  const sorted = [...arr].sort((a,b) => {
    const ra = calcRisk(a.severity,a.probability,a.exposure);
    const rb = calcRisk(b.severity,b.probability,b.exposure);
    return rb.score - ra.score;
  });

  el.innerHTML = `
    <div class="view-head">
      <div><h2>Risk Register</h2>
        <div class="desc">Hazard/Aspect &rarr; Risk/Impact &rarr; S&times;P&times;E &rarr; Controls &rarr; Residual Risk (sorted High to Low)</div>
      </div>
      <div class="actions">
        ${reportBtn('Export Excel','exportRisksXLS()')}
        ${reportBtn('Risk Report','previewRiskReport()')}
        <button class="btn btn-accent" onclick="openRiskEditor()">+ Add Risk</button>
      </div>
    </div>
    ${complianceStrip(arr,'reviewDate','review')}
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr>
        <th>Ref</th><th>Category</th><th>Hazard / Aspect</th><th>Risk / Impact</th>
        <th class="num">S</th><th class="num">P</th><th class="num">E</th>
        <th>Initial Risk</th><th>Controls</th><th class="num">Eff%</th>
        <th>Residual Risk</th><th>Responsible</th><th>Review</th><th></th>
      </tr></thead>
      <tbody>
        ${sorted.map(r => {
          const init = calcRisk(r.severity, r.probability, r.exposure);
          const res  = calcResidual(init.score, r.effectiveness);
          return `<tr>
            <td class="ref">${esc(r.ref)}</td>
            <td>${esc(r.category)}</td>
            <td><strong>${esc(r.hazard)}</strong></td>
            <td>${esc(r.impact)}</td>
            <td class="num">${r.severity}</td>
            <td class="num">${r.probability}</td>
            <td class="num">${r.exposure}</td>
            <td><span class="risk-badge ${init.cls}">${init.label}<br><small>${init.score}</small></span></td>
            <td class="small" style="max-width:160px">${esc((r.controls||'').slice(0,70))}${(r.controls||'').length>70?'…':''}</td>
            <td class="num">${r.effectiveness||0}%</td>
            <td><span class="risk-badge ${res.cls}">${res.label}<br><small>${res.score}</small></span></td>
            <td>${esc(r.responsible)}</td>
            <td>${duePill(r.reviewDate)}</td>
            <td class="flex gap-8">
              <button class="btn btn-sm" onclick="openRiskEditor('${r.id}')">Edit</button>
              <button class="btn btn-sm btn-danger" onclick="delRec('risks','${r.id}')">Del</button>
            </td>
          </tr>`;
        }).join('') || '<tr class="empty-row"><td colspan="14">No risks captured — add the first one</td></tr>'}
      </tbody>
    </table></div></div>`;
};

function openRiskEditor(id) {
  const r = id ? DB.risks.find(x=>x.id===id) : {
    id:uid('rsk'), ref:genDocNumber(), category:'', hazard:'', aspect:'',
    impact:'', risk:'', severity:3, probability:3, exposure:3,
    controls:'', ppe:'', effectiveness:50, responsible:'',
    reviewDate:'', legalRef:'', notes:'', status:'Open'
  };
  const init = calcRisk(r.severity, r.probability, r.exposure);
  const res  = calcResidual(init.score, r.effectiveness);

  openModal('riskModal','Risk Register Entry', `
    <div class="grid g2">
      <div class="field"><label>Reference No.</label><input type="text" id="rk_ref" value="${esc(r.ref)}"></div>
      <div class="field"><label>Category</label>
        <select id="rk_cat"><option value="">— Select —</option>${riskCatOptions(r.category)}</select>
      </div>
      <div class="field"><label class="req">Hazard / Aspect</label>
        <input type="text" id="rk_haz" value="${esc(r.hazard)}" placeholder="What can go wrong / what aspect exists">
      </div>
      <div class="field"><label class="req">Risk / Impact</label>
        <input type="text" id="rk_imp" value="${esc(r.impact)}" placeholder="What is the potential consequence">
      </div>
      <div class="field"><label>Work Area</label>
        <select id="rk_area"><option value="">— Select —</option>${areaOptions(r.area)}</select>
      </div>
      <div class="field"><label>Legal / Regulatory Reference</label>
        <select id="rk_ref2"><option value="">— Select —</option>${refOptions(r.legalRef)}</select>
      </div>
    </div>

    <div class="section-head">Risk Assessment — Before Controls (S × P × E)</div>
    <div class="info-box">
      <strong>Severity (S):</strong> 1=Negligible 2=Minor 3=Moderate 4=Major 5=Catastrophic &nbsp;&bull;&nbsp;
      <strong>Probability (P):</strong> 1=Rare 2=Unlikely 3=Possible 4=Likely 5=Almost Certain &nbsp;&bull;&nbsp;
      <strong>Exposure (E):</strong> 1=Seldom 2=Occasionally 3=Regularly 4=Frequently 5=Continuously
    </div>
    <div class="grid g3">
      <div class="field"><label>Severity (1–5)</label>
        <input type="number" id="rk_sev" min="1" max="5" value="${r.severity}" oninput="updateRiskCalc()">
      </div>
      <div class="field"><label>Probability (1–5)</label>
        <input type="number" id="rk_prob" min="1" max="5" value="${r.probability}" oninput="updateRiskCalc()">
      </div>
      <div class="field"><label>Exposure (1–5)</label>
        <input type="number" id="rk_exp" min="1" max="5" value="${r.exposure}" oninput="updateRiskCalc()">
      </div>
    </div>
    <div id="rk_initial_preview" class="mb-12">
      <span class="risk-badge ${init.cls}">${init.label} — Score: ${init.score}</span>
    </div>

    <div class="section-head">Controls (Eliminate → Substitute → Engineering → Administrative → PPE)</div>
    <div class="field"><label>Control Measures</label>
      <textarea id="rk_ctrl" style="min-height:80px">${esc(r.controls)}</textarea>
    </div>
    <div class="field"><label>PPE Required</label>
      <input type="text" id="rk_ppe" value="${esc(r.ppe)}">
    </div>
    <div class="field"><label>Control Effectiveness (%)</label>
      <input type="number" id="rk_eff" min="0" max="100" value="${r.effectiveness||50}" oninput="updateRiskCalc()">
      <div class="hint">0% = controls have no effect &nbsp; 100% = risk completely eliminated</div>
    </div>
    <div id="rk_residual_preview" class="mb-12">
      <span class="risk-badge ${res.cls}">Residual: ${res.label} — Score: ${res.score}</span>
    </div>

    <div class="grid g2">
      <div class="field"><label>Responsible Person</label>
        <input type="text" id="rk_resp" value="${esc(r.responsible)}">
      </div>
      <div class="field"><label>Review Date</label>
        <input type="date" id="rk_rev" value="${r.reviewDate||''}">
      </div>
      <div class="field"><label>Status</label>
        <select id="rk_status">
          <option ${r.status==='Open'?'selected':''}>Open</option>
          <option ${r.status==='Closed'?'selected':''}>Closed</option>
          <option ${r.status==='Under Review'?'selected':''}>Under Review</option>
        </select>
      </div>
    </div>
    <div class="field"><label>Notes</label><textarea id="rk_notes">${esc(r.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('riskModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveRisk('${r.id}')">Save</button>`,'800px');
  setTimeout(updateRiskCalc, 50);
}

function updateRiskCalc() {
  const s = Number(document.getElementById('rk_sev')?.value)||0;
  const p = Number(document.getElementById('rk_prob')?.value)||0;
  const e = Number(document.getElementById('rk_exp')?.value)||0;
  const eff = Number(document.getElementById('rk_eff')?.value)||0;
  const init = calcRisk(s,p,e);
  const res  = calcResidual(init.score, eff);
  const ip = document.getElementById('rk_initial_preview');
  const rp = document.getElementById('rk_residual_preview');
  if (ip) ip.innerHTML = `<span class="risk-badge ${init.cls}">${init.label} — Score: ${init.score}</span>`;
  if (rp) rp.innerHTML = `<span class="risk-badge ${res.cls}">Residual: ${res.label} — Score: ${res.score} &nbsp; (Effectiveness: ${eff}%)</span>`;
}

function saveRisk(id) {
  const hazard = document.getElementById('rk_haz').value.trim();
  const impact = document.getElementById('rk_imp').value.trim();
  if (!hazard || !impact) { toast('Hazard and impact/risk are required'); return; }
  const data = {
    id, ref: document.getElementById('rk_ref').value || (DB.risks.find(x=>x.id===id)?.ref||genDocNumber()),
    category: document.getElementById('rk_cat').value,
    hazard, impact, area: document.getElementById('rk_area').value,
    legalRef: document.getElementById('rk_ref2').value,
    severity:    Number(document.getElementById('rk_sev').value)||1,
    probability: Number(document.getElementById('rk_prob').value)||1,
    exposure:    Number(document.getElementById('rk_exp').value)||1,
    controls:    document.getElementById('rk_ctrl').value,
    ppe:         document.getElementById('rk_ppe').value,
    effectiveness: Number(document.getElementById('rk_eff').value)||0,
    responsible: document.getElementById('rk_resp').value,
    reviewDate:  document.getElementById('rk_rev').value,
    status:      document.getElementById('rk_status').value,
    notes:       document.getElementById('rk_notes').value,
  };
  const idx = DB.risks.findIndex(x=>x.id===id);
  if (idx>=0) DB.risks[idx]=data; else DB.risks.push(data);
  saveDB(); closeModal('riskModal'); navigate('risks'); toast('Risk saved');
}
function exportRisksXLS() {
  const rows = [...DB.risks].sort((a,b)=>{
    return calcRisk(b.severity,b.probability,b.exposure).score - calcRisk(a.severity,a.probability,a.exposure).score;
  }).map(r=>{
    const i = calcRisk(r.severity,r.probability,r.exposure);
    const res = calcResidual(i.score,r.effectiveness);
    return [r.ref,r.category,r.hazard,r.impact,r.area,r.severity,r.probability,r.exposure,i.label,i.score,r.controls,r.ppe,r.effectiveness+'%',res.label,res.score,r.responsible,r.reviewDate,r.status];
  });
  exportXLS([['REF','CATEGORY','HAZARD / ASPECT','RISK / IMPACT','AREA','S','P','E','INITIAL RISK','SCORE','CONTROLS','PPE','EFFECTIVENESS','RESIDUAL RISK','RESIDUAL SCORE','RESPONSIBLE','REVIEW DATE','STATUS'],...rows],'Risk_Register.xls');
}
function previewRiskReport() {
  const sorted = [...DB.risks].sort((a,b)=>calcRisk(b.severity,b.probability,b.exposure).score-calcRisk(a.severity,a.probability,a.exposure).score);
  const rows = sorted.map(r=>{
    const i=calcRisk(r.severity,r.probability,r.exposure);
    const res=calcResidual(i.score,r.effectiveness);
    return `<tr><td>${esc(r.ref)}</td><td>${esc(r.hazard)}</td><td>${esc(r.impact)}</td>
      <td><span class="risk-badge ${i.cls}">${i.label} (${i.score})</span></td>
      <td>${esc(r.controls)}</td>
      <td><span class="risk-badge ${res.cls}">${res.label} (${res.score})</span></td>
      <td>${esc(r.responsible)}</td></tr>`;
  }).join('');
  previewDoc('Risk Register', `<table><thead><tr>
    <th>Ref</th><th>Hazard / Aspect</th><th>Risk / Impact</th>
    <th>Initial Risk</th><th>Controls</th><th>Residual Risk</th><th>Responsible</th>
    </tr></thead><tbody>${rows}</tbody></table>`,
    {'Date': fmtDate(today()), 'Total Risks': DB.risks.length,
     'High / Very High': DB.risks.filter(r=>['High','Very High'].includes(calcRisk(r.severity,r.probability,r.exposure).label)).length});
}

/* ================================================================
   LEGAL REGISTER
   ================================================================ */
VIEWS.legal = function(el) {
  const arr = DB.legalRegister;
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Legal Register</h2><div class="desc">Applicable legislation, regulations and standards</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportLegalXLS()')}
        ${reportBtn('Legal Report','previewLegalReport()')}
        <button class="btn btn-accent" onclick="openLegalEditor()">+ Add Requirement</button>
      </div>
    </div>
    ${complianceStrip(arr,'nextReviewDate','review')}
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Ref</th><th>Legislation / Standard</th><th>Section</th><th>Category</th><th>Responsible</th><th>Status</th><th>Next Review</th><th></th></tr></thead>
      <tbody>
        ${arr.map(r=>`<tr>
          <td class="ref">${esc(r.ref)}</td>
          <td><strong>${esc(r.title)}</strong><div class="small text-muted">${esc(r.requirement?.slice(0,60)||'')}</div></td>
          <td class="small">${esc(r.section)}</td><td>${esc(r.category)}</td>
          <td>${esc(r.responsible)}</td><td>${pill(r.status)}</td>
          <td>${duePill(r.nextReviewDate)}</td>
          <td class="flex gap-8">
            <button class="btn btn-sm" onclick="openLegalEditor('${r.id}')">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="delRec('legalRegister','${r.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="8">No legal requirements captured</td></tr>'}
      </tbody>
    </table></div></div>`;
};
function openLegalEditor(id) {
  const r = id ? DB.legalRegister.find(x=>x.id===id) : {
    id:uid('lr'), ref:genDocNumber(), title:'', section:'', category:'Health & Safety',
    requirement:'', responsible:'', status:'Compliant', notes:'', nextReviewDate:''
  };
  const cats = ['Health & Safety','Environment','Quality','Labour','Fire','Electrical','Pressure Equipment','Machinery','Hazardous Substances','Atmospheric Emissions','Other'];
  openModal('legalModal', id?'Edit Legal Requirement':'New Legal Requirement', `
    <div class="grid g2">
      <div class="field"><label class="req">Legislation / Standard</label><input type="text" id="lr_title" value="${esc(r.title)}" placeholder="e.g. OHS Act 85 of 1993"></div>
      <div class="field"><label>Section / Clause</label><input type="text" id="lr_sec" value="${esc(r.section)}" placeholder="e.g. Section 8(1)"></div>
      <div class="field"><label>Category</label><select id="lr_cat">${cats.map(c=>`<option ${c===r.category?'selected':''}>${c}</option>`).join('')}</select></div>
      <div class="field"><label>Responsible</label><input type="text" id="lr_resp" value="${esc(r.responsible)}"></div>
      <div class="field"><label>Status</label>
        <select id="lr_status"><option ${r.status==='Compliant'?'selected':''}>Compliant</option><option ${r.status==='Non-Conformance'?'selected':''}>Non-Conformance</option><option ${r.status==='Under Review'?'selected':''}>Under Review</option><option ${r.status==='N/A'?'selected':''}>N/A</option></select>
      </div>
      <div class="field"><label>Next Review Date</label><input type="date" id="lr_rev" value="${r.nextReviewDate||''}"></div>
    </div>
    <div class="field"><label>Key Requirement</label><textarea id="lr_req">${esc(r.requirement)}</textarea></div>
    <div class="field"><label>Notes / Evidence</label><textarea id="lr_notes">${esc(r.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('legalModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveLegal('${r.id}')">Save</button>`,'700px');
}
function saveLegal(id) {
  const title = document.getElementById('lr_title').value.trim();
  if (!title) { toast('Title required'); return; }
  const data = { id, ref: DB.legalRegister.find(x=>x.id===id)?.ref||genDocNumber(), title,
    section:document.getElementById('lr_sec').value, category:document.getElementById('lr_cat').value,
    responsible:document.getElementById('lr_resp').value, status:document.getElementById('lr_status').value,
    requirement:document.getElementById('lr_req').value, notes:document.getElementById('lr_notes').value,
    nextReviewDate:document.getElementById('lr_rev').value };
  const idx = DB.legalRegister.findIndex(x=>x.id===id);
  if(idx>=0) DB.legalRegister[idx]=data; else DB.legalRegister.push(data);
  saveDB(); closeModal('legalModal'); navigate('legal'); toast('Legal requirement saved');
}
function exportLegalXLS() {
  exportXLS([['REF','LEGISLATION','SECTION','CATEGORY','RESPONSIBLE','STATUS','NEXT REVIEW','REQUIREMENT','NOTES'],
    ...DB.legalRegister.map(r=>[r.ref,r.title,r.section,r.category,r.responsible,r.status,r.nextReviewDate,r.requirement,r.notes])],'Legal_Register.xls');
}
function previewLegalReport() {
  const rows = DB.legalRegister.map(r=>`<tr><td>${esc(r.ref)}</td><td>${esc(r.title)}</td><td>${esc(r.section)}</td><td>${esc(r.category)}</td><td>${esc(r.responsible)}</td><td>${esc(r.status)}</td><td>${fmtDate(r.nextReviewDate)}</td></tr>`).join('');
  previewDoc('Legal Compliance Register',`<table><thead><tr><th>Ref</th><th>Legislation</th><th>Section</th><th>Category</th><th>Responsible</th><th>Status</th><th>Next Review</th></tr></thead><tbody>${rows}</tbody></table>`,{'Date':fmtDate(today()),'Total':DB.legalRegister.length});
}

/* ================================================================
   LEGAL APPOINTMENTS
   ================================================================ */
const APPT_TYPES = ['CEO / s16(1) Representative','s16(2) Designated Person','Safety Officer','First Aider','Fire Equipment Inspector','Incident Investigator','Risk Assessor','GMR2(a) User of Machinery','GMR2(b) Supervisor of Machinery','SHE Representative','Emergency Coordinator','Electrical Installation Inspector','Stacking & Storage Supervisor','Construction Supervisor','Other'];

VIEWS.appointments = function(el) {
  const arr = DB.appointments;
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Legal Appointments</h2><div class="desc">Statutory appointments — OHS Act s16(2), GMR, CR, EAR</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportApptsXLS()')}
        ${reportBtn('Appointments Report','previewApptsReport()')}
        <button class="btn btn-accent" onclick="openApptEditor()">+ Add Appointment</button>
      </div>
    </div>
    ${complianceStrip(arr,'expiryDate','expiry')}
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Ref</th><th>Appointment Type</th><th>Appointee</th><th>Authority</th><th>Appointed</th><th>Expiry</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${arr.map(r=>`<tr>
          <td class="ref">${esc(r.ref)}</td><td><strong>${esc(r.type)}</strong></td>
          <td>${esc(r.appointee)}</td><td class="small">${esc(r.authority)}</td>
          <td>${fmtDate(r.dateAppointed)}</td><td>${duePill(r.expiryDate)}</td>
          <td>${pill(r.status)}</td>
          <td class="flex gap-8">
            <button class="btn btn-sm" onclick="openApptEditor('${r.id}')">Edit</button>
            <button class="btn btn-sm" onclick="previewApptLetter('${r.id}')">Letter</button>
            <button class="btn btn-sm btn-danger" onclick="delRec('appointments','${r.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="8">No appointments captured</td></tr>'}
      </tbody>
    </table></div></div>`;
};
function openApptEditor(id) {
  const r = id ? DB.appointments.find(x=>x.id===id) : {
    id:uid('apt'), ref:genDocNumber(), type:'', appointee:'', authority:'', dateAppointed:today(), expiryDate:'', status:'Active', duties:'', notes:''
  };
  openModal('apptModal', id?'Edit Appointment':'New Legal Appointment', `
    <div class="grid g2">
      <div class="field"><label class="req">Appointment Type</label>
        <select id="ap_type"><option value="">— Select —</option>${APPT_TYPES.map(t=>`<option ${t===r.type?'selected':''}>${t}</option>`).join('')}</select>
      </div>
      <div class="field"><label class="req">Appointee Full Name</label><input type="text" id="ap_name" value="${esc(r.appointee)}"></div>
      <div class="field"><label>Regulatory Authority / Basis</label><input type="text" id="ap_auth" value="${esc(r.authority)}" placeholder="e.g. OHS Act s16(2)"></div>
      <div class="field"><label>Status</label>
        <select id="ap_status"><option ${r.status==='Active'?'selected':''}>Active</option><option ${r.status==='Expired'?'selected':''}>Expired</option><option ${r.status==='Revoked'?'selected':''}>Revoked</option></select>
      </div>
      <div class="field"><label>Date Appointed</label><input type="date" id="ap_date" value="${r.dateAppointed}"></div>
      <div class="field"><label>Expiry Date</label><input type="date" id="ap_exp" value="${r.expiryDate||''}"></div>
    </div>
    <div class="field"><label>Duties / Scope</label><textarea id="ap_duties">${esc(r.duties)}</textarea></div>
    <div class="field"><label>Notes</label><textarea id="ap_notes">${esc(r.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('apptModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveAppt('${r.id}')">Save</button>`,'700px');
}
function saveAppt(id) {
  const type = document.getElementById('ap_type').value;
  const appointee = document.getElementById('ap_name').value.trim();
  if (!type||!appointee) { toast('Appointment type and appointee required'); return; }
  const data = { id, ref: DB.appointments.find(x=>x.id===id)?.ref||genDocNumber(),
    type, appointee, authority:document.getElementById('ap_auth').value,
    dateAppointed:document.getElementById('ap_date').value, expiryDate:document.getElementById('ap_exp').value,
    status:document.getElementById('ap_status').value, duties:document.getElementById('ap_duties').value,
    notes:document.getElementById('ap_notes').value };
  const idx = DB.appointments.findIndex(x=>x.id===id);
  if(idx>=0) DB.appointments[idx]=data; else DB.appointments.push(data);
  saveDB(); closeModal('apptModal'); navigate('appointments'); toast('Appointment saved');
}
function previewApptLetter(id) {
  const r = DB.appointments.find(x=>x.id===id);
  previewDoc(`Letter of Appointment — ${r.type}`,
    `<div class="body-text">Dear ${esc(r.appointee)},\n\nYou are hereby appointed as <strong>${esc(r.type)}</strong> in terms of the ${esc(r.authority||'OHS Act 85 of 1993')}, effective ${fmtDate(r.dateAppointed)}${r.expiryDate?' until '+fmtDate(r.expiryDate):''}.\n\nScope of duties:\n${esc(r.duties||'As per the applicable regulations and company HSE procedures.')}\n\nBy signing below you confirm that you understand and accept the responsibilities attached to this appointment.\n\nYours sincerely,</div>`,
    {'Appointee': r.appointee, 'Appointment': r.type, 'Ref': r.ref, 'Date': fmtDate(r.dateAppointed)});
}
function exportApptsXLS() {
  exportXLS([['REF','TYPE','APPOINTEE','AUTHORITY','DATE APPOINTED','EXPIRY','STATUS','DUTIES'],
    ...DB.appointments.map(r=>[r.ref,r.type,r.appointee,r.authority,r.dateAppointed,r.expiryDate,r.status,r.duties])],'Legal_Appointments.xls');
}
function previewApptsReport() {
  const rows = DB.appointments.map(r=>`<tr><td>${esc(r.ref)}</td><td>${esc(r.type)}</td><td>${esc(r.appointee)}</td><td>${esc(r.authority)}</td><td>${fmtDate(r.dateAppointed)}</td><td>${fmtDate(r.expiryDate)}</td><td>${esc(r.status)}</td></tr>`).join('');
  previewDoc('Legal Appointments Register',`<table><thead><tr><th>Ref</th><th>Appointment</th><th>Appointee</th><th>Authority</th><th>Appointed</th><th>Expiry</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`,{'Date':fmtDate(today()),'Total':DB.appointments.length});
}

/* ================================================================
   INCIDENTS
   ================================================================ */
VIEWS.incidents = function(el) {
  const arr = DB.incidents;
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Incidents &amp; Accidents</h2>
        <div class="desc">OHS Act s24 &bull; COID Act s61 &bull; ISO 45001 §10.2</div>
      </div>
      <div class="actions">
        ${reportBtn('Export Excel','exportIncXLS()')}
        ${reportBtn('Incident Register','previewIncidentRegister()')}
        <button class="btn btn-accent" onclick="openIncidentEditor()">+ Log Incident</button>
      </div>
    </div>
    <div class="stats-row">
      <div class="stat-card"><div class="s-label">Total Incidents</div><div class="s-value">${arr.length}</div></div>
      <div class="stat-card"><div class="s-label">LTI</div><div class="s-value text-red">${arr.filter(i=>i.type==='Lost Time Injury').length}</div><div class="s-sub">s24 reportable</div></div>
      <div class="stat-card"><div class="s-label">Open / Investigating</div><div class="s-value text-amber">${arr.filter(i=>i.status==='Open'||i.status==='Under Investigation').length}</div></div>
      <div class="stat-card"><div class="s-label">Closed This Year</div><div class="s-value text-green">${arr.filter(i=>i.status==='Closed'&&(i.date||'').startsWith(new Date().getFullYear()+'')).length}</div></div>
    </div>
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Ref</th><th>Date</th><th>Type</th><th>Person / Area</th><th>Dept</th><th>Severity</th><th>Status</th><th>Due</th><th></th></tr></thead>
      <tbody>
        ${arr.slice().reverse().map(r=>`<tr>
          <td class="ref">${esc(r.ref)}</td><td>${fmtDate(r.date)}</td><td>${esc(r.type)}</td>
          <td>${esc(r.person)}</td><td>${esc(r.department)}</td>
          <td>${pill(r.severity)}</td><td>${pill(r.status)}</td><td>${duePill(r.dueDate)}</td>
          <td class="flex gap-8">
            <button class="btn btn-sm" onclick="openIncidentEditor('${r.id}')">Edit</button>
            <button class="btn btn-sm" onclick="previewIncidentForm('${r.id}')">Report</button>
            <button class="btn btn-sm btn-danger" onclick="delRec('incidents','${r.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="9">No incidents recorded</td></tr>'}
      </tbody>
    </table></div></div>`;
};
const INC_TYPES = ['Near Miss','First Aid Case','Medical Treatment Case','Lost Time Injury','Dangerous Occurrence','Property Damage','Environmental Incident','Fire','Security Incident','Occupational Disease','Other'];
function openIncidentEditor(id) {
  const r = id ? DB.incidents.find(x=>x.id===id) : {
    id:uid('inc'), ref:genDocNumber(), date:today(), time:'', type:'Near Miss', person:'', area:'', department:'',
    severity:'Medium', description:'', immediateAction:'', rootCause:'', correctiveAction:'',
    responsible:'', dueDate:'', status:'Open', s24Reported:false, coidSubmitted:false, daysLost:0
  };
  openModal('incModal','Incident / Accident Report', `
    <div class="grid g2">
      <div class="field"><label>Date</label><input type="date" id="ic_date" value="${r.date}"></div>
      <div class="field"><label>Time</label><input type="time" id="ic_time" value="${r.time||''}"></div>
      <div class="field"><label class="req">Type</label>
        <select id="ic_type">${INC_TYPES.map(t=>`<option ${t===r.type?'selected':''}>${t}</option>`).join('')}</select>
      </div>
      <div class="field"><label>Severity</label>
        <select id="ic_sev"><option ${r.severity==='Low'?'selected':''}>Low</option><option ${r.severity==='Medium'?'selected':''}>Medium</option><option ${r.severity==='High'?'selected':''}>High</option><option ${r.severity==='Critical'?'selected':''}>Critical</option></select>
      </div>
      <div class="field"><label class="req">Person Involved / Area</label><input type="text" id="ic_person" value="${esc(r.person)}"></div>
      <div class="field"><label>Department</label>
        <select id="ic_dept"><option value="">— Select —</option>${deptOptions(r.department)}</select>
      </div>
      <div class="field"><label>Work Area</label>
        <select id="ic_area"><option value="">— Select —</option>${areaOptions(r.area)}</select>
      </div>
      <div class="field"><label>Calendar Days Lost</label><input type="number" id="ic_dl" value="${r.daysLost||0}" min="0"></div>
      <div class="field"><label>Status</label>
        <select id="ic_status"><option ${r.status==='Open'?'selected':''}>Open</option><option ${r.status==='Under Investigation'?'selected':''}>Under Investigation</option><option ${r.status==='Closed'?'selected':''}>Closed</option></select>
      </div>
      <div class="field"><label>Responsible / Investigator</label><input type="text" id="ic_resp" value="${esc(r.responsible)}"></div>
      <div class="field"><label>Investigation Due Date</label><input type="date" id="ic_due" value="${r.dueDate||''}"></div>
    </div>
    <div class="field"><label>Description</label><textarea id="ic_desc">${esc(r.description)}</textarea></div>
    <div class="field"><label>Immediate Action Taken</label><textarea id="ic_imm">${esc(r.immediateAction)}</textarea></div>
    <div class="field"><label>Root Cause</label><textarea id="ic_rc">${esc(r.rootCause)}</textarea></div>
    <div class="field"><label>Corrective / Preventive Action</label><textarea id="ic_ca">${esc(r.correctiveAction)}</textarea></div>
    <div class="flex gap-12 mt-8">
      <label class="cb-row"><input type="checkbox" id="ic_s24" ${r.s24Reported?'checked':''}><span>OHS Act s24 reported to DoEL</span></label>
      <label class="cb-row"><input type="checkbox" id="ic_coid" ${r.coidSubmitted?'checked':''}><span>COID W.Cl.2 submitted</span></label>
    </div>
  `,`<button class="btn" onclick="closeModal('incModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveIncident('${r.id}')">Save</button>`,'760px');
}
function saveIncident(id) {
  const person = document.getElementById('ic_person').value.trim();
  if (!person) { toast('Person / area required'); return; }
  const data = { id, ref: DB.incidents.find(x=>x.id===id)?.ref||genDocNumber(),
    date:document.getElementById('ic_date').value, time:document.getElementById('ic_time').value,
    type:document.getElementById('ic_type').value, person, area:document.getElementById('ic_area').value,
    department:document.getElementById('ic_dept').value, severity:document.getElementById('ic_sev').value,
    description:document.getElementById('ic_desc').value, immediateAction:document.getElementById('ic_imm').value,
    rootCause:document.getElementById('ic_rc').value, correctiveAction:document.getElementById('ic_ca').value,
    responsible:document.getElementById('ic_resp').value, dueDate:document.getElementById('ic_due').value,
    status:document.getElementById('ic_status').value, daysLost:Number(document.getElementById('ic_dl').value)||0,
    s24Reported:document.getElementById('ic_s24').checked, coidSubmitted:document.getElementById('ic_coid').checked };
  const idx = DB.incidents.findIndex(x=>x.id===id);
  if(idx>=0) DB.incidents[idx]=data; else DB.incidents.push(data);
  saveDB(); closeModal('incModal'); navigate('incidents'); toast('Incident saved');
}
function previewIncidentForm(id) {
  const r = DB.incidents.find(x=>x.id===id);
  previewDoc(`Incident Report — ${r.type}`,
    `<div class="body-text"><strong>Date / Time:</strong> ${fmtDate(r.date)} ${r.time||''}\n<strong>Type:</strong> ${r.type} &nbsp; <strong>Severity:</strong> ${r.severity} &nbsp; <strong>Status:</strong> ${r.status}\n<strong>Person / Area:</strong> ${r.person} — ${r.area||r.department||'—'}\n<strong>Days Lost:</strong> ${r.daysLost||0}\n\n<strong>Description:</strong>\n${r.description||'—'}\n\n<strong>Immediate Action:</strong>\n${r.immediateAction||'—'}\n\n<strong>Root Cause:</strong>\n${r.rootCause||'—'}\n\n<strong>Corrective / Preventive Action:</strong>\n${r.correctiveAction||'—'}\n\n<strong>OHS Act s24 Reported:</strong> ${r.s24Reported?'Yes':'No'} &nbsp; <strong>COID W.Cl.2 Submitted:</strong> ${r.coidSubmitted?'Yes':'Pending'}</div>`,
    {'Ref':r.ref,'Responsible':r.responsible,'Due':fmtDate(r.dueDate)});
}
function previewIncidentRegister() {
  const rows = DB.incidents.map(r=>`<tr><td>${esc(r.ref)}</td><td>${fmtDate(r.date)}</td><td>${esc(r.type)}</td><td>${esc(r.person)}</td><td>${esc(r.department)}</td><td>${esc(r.severity)}</td><td>${esc(r.status)}</td></tr>`).join('');
  previewDoc('Incident Register',`<table><thead><tr><th>Ref</th><th>Date</th><th>Type</th><th>Person</th><th>Dept</th><th>Severity</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`,{'Date':fmtDate(today()),'Total':DB.incidents.length,'LTI':DB.incidents.filter(i=>i.type==='Lost Time Injury').length});
}
function exportIncXLS() {
  exportXLS([['REF','DATE','TYPE','PERSON','AREA','DEPT','SEVERITY','STATUS','DAYS LOST','RESPONSIBLE','DUE','S24','COID'],
    ...DB.incidents.map(r=>[r.ref,r.date,r.type,r.person,r.area,r.department,r.severity,r.status,r.daysLost,r.responsible,r.dueDate,r.s24Reported?'Yes':'No',r.coidSubmitted?'Yes':'No'])],'Incident_Register.xls');
}

/* ================================================================
   INSPECTIONS — user-defined types from Setup
   ================================================================ */
VIEWS.inspections = function(el) {
  const arr = DB.inspections;
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Inspections</h2>
        <div class="desc">Inspection types configured in Setup &bull; ISO 45001 §9.1.2</div>
      </div>
      <div class="actions">
        ${reportBtn('Export Excel','exportInspXLS()')}
        ${reportBtn('Inspection Report','previewInspRegister()')}
        <button class="btn btn-accent" onclick="openInspEditor()">+ New Inspection</button>
      </div>
    </div>
    ${complianceStrip(arr,'dueDate','due')}
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Ref</th><th>Type</th><th>Area</th><th>Inspector</th><th>Due</th><th>Score%</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${arr.slice().reverse().map(r=>`<tr>
          <td class="ref">${esc(r.ref)}</td><td>${esc(r.type)}</td><td>${esc(r.area)}</td>
          <td>${esc(r.inspector)}</td><td>${duePill(r.dueDate)}</td>
          <td class="num">${r.score!=null&&r.score!==''?r.score+'%':'—'}</td>
          <td>${pill(r.status)}</td>
          <td class="flex gap-8">
            <button class="btn btn-sm" onclick="openInspEditor('${r.id}')">Edit</button>
            <button class="btn btn-sm" onclick="previewInspReport('${r.id}')">Report</button>
            <button class="btn btn-sm btn-danger" onclick="delRec('inspections','${r.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="8">No inspections recorded</td></tr>'}
      </tbody>
    </table></div></div>`;
};
function openInspEditor(id) {
  const types = DB.setup.inspectionTypes?.length ? DB.setup.inspectionTypes : ['General Safety Inspection','Fire Equipment','Environmental','Other'];
  const r = id ? DB.inspections.find(x=>x.id===id) : {
    id:uid('ins'), ref:genDocNumber(), type:types[0]||'', area:'', inspector:'', dueDate:'', conductedDate:'', score:'', status:'Pending', findings:'', actions:'', notes:''
  };
  openModal('inspModal','Inspection Record', `
    <div class="grid g2">
      <div class="field"><label class="req">Inspection Type</label>
        <select id="ins_type">${types.map(t=>`<option ${t===r.type?'selected':''}>${t}</option>`).join('')}</select>
      </div>
      <div class="field"><label>Area / System</label>
        <select id="ins_area"><option value="">— Select —</option>${areaOptions(r.area)}<option ${!DB.setup.workAreas?.includes(r.area)&&r.area?'selected':''} value="${esc(r.area)}">${esc(r.area)}</option></select>
      </div>
      <div class="field"><label>Inspector</label><input type="text" id="ins_insp" value="${esc(r.inspector)}"></div>
      <div class="field"><label>Status</label>
        <select id="ins_status"><option ${r.status==='Pending'?'selected':''}>Pending</option><option ${r.status==='In Progress'?'selected':''}>In Progress</option><option ${r.status==='Complete'?'selected':''}>Complete</option><option ${r.status==='Closed'?'selected':''}>Closed</option></select>
      </div>
      <div class="field"><label>Due Date</label><input type="date" id="ins_due" value="${r.dueDate||''}"></div>
      <div class="field"><label>Date Conducted</label><input type="date" id="ins_cond" value="${r.conductedDate||''}"></div>
      <div class="field"><label>Score (%)</label><input type="number" id="ins_score" min="0" max="100" value="${r.score||''}"></div>
    </div>
    <div class="field"><label>Findings / Non-Conformances</label><textarea id="ins_find">${esc(r.findings)}</textarea></div>
    <div class="field"><label>Corrective Actions Required</label><textarea id="ins_act">${esc(r.actions)}</textarea></div>
    <div class="field"><label>Notes</label><textarea id="ins_notes">${esc(r.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('inspModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveInsp('${r.id}')">Save</button>`,'700px');
}
function saveInsp(id) {
  const data = { id, ref: DB.inspections.find(x=>x.id===id)?.ref||genDocNumber(),
    type:document.getElementById('ins_type').value, area:document.getElementById('ins_area').value,
    inspector:document.getElementById('ins_insp').value, status:document.getElementById('ins_status').value,
    dueDate:document.getElementById('ins_due').value, conductedDate:document.getElementById('ins_cond').value,
    score:document.getElementById('ins_score').value, findings:document.getElementById('ins_find').value,
    actions:document.getElementById('ins_act').value, notes:document.getElementById('ins_notes').value };
  const idx = DB.inspections.findIndex(x=>x.id===id);
  if(idx>=0) DB.inspections[idx]=data; else DB.inspections.push(data);
  saveDB(); closeModal('inspModal'); navigate('inspections'); toast('Inspection saved');
}
function previewInspReport(id) {
  const r = DB.inspections.find(x=>x.id===id);
  previewDoc(`${r.type} — Inspection Report`,
    `<div class="body-text"><strong>Area:</strong> ${r.area||'—'} &nbsp; <strong>Inspector:</strong> ${r.inspector||'—'}\n<strong>Date:</strong> ${fmtDate(r.conductedDate||r.dueDate)} &nbsp; <strong>Score:</strong> ${r.score!=null&&r.score!==''?r.score+'%':'Not scored'}\n\n<strong>Findings:</strong>\n${r.findings||'—'}\n\n<strong>Corrective Actions:</strong>\n${r.actions||'—'}\n\n<strong>Notes:</strong>\n${r.notes||'—'}</div>`,
    {'Ref':r.ref,'Status':r.status});
}
function previewInspRegister() {
  const rows = DB.inspections.map(r=>`<tr><td>${esc(r.ref)}</td><td>${esc(r.type)}</td><td>${esc(r.area)}</td><td>${esc(r.inspector)}</td><td>${fmtDate(r.dueDate)}</td><td>${r.score!=null?r.score+'%':'—'}</td><td>${esc(r.status)}</td></tr>`).join('');
  previewDoc('Inspection Register',`<table><thead><tr><th>Ref</th><th>Type</th><th>Area</th><th>Inspector</th><th>Due</th><th>Score</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`,{'Date':fmtDate(today()),'Total':DB.inspections.length});
}
function exportInspXLS() {
  exportXLS([['REF','TYPE','AREA','INSPECTOR','DUE','CONDUCTED','SCORE','STATUS','FINDINGS','ACTIONS'],
    ...DB.inspections.map(r=>[r.ref,r.type,r.area,r.inspector,r.dueDate,r.conductedDate,r.score,r.status,r.findings,r.actions])],'Inspection_Register.xls');
}

/* ================================================================
   PERMITS TO WORK — types from Setup
   ================================================================ */
VIEWS.permits = function(el) {
  const arr = DB.permits;
  const active = arr.filter(p=>p.status==='Active');
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Permit to Work</h2><div class="desc">Permit types configured in Setup &bull; OHS Act s8</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportPermitsXLS()')}
        <button class="btn btn-accent" onclick="openPermitEditor()">+ New Permit</button>
      </div>
    </div>
    ${active.length?`<div class="warn-box">&#9888; ${active.length} ACTIVE PERMIT(S) CURRENTLY OPEN</div>`:''}
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Ref</th><th>Type</th><th>Work Description</th><th>Holder</th><th>Issued</th><th>Expires</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${arr.slice().reverse().map(r=>`<tr>
          <td class="ref">${esc(r.ref)}</td><td>${esc(r.type)}</td>
          <td class="small">${esc((r.workDesc||'').slice(0,55))}</td>
          <td>${esc(r.holder)}</td><td>${fmtDate(r.issuedDate)}</td>
          <td>${duePill(r.expiryDate)}</td>
          <td><span class="ptw-strip ${r.status==='Active'?'ptw-active':r.status==='Draft'?'ptw-draft':'ptw-closed'}">${esc(r.status)}</span></td>
          <td class="flex gap-8">
            <button class="btn btn-sm" onclick="openPermitEditor('${r.id}')">Edit</button>
            <button class="btn btn-sm" onclick="previewPermit('${r.id}')">Print PTW</button>
            ${r.status==='Active'?`<button class="btn btn-sm btn-danger" onclick="closePermitNow('${r.id}')">Close</button>`:''}
            <button class="btn btn-sm btn-danger" onclick="delRec('permits','${r.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="8">No permits issued</td></tr>'}
      </tbody>
    </table></div></div>`;
};
function openPermitEditor(id) {
  const types = DB.setup.permitTypes?.length ? DB.setup.permitTypes : ['Hot Work','Confined Space Entry','Electrical Isolation','Working at Heights','Excavation','Other'];
  const r = id ? DB.permits.find(x=>x.id===id) : {
    id:uid('ptw'), ref:genDocNumber(), type:types[0]||'', workDesc:'', location:'', holder:'', holderComp:'',
    issuedDate:today(), issuedTime:'', expiryDate:'', expiryTime:'',
    precautions:'', ppe:'', firewatch:false, atmosphericTest:false, loto:false,
    status:'Draft', closedBy:'', closedDate:''
  };
  openModal('permitModal','Permit to Work', `
    <div class="grid g2">
      <div class="field"><label class="req">Permit Type</label>
        <select id="ptw_type">${types.map(t=>`<option ${t===r.type?'selected':''}>${t}</option>`).join('')}</select>
      </div>
      <div class="field"><label>Status</label>
        <select id="ptw_status"><option ${r.status==='Draft'?'selected':''}>Draft</option><option ${r.status==='Active'?'selected':''}>Active</option><option ${r.status==='Closed'?'selected':''}>Closed</option><option ${r.status==='Revoked'?'selected':''}>Revoked</option></select>
      </div>
      <div class="field"><label class="req">Permit Holder</label><input type="text" id="ptw_holder" value="${esc(r.holder)}"></div>
      <div class="field"><label>Holder's Company</label><input type="text" id="ptw_hcomp" value="${esc(r.holderComp)}"></div>
      <div class="field"><label>Location / Area</label>
        <select id="ptw_loc"><option value="">— Select —</option>${areaOptions(r.location)}</select>
      </div>
    </div>
    <div class="grid g2">
      <div class="field"><label>Issue Date</label><input type="date" id="ptw_id" value="${r.issuedDate}"></div>
      <div class="field"><label>Issue Time</label><input type="time" id="ptw_it" value="${r.issuedTime}"></div>
      <div class="field"><label>Expiry Date</label><input type="date" id="ptw_ed" value="${r.expiryDate}"></div>
      <div class="field"><label>Expiry Time</label><input type="time" id="ptw_et" value="${r.expiryTime}"></div>
    </div>
    <div class="field"><label class="req">Work Description</label><textarea id="ptw_desc">${esc(r.workDesc)}</textarea></div>
    <div class="field"><label>Precautions / Isolations</label><textarea id="ptw_prec">${esc(r.precautions)}</textarea></div>
    <div class="field"><label>PPE Required</label><input type="text" id="ptw_ppe" value="${esc(r.ppe)}"></div>
    <div class="flex gap-12 mt-8 mb-8">
      <label class="cb-row"><input type="checkbox" id="ptw_fw" ${r.firewatch?'checked':''}><span>Fire watch required</span></label>
      <label class="cb-row"><input type="checkbox" id="ptw_at" ${r.atmosphericTest?'checked':''}><span>Atmospheric test required</span></label>
      <label class="cb-row"><input type="checkbox" id="ptw_lo" ${r.loto?'checked':''}><span>LOTO applied</span></label>
    </div>
    ${r.status==='Closed'||r.status==='Revoked'?`
    <div class="grid g2">
      <div class="field"><label>Closed By</label><input type="text" id="ptw_cb" value="${esc(r.closedBy)}"></div>
      <div class="field"><label>Close Date</label><input type="date" id="ptw_cd" value="${r.closedDate||''}"></div>
    </div>`:'<input type="hidden" id="ptw_cb" value=""><input type="hidden" id="ptw_cd" value="">'}
  `,`<button class="btn" onclick="closeModal('permitModal')">Cancel</button>
     <button class="btn btn-primary" onclick="savePermit('${r.id}')">Save Permit</button>`,'760px');
}
function savePermit(id) {
  const holder = document.getElementById('ptw_holder').value.trim();
  if (!holder) { toast('Permit holder required'); return; }
  const data = { id, ref: DB.permits.find(x=>x.id===id)?.ref||genDocNumber(),
    type:document.getElementById('ptw_type').value, holder, holderComp:document.getElementById('ptw_hcomp').value,
    location:document.getElementById('ptw_loc').value, issuedDate:document.getElementById('ptw_id').value,
    issuedTime:document.getElementById('ptw_it').value, expiryDate:document.getElementById('ptw_ed').value,
    expiryTime:document.getElementById('ptw_et').value, workDesc:document.getElementById('ptw_desc').value,
    precautions:document.getElementById('ptw_prec').value, ppe:document.getElementById('ptw_ppe').value,
    firewatch:document.getElementById('ptw_fw').checked, atmosphericTest:document.getElementById('ptw_at').checked,
    loto:document.getElementById('ptw_lo').checked, status:document.getElementById('ptw_status').value,
    closedBy:document.getElementById('ptw_cb')?.value||'', closedDate:document.getElementById('ptw_cd')?.value||'' };
  const idx = DB.permits.findIndex(x=>x.id===id);
  if(idx>=0) DB.permits[idx]=data; else DB.permits.push(data);
  saveDB(); closeModal('permitModal'); navigate('permits'); toast('Permit saved');
}
function closePermitNow(id) {
  if (!confirm('Close this permit to work?')) return;
  const r = DB.permits.find(x=>x.id===id);
  if (r) { r.status='Closed'; r.closedDate=today(); saveDB(); navigate('permits'); toast('Permit closed'); }
}
function previewPermit(id) {
  const r = DB.permits.find(x=>x.id===id);
  previewDoc(`Permit to Work — ${r.type}`,
    `<div class="body-text"><strong style="font-size:13pt;color:${r.status==='Active'?'#1A7A4A':'#666'}">STATUS: ${r.status.toUpperCase()}</strong>\n\n<strong>Permit Holder:</strong> ${r.holder} ${r.holderComp?'('+r.holderComp+')':''}\n<strong>Location:</strong> ${r.location||'—'}\n<strong>Valid:</strong> ${fmtDate(r.issuedDate)} ${r.issuedTime||''} → ${fmtDate(r.expiryDate)} ${r.expiryTime||''}\n\n<strong>Work Description:</strong>\n${r.workDesc||'—'}\n\n<strong>Precautions / Isolations:</strong>\n${r.precautions||'—'}\n\n<strong>PPE Required:</strong> ${r.ppe||'—'}\n<strong>Fire Watch:</strong> ${r.firewatch?'Yes':'No'} &nbsp; <strong>Atmospheric Test:</strong> ${r.atmosphericTest?'Yes':'No'} &nbsp; <strong>LOTO:</strong> ${r.loto?'Applied':'No'}\n${r.status==='Closed'?`\n<strong>Closed by:</strong> ${r.closedBy} on ${fmtDate(r.closedDate)}`:''}
</div>`,{'Ref':r.ref,'Type':r.type});
}
function exportPermitsXLS() {
  exportXLS([['REF','TYPE','HOLDER','COMPANY','LOCATION','ISSUED','EXPIRES','STATUS'],
    ...DB.permits.map(r=>[r.ref,r.type,r.holder,r.holderComp,r.location,r.issuedDate,r.expiryDate,r.status])],'Permit_to_Work.xls');
}

/* ================================================================
   AUDITS — user chooses content / criteria
   ================================================================ */
VIEWS.audits = function(el) {
  const arr = DB.audits;
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Audits</h2><div class="desc">Internal and external audits — choose your own criteria and content</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportAuditsXLS()')}
        <button class="btn btn-accent" onclick="openAuditEditor()">+ New Audit</button>
      </div>
    </div>
    ${complianceStrip(arr,'dueDate','due')}
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Ref</th><th>Audit Title</th><th>Type</th><th>Auditor</th><th>Due</th><th>Score%</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${arr.slice().reverse().map(r=>`<tr>
          <td class="ref">${esc(r.ref)}</td><td><strong>${esc(r.title)}</strong></td>
          <td>${esc(r.auditType)}</td><td>${esc(r.auditor)}</td>
          <td>${duePill(r.dueDate)}</td>
          <td class="num">${r.score!=null&&r.score!==''?r.score+'%':'—'}</td>
          <td>${pill(r.status)}</td>
          <td class="flex gap-8">
            <button class="btn btn-sm" onclick="openAuditEditor('${r.id}')">Edit</button>
            <button class="btn btn-sm" onclick="previewAuditReport('${r.id}')">Report</button>
            <button class="btn btn-sm btn-danger" onclick="delRec('audits','${r.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="8">No audits recorded</td></tr>'}
      </tbody>
    </table></div></div>`;
};
function openAuditEditor(id) {
  const r = id ? DB.audits.find(x=>x.id===id) : {
    id:uid('aud'), ref:genDocNumber(), title:'', auditType:'Internal', scope:'', auditor:'', auditee:'',
    dueDate:'', conductedDate:'', score:'', status:'Pending',
    criteria:'', findings:'', positives:'', nonConformances:'', opportunities:'', actions:'', notes:''
  };
  openModal('auditModal','Audit Record', `
    <div class="grid g2">
      <div class="field"><label class="req">Audit Title</label><input type="text" id="aud_title" value="${esc(r.title)}" placeholder="e.g. ISO 45001:2018 Clause 6 Internal Audit"></div>
      <div class="field"><label>Audit Type</label>
        <select id="aud_type"><option ${r.auditType==='Internal'?'selected':''}>Internal</option><option ${r.auditType==='External'?'selected':''}>External</option><option ${r.auditType==='NOSA'?'selected':''}>NOSA</option><option ${r.auditType==='Supplier'?'selected':''}>Supplier</option><option ${r.auditType==='Management Review'?'selected':''}>Management Review</option></select>
      </div>
      <div class="field"><label>Auditor / Lead</label><input type="text" id="aud_audr" value="${esc(r.auditor)}"></div>
      <div class="field"><label>Auditee / Department</label>
        <select id="aud_audte"><option value="">— Select —</option>${deptOptions(r.auditee)}</select>
      </div>
      <div class="field"><label>Status</label>
        <select id="aud_status"><option ${r.status==='Pending'?'selected':''}>Pending</option><option ${r.status==='In Progress'?'selected':''}>In Progress</option><option ${r.status==='Complete'?'selected':''}>Complete</option><option ${r.status==='Closed'?'selected':''}>Closed</option></select>
      </div>
      <div class="field"><label>Score (%)</label><input type="number" id="aud_score" min="0" max="100" value="${r.score||''}"></div>
      <div class="field"><label>Due Date</label><input type="date" id="aud_due" value="${r.dueDate||''}"></div>
      <div class="field"><label>Date Conducted</label><input type="date" id="aud_cond" value="${r.conductedDate||''}"></div>
    </div>
    <div class="field"><label>Audit Scope</label><textarea id="aud_scope">${esc(r.scope)}</textarea></div>
    <div class="field"><label>Audit Criteria / Standard Clauses</label>
      <textarea id="aud_crit" placeholder="e.g. ISO 45001:2018 clauses 6.1, 6.2, 7.1 — enter your own criteria">${esc(r.criteria)}</textarea>
    </div>
    <div class="field"><label>Positive Findings</label><textarea id="aud_pos">${esc(r.positives)}</textarea></div>
    <div class="field"><label>Non-Conformances / Findings</label><textarea id="aud_nc">${esc(r.nonConformances)}</textarea></div>
    <div class="field"><label>Opportunities for Improvement</label><textarea id="aud_opp">${esc(r.opportunities)}</textarea></div>
    <div class="field"><label>Corrective Actions Required</label><textarea id="aud_act">${esc(r.actions)}</textarea></div>
    <div class="field"><label>Notes</label><textarea id="aud_notes">${esc(r.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('auditModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveAudit('${r.id}')">Save Audit</button>`,'780px');
}
function saveAudit(id) {
  const title = document.getElementById('aud_title').value.trim();
  if (!title) { toast('Audit title required'); return; }
  const data = { id, ref: DB.audits.find(x=>x.id===id)?.ref||genDocNumber(),
    title, auditType:document.getElementById('aud_type').value,
    auditor:document.getElementById('aud_audr').value, auditee:document.getElementById('aud_audte').value,
    status:document.getElementById('aud_status').value, score:document.getElementById('aud_score').value,
    dueDate:document.getElementById('aud_due').value, conductedDate:document.getElementById('aud_cond').value,
    scope:document.getElementById('aud_scope').value, criteria:document.getElementById('aud_crit').value,
    positives:document.getElementById('aud_pos').value, nonConformances:document.getElementById('aud_nc').value,
    opportunities:document.getElementById('aud_opp').value, actions:document.getElementById('aud_act').value,
    notes:document.getElementById('aud_notes').value };
  const idx = DB.audits.findIndex(x=>x.id===id);
  if(idx>=0) DB.audits[idx]=data; else DB.audits.push(data);
  saveDB(); closeModal('auditModal'); navigate('audits'); toast('Audit saved');
}
function previewAuditReport(id) {
  const r = DB.audits.find(x=>x.id===id);
  previewDoc(`Audit Report — ${r.title}`,
    `<div class="body-text"><strong>Type:</strong> ${r.auditType} &nbsp; <strong>Auditor:</strong> ${r.auditor||'—'} &nbsp; <strong>Date:</strong> ${fmtDate(r.conductedDate||r.dueDate)}\n<strong>Score:</strong> ${r.score!=null&&r.score!==''?r.score+'%':'Not scored'} &nbsp; <strong>Status:</strong> ${r.status}\n\n<strong>Scope:</strong>\n${r.scope||'—'}\n\n<strong>Criteria:</strong>\n${r.criteria||'—'}\n\n<strong>Positive Findings:</strong>\n${r.positives||'—'}\n\n<strong>Non-Conformances:</strong>\n${r.nonConformances||'—'}\n\n<strong>Opportunities for Improvement:</strong>\n${r.opportunities||'—'}\n\n<strong>Corrective Actions:</strong>\n${r.actions||'—'}</div>`,
    {'Ref':r.ref,'Auditee':r.auditee});
}
function exportAuditsXLS() {
  exportXLS([['REF','TITLE','TYPE','AUDITOR','AUDITEE','DUE','CONDUCTED','SCORE','STATUS'],
    ...DB.audits.map(r=>[r.ref,r.title,r.auditType,r.auditor,r.auditee,r.dueDate,r.conductedDate,r.score,r.status])],'Audit_Register.xls');
}

/* ================================================================
   NCRs — user chooses content
   ================================================================ */
VIEWS.ncrs = function(el) {
  const arr = DB.ncrs;
  el.innerHTML = `
    <div class="view-head">
      <div><h2>NCR / Corrective Actions</h2><div class="desc">Non-conformances and corrective action tracking &bull; ISO 45001 §10.2</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportNCRsXLS()')}
        ${reportBtn('NCR Report','previewNCRReport()')}
        <button class="btn btn-accent" onclick="openNCREditor()">+ New NCR</button>
      </div>
    </div>
    ${complianceStrip(arr,'dueDate','due')}
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Ref</th><th>Source</th><th>Description</th><th>Responsible</th><th>Due</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${arr.slice().reverse().map(r=>`<tr>
          <td class="ref">${esc(r.ref)}</td><td>${esc(r.source)}</td>
          <td class="small">${esc((r.description||'').slice(0,70))}</td>
          <td>${esc(r.responsible)}</td><td>${duePill(r.dueDate)}</td>
          <td>${pill(r.status)}</td>
          <td class="flex gap-8">
            <button class="btn btn-sm" onclick="openNCREditor('${r.id}')">Edit</button>
            <button class="btn btn-sm" onclick="previewNCRForm('${r.id}')">Report</button>
            ${r.status!=='Closed'?`<button class="btn btn-sm btn-green" onclick="closeNCR('${r.id}')">Close</button>`:''}
            <button class="btn btn-sm btn-danger" onclick="delRec('ncrs','${r.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="7">No NCRs recorded</td></tr>'}
      </tbody>
    </table></div></div>`;
};
function openNCREditor(id) {
  const sources = ['Internal Audit','External Audit','Inspection','Incident Investigation','Customer Complaint','Management Review','Employee Report','Other'];
  const r = id ? DB.ncrs.find(x=>x.id===id) : {
    id:uid('ncr'), ref:genDocNumber(), source:'Internal Audit', description:'', rootCause:'',
    correctiveAction:'', responsible:'', dueDate:'', status:'Open', effectiveness:'', notes:''
  };
  openModal('ncrModal','NCR / Corrective Action', `
    <div class="grid g2">
      <div class="field"><label>Source</label>
        <select id="ncr_src">${sources.map(s=>`<option ${s===r.source?'selected':''}>${s}</option>`).join('')}</select>
      </div>
      <div class="field"><label>Status</label>
        <select id="ncr_stat"><option ${r.status==='Open'?'selected':''}>Open</option><option ${r.status==='In Progress'?'selected':''}>In Progress</option><option ${r.status==='Closed'?'selected':''}>Closed</option></select>
      </div>
      <div class="field"><label class="req">Responsible Person</label><input type="text" id="ncr_resp" value="${esc(r.responsible)}"></div>
      <div class="field"><label>Due Date</label><input type="date" id="ncr_due" value="${r.dueDate||''}"></div>
    </div>
    <div class="field"><label class="req">Non-Conformance Description</label><textarea id="ncr_desc">${esc(r.description)}</textarea></div>
    <div class="field"><label>Root Cause Analysis</label><textarea id="ncr_rc">${esc(r.rootCause)}</textarea></div>
    <div class="field"><label>Corrective Action Plan</label><textarea id="ncr_ca">${esc(r.correctiveAction)}</textarea></div>
    <div class="field"><label>Effectiveness Verification</label><textarea id="ncr_eff">${esc(r.effectiveness)}</textarea></div>
    <div class="field"><label>Notes</label><textarea id="ncr_notes">${esc(r.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('ncrModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveNCR('${r.id}')">Save</button>`,'700px');
}
function saveNCR(id) {
  const resp = document.getElementById('ncr_resp').value.trim();
  if (!resp) { toast('Responsible person required'); return; }
  const data = { id, ref: DB.ncrs.find(x=>x.id===id)?.ref||genDocNumber(),
    source:document.getElementById('ncr_src').value, status:document.getElementById('ncr_stat').value,
    responsible:resp, dueDate:document.getElementById('ncr_due').value,
    description:document.getElementById('ncr_desc').value, rootCause:document.getElementById('ncr_rc').value,
    correctiveAction:document.getElementById('ncr_ca').value, effectiveness:document.getElementById('ncr_eff').value,
    notes:document.getElementById('ncr_notes').value };
  const idx = DB.ncrs.findIndex(x=>x.id===id);
  if(idx>=0) DB.ncrs[idx]=data; else DB.ncrs.push(data);
  saveDB(); closeModal('ncrModal'); navigate('ncrs'); toast('NCR saved');
}
function closeNCR(id) {
  const r = DB.ncrs.find(x=>x.id===id);
  if (r) { r.status='Closed'; saveDB(); navigate('ncrs'); toast('NCR closed'); }
}
function previewNCRForm(id) {
  const r = DB.ncrs.find(x=>x.id===id);
  previewDoc(`NCR — ${r.ref}`,
    `<div class="body-text"><strong>Source:</strong> ${r.source} &nbsp; <strong>Status:</strong> ${r.status}\n<strong>Responsible:</strong> ${r.responsible} &nbsp; <strong>Due:</strong> ${fmtDate(r.dueDate)}\n\n<strong>Non-Conformance:</strong>\n${r.description||'—'}\n\n<strong>Root Cause:</strong>\n${r.rootCause||'—'}\n\n<strong>Corrective Action:</strong>\n${r.correctiveAction||'—'}\n\n<strong>Effectiveness Verification:</strong>\n${r.effectiveness||'—'}</div>`,
    {'Ref':r.ref});
}
function previewNCRReport() {
  const rows = DB.ncrs.map(r=>`<tr><td>${esc(r.ref)}</td><td>${esc(r.source)}</td><td>${esc(r.description?.slice(0,60))}</td><td>${esc(r.responsible)}</td><td>${fmtDate(r.dueDate)}</td><td>${esc(r.status)}</td></tr>`).join('');
  previewDoc('NCR / Corrective Action Register',`<table><thead><tr><th>Ref</th><th>Source</th><th>Description</th><th>Responsible</th><th>Due</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`,{'Date':fmtDate(today()),'Open':DB.ncrs.filter(n=>n.status!=='Closed').length,'Total':DB.ncrs.length});
}
function exportNCRsXLS() {
  exportXLS([['REF','SOURCE','DESCRIPTION','ROOT CAUSE','CORRECTIVE ACTION','RESPONSIBLE','DUE','STATUS'],
    ...DB.ncrs.map(r=>[r.ref,r.source,r.description,r.rootCause,r.correctiveAction,r.responsible,r.dueDate,r.status])],'NCR_Register.xls');
}
