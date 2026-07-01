/* ================================================================
   HSE MODULES 2
   PPE | Training | Medical | Employees (full profile) | Inductions
   Rewards | Environment | Emergency | SHE Committee | Contractors
   Documents | Uploads | Checklists | Custom Registers
   ================================================================ */

/* ================================================================
   PPE REGISTER
   ================================================================ */
VIEWS.ppe = function(el) {
  el.innerHTML = `
    <div class="view-head">
      <div><h2>PPE Register</h2><div class="desc">PPE stock, issue records &bull; OHS Act s23</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportPPEXLS()')}
        ${reportBtn('PPE Report','previewPPEReport()')}
        <button class="btn btn-accent" onclick="openPPEEditor()">+ Add PPE Item</button>
      </div>
    </div>
    ${complianceStrip(DB.ppeItems,'expiryDate','expiry')}
    <div class="tabs" id="ppe-tabs">
      <div class="tab active" data-ptab="stock">PPE Stock</div>
      <div class="tab" data-ptab="issues">Issue Records</div>
    </div>
    <div id="ppe-pane-stock">
      <div class="card"><div class="tbl-wrap"><table>
        <thead><tr><th>Item</th><th>SANS Standard</th><th class="num">Stock</th><th class="num">Reorder</th><th>Supplier</th><th>Expiry</th><th></th></tr></thead>
        <tbody>
          ${DB.ppeItems.map(r=>`<tr>
            <td><strong>${esc(r.name)}</strong></td>
            <td class="ref">${esc(r.standard)}</td>
            <td class="num ${Number(r.stock)<=Number(r.reorderLevel||0)?'text-red bold':''}">${r.stock}</td>
            <td class="num">${r.reorderLevel||0}</td>
            <td>${esc(r.supplier)}</td>
            <td>${duePill(r.expiryDate)}</td>
            <td class="flex gap-8">
              <button class="btn btn-sm" onclick="openPPEEditor('${r.id}')">Edit</button>
              <button class="btn btn-sm btn-accent" onclick="openPPEIssue('${r.id}')">Issue</button>
              <button class="btn btn-sm btn-danger" onclick="delRec('ppeItems','${r.id}')">Del</button>
            </td>
          </tr>`).join('') || '<tr class="empty-row"><td colspan="7">No PPE items captured</td></tr>'}
        </tbody>
      </table></div></div>
    </div>
    <div id="ppe-pane-issues" style="display:none">
      <div class="card"><div class="tbl-wrap"><table>
        <thead><tr><th>Date</th><th>Employee</th><th>Dept</th><th>PPE Item</th><th class="num">Qty</th><th>Returned</th><th></th></tr></thead>
        <tbody>
          ${DB.ppeIssues.slice().reverse().map(r=>`<tr>
            <td>${fmtDate(r.date)}</td><td>${esc(r.employee)}</td><td>${esc(r.department)}</td>
            <td>${esc(r.item)}</td><td class="num">${r.qty}</td>
            <td>${r.returned?pill('Returned','green'):pill('Not Returned','amber')}</td>
            <td><button class="btn btn-sm btn-danger" onclick="delRec('ppeIssues','${r.id}')">Del</button></td>
          </tr>`).join('') || '<tr class="empty-row"><td colspan="7">No issue records</td></tr>'}
        </tbody>
      </table></div></div>
    </div>`;
  el.querySelectorAll('#ppe-tabs .tab').forEach(tab => {
    tab.onclick = () => {
      el.querySelectorAll('#ppe-tabs .tab').forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('ppe-pane-stock').style.display  = tab.dataset.ptab==='stock'  ? '' : 'none';
      document.getElementById('ppe-pane-issues').style.display = tab.dataset.ptab==='issues' ? '' : 'none';
    };
  });
};
function openPPEEditor(id) {
  const r = id ? DB.ppeItems.find(x=>x.id===id) : {id:uid('ppe'),name:'',standard:'',stock:0,reorderLevel:5,supplier:'',expiryDate:'',notes:''};
  openModal('ppeModal','PPE Item',`
    <div class="grid g2">
      <div class="field"><label class="req">PPE Item Name</label><input type="text" id="ppe_name" value="${esc(r.name)}" placeholder="e.g. Hard Hat"></div>
      <div class="field"><label>SANS / SABS Standard</label><input type="text" id="ppe_std" value="${esc(r.standard)}" placeholder="e.g. SANS 1397"></div>
      <div class="field"><label>Stock Qty</label><input type="number" id="ppe_stk" value="${r.stock}"></div>
      <div class="field"><label>Reorder Level</label><input type="number" id="ppe_reorder" value="${r.reorderLevel||0}"></div>
      <div class="field"><label>Supplier</label><input type="text" id="ppe_sup" value="${esc(r.supplier)}"></div>
      <div class="field"><label>Batch Expiry Date</label><input type="date" id="ppe_exp" value="${r.expiryDate||''}"></div>
    </div>
    <div class="field"><label>Notes</label><textarea id="ppe_notes">${esc(r.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('ppeModal')">Cancel</button>
     <button class="btn btn-primary" onclick="savePPEItem('${r.id}')">Save</button>`);
}
function savePPEItem(id) {
  const name = document.getElementById('ppe_name').value.trim();
  if (!name) { toast('PPE name required'); return; }
  const data = {id,name,standard:document.getElementById('ppe_std').value,
    stock:Number(document.getElementById('ppe_stk').value),
    reorderLevel:Number(document.getElementById('ppe_reorder').value),
    supplier:document.getElementById('ppe_sup').value,
    expiryDate:document.getElementById('ppe_exp').value,
    notes:document.getElementById('ppe_notes').value};
  const idx = DB.ppeItems.findIndex(x=>x.id===id);
  if(idx>=0) DB.ppeItems[idx]=data; else DB.ppeItems.push(data);
  saveDB(); closeModal('ppeModal'); navigate('ppe'); toast('PPE item saved');
}
function openPPEIssue(itemId) {
  const item = DB.ppeItems.find(x=>x.id===itemId);
  openModal('ppeIssueModal',`Issue PPE — ${item.name}`,`
    <div class="grid g2">
      <div class="field"><label class="req">Employee Name</label>
        <input type="text" id="ppei_emp" list="ppei-emp-list">
        <datalist id="ppei-emp-list">${DB.employees.map(e=>`<option value="${esc(e.name)}">`).join('')}</datalist>
      </div>
      <div class="field"><label>Department</label>
        <select id="ppei_dept"><option value="">— Select —</option>${deptOptions('')}</select>
      </div>
      <div class="field"><label>Date</label><input type="date" id="ppei_date" value="${today()}"></div>
      <div class="field"><label>Quantity</label><input type="number" id="ppei_qty" value="1" min="1"></div>
    </div>
  `,`<button class="btn" onclick="closeModal('ppeIssueModal')">Cancel</button>
     <button class="btn btn-primary" onclick="savePPEIssue('${itemId}')">Record Issue</button>`);
}
function savePPEIssue(itemId) {
  const emp = document.getElementById('ppei_emp').value.trim();
  if (!emp) { toast('Employee name required'); return; }
  const item = DB.ppeItems.find(x=>x.id===itemId);
  const qty  = Number(document.getElementById('ppei_qty').value)||1;
  DB.ppeIssues.push({id:uid('ppei'),date:document.getElementById('ppei_date').value,
    employee:emp, department:document.getElementById('ppei_dept').value,
    item:item.name, itemId, qty, returned:false});
  item.stock = Math.max(0, item.stock - qty);
  saveDB(); closeModal('ppeIssueModal'); navigate('ppe'); toast('PPE issue recorded');
}
function exportPPEXLS() {
  exportXLS([['ITEM','STANDARD','STOCK','REORDER LEVEL','SUPPLIER','EXPIRY','NOTES'],
    ...DB.ppeItems.map(r=>[r.name,r.standard,r.stock,r.reorderLevel,r.supplier,r.expiryDate,r.notes])],'PPE_Register.xls');
}
function previewPPEReport() {
  const rows = DB.ppeItems.map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.standard)}</td><td>${r.stock}</td><td>${r.reorderLevel||0}</td><td>${esc(r.supplier)}</td><td>${fmtDate(r.expiryDate)}</td></tr>`).join('');
  previewDoc('PPE Register',`<table><thead><tr><th>Item</th><th>Standard</th><th>Stock</th><th>Reorder</th><th>Supplier</th><th>Expiry</th></tr></thead><tbody>${rows}</tbody></table>`,{'Date':fmtDate(today())});
}

/* ================================================================
   TRAINING & COMPETENCY
   ================================================================ */
VIEWS.training = function(el) {
  const arr = DB.trainingRecords;
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Training &amp; Competency</h2><div class="desc">OHS Act s13 &bull; ISO 45001 §7.2</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportTrainingXLS()')}
        ${reportBtn('Training Matrix','previewTrainingMatrix()')}
        <button class="btn btn-accent" onclick="openTrainingEditor()">+ Add Record</button>
      </div>
    </div>
    ${complianceStrip(arr,'expiryDate','expiry')}
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Employee</th><th>Dept</th><th>Course</th><th>Provider</th><th>Date</th><th>Cert No.</th><th>Expiry</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${arr.slice().reverse().map(r=>`<tr>
          <td><strong>${esc(r.employee)}</strong></td><td>${esc(r.department)}</td>
          <td>${esc(r.course)}</td><td>${esc(r.provider)}</td>
          <td>${fmtDate(r.date)}</td><td class="ref">${esc(r.certNo)}</td>
          <td>${duePill(r.expiryDate)}</td>
          <td>${pill(r.expiryDate&&daysUntil(r.expiryDate)<0?'Expired':'Current')}</td>
          <td class="flex gap-8">
            <button class="btn btn-sm" onclick="openTrainingEditor('${r.id}')">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="delRec('trainingRecords','${r.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="9">No training records</td></tr>'}
      </tbody>
    </table></div></div>`;
};
const TRAINING_COURSES = ['First Aid Level 1','First Aid Level 2','First Aid Level 3','Fire Fighting Basic','Fire Fighting Advanced','Working at Heights','Confined Space Entry','Forklift Operator','SAMTRAC','NEBOSH','SHEQ Induction','OHS Act Awareness','Electrical Safety','Environmental Awareness','HIRA / Risk Assessment','Incident Investigation','ISO 45001 Awareness','ISO 14001 Awareness','Scaffolding Inspector','HCS Awareness','Other'];
function openTrainingEditor(id) {
  const r = id ? DB.trainingRecords.find(x=>x.id===id)
    : {id:uid('tr'),employee:'',department:'',course:'',provider:'',date:today(),certNo:'',expiryDate:'',notes:''};
  openModal('trModal','Training Record',`
    <div class="grid g2">
      <div class="field"><label class="req">Employee Name</label>
        <input type="text" id="tr_emp" value="${esc(r.employee)}" list="tr-emp-list">
        <datalist id="tr-emp-list">${DB.employees.map(e=>`<option value="${esc(e.name)}">`).join('')}</datalist>
      </div>
      <div class="field"><label>Department</label>
        <select id="tr_dept"><option value="">— Select —</option>${deptOptions(r.department)}</select>
      </div>
      <div class="field"><label class="req">Course / Training</label>
        <select id="tr_course"><option value="">— Select or type —</option>${TRAINING_COURSES.map(c=>`<option ${c===r.course?'selected':''}>${c}</option>`).join('')}</select>
      </div>
      <div class="field"><label>Provider</label><input type="text" id="tr_prov" value="${esc(r.provider)}"></div>
      <div class="field"><label>Date Completed</label><input type="date" id="tr_date" value="${r.date}"></div>
      <div class="field"><label>Certificate No.</label><input type="text" id="tr_cert" value="${esc(r.certNo)}"></div>
      <div class="field"><label>Expiry Date</label><input type="date" id="tr_exp" value="${r.expiryDate||''}"></div>
    </div>
    <div class="field"><label>Notes</label><textarea id="tr_notes">${esc(r.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('trModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveTraining('${r.id}')">Save</button>`);
}
function saveTraining(id) {
  const emp = document.getElementById('tr_emp').value.trim();
  const course = document.getElementById('tr_course').value;
  if (!emp||!course) { toast('Employee and course required'); return; }
  const data = {id,employee:emp,department:document.getElementById('tr_dept').value,
    course,provider:document.getElementById('tr_prov').value,
    date:document.getElementById('tr_date').value,certNo:document.getElementById('tr_cert').value,
    expiryDate:document.getElementById('tr_exp').value,notes:document.getElementById('tr_notes').value};
  const idx = DB.trainingRecords.findIndex(x=>x.id===id);
  if(idx>=0) DB.trainingRecords[idx]=data; else DB.trainingRecords.push(data);
  saveDB(); closeModal('trModal'); navigate('training'); toast('Training record saved');
}
function exportTrainingXLS() {
  exportXLS([['EMPLOYEE','DEPT','COURSE','PROVIDER','DATE','CERT NO','EXPIRY','STATUS'],
    ...DB.trainingRecords.map(r=>[r.employee,r.department,r.course,r.provider,r.date,r.certNo,r.expiryDate,r.expiryDate&&daysUntil(r.expiryDate)<0?'Expired':'Current'])],'Training_Register.xls');
}
function previewTrainingMatrix() {
  const emps = [...new Set(DB.trainingRecords.map(r=>r.employee))].sort();
  const courses = [...new Set(DB.trainingRecords.map(r=>r.course))].sort();
  const header = `<tr><th>Employee</th>${courses.map(c=>`<th>${esc(c)}</th>`).join('')}</tr>`;
  const bodyRows = emps.map(emp => {
    const cells = courses.map(course => {
      const rec = DB.trainingRecords.find(r=>r.employee===emp&&r.course===course);
      if (!rec) return `<td style="text-align:center;color:#ccc">—</td>`;
      const expired = rec.expiryDate && daysUntil(rec.expiryDate)<0;
      return `<td style="text-align:center;background:${expired?'#fdecea':'#e8f5ee'};color:${expired?'#B5271E':'#1A7A4A'};font-size:9pt">${expired?'Exp':fmtDate(rec.date)}</td>`;
    });
    return `<tr><td><strong>${esc(emp)}</strong></td>${cells.join('')}</tr>`;
  }).join('');
  previewDoc('Training Competency Matrix',`<table style="font-size:10pt"><thead>${header}</thead><tbody>${bodyRows}</tbody></table>`,{'Date':fmtDate(today()),'Employees':emps.length,'Courses':courses.length});
}

/* ================================================================
   MEDICAL SURVEILLANCE
   ================================================================ */
VIEWS.medical = function(el) {
  const arr = DB.medicalRecords;
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Medical Surveillance</h2><div class="desc">OHS Act &bull; HCS Reg 16 &bull; GMR &bull; ISO 45001 §8.1</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportMedXLS()')}
        ${reportBtn('Medical Report','previewMedReport()')}
        <button class="btn btn-accent" onclick="openMedEditor()">+ Add Record</button>
      </div>
    </div>
    ${complianceStrip(arr,'nextDue','next due')}
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Employee</th><th>Dept</th><th>Exam Type</th><th>Date</th><th>Outcome</th><th>Physician</th><th>Next Due</th><th></th></tr></thead>
      <tbody>
        ${arr.slice().reverse().map(r=>`<tr>
          <td><strong>${esc(r.employee)}</strong></td><td>${esc(r.department)}</td>
          <td>${esc(r.examType)}</td><td>${fmtDate(r.date)}</td>
          <td>${pill(r.outcome)}</td><td>${esc(r.physician)}</td>
          <td>${duePill(r.nextDue)}</td>
          <td class="flex gap-8">
            <button class="btn btn-sm" onclick="openMedEditor('${r.id}')">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="delRec('medicalRecords','${r.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="8">No medical records</td></tr>'}
      </tbody>
    </table></div></div>`;
};
const MED_TYPES = ['Entry Medical','Periodic Medical (Annual)','Exit Medical','Audiometric Testing','Lung Function (Spirometry)','Vision Screening','Biological Monitoring','Noise Induced Hearing Loss','HCS Surveillance','Other'];
function openMedEditor(id) {
  const r = id ? DB.medicalRecords.find(x=>x.id===id)
    : {id:uid('med'),employee:'',department:'',examType:'Entry Medical',date:today(),outcome:'Pass',nextDue:'',physician:'',restrictions:'',notes:''};
  openModal('medModal','Medical Surveillance Record',`
    <div class="grid g2">
      <div class="field"><label class="req">Employee Name</label>
        <input type="text" id="med_emp" value="${esc(r.employee)}" list="med-emp-list">
        <datalist id="med-emp-list">${DB.employees.map(e=>`<option value="${esc(e.name)}">`).join('')}</datalist>
      </div>
      <div class="field"><label>Department</label>
        <select id="med_dept"><option value="">— Select —</option>${deptOptions(r.department)}</select>
      </div>
      <div class="field"><label class="req">Examination Type</label>
        <select id="med_type">${MED_TYPES.map(t=>`<option ${t===r.examType?'selected':''}>${t}</option>`).join('')}</select>
      </div>
      <div class="field"><label>Outcome</label>
        <select id="med_out"><option ${r.outcome==='Pass'?'selected':''}>Pass</option><option ${r.outcome==='Fail'?'selected':''}>Fail</option><option ${r.outcome==='Conditional'?'selected':''}>Conditional</option><option ${r.outcome==='Pending'?'selected':''}>Pending</option></select>
      </div>
      <div class="field"><label>Date of Examination</label><input type="date" id="med_date" value="${r.date}"></div>
      <div class="field"><label>Next Due Date</label><input type="date" id="med_next" value="${r.nextDue||''}"></div>
      <div class="field"><label>Occupational Health Physician</label><input type="text" id="med_phys" value="${esc(r.physician)}"></div>
    </div>
    <div class="field"><label>Work Restrictions / Conditions</label><textarea id="med_rest">${esc(r.restrictions)}</textarea></div>
    <div class="field"><label>Notes</label><textarea id="med_notes">${esc(r.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('medModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveMed('${r.id}')">Save</button>`,'680px');
}
function saveMed(id) {
  const emp = document.getElementById('med_emp').value.trim();
  if (!emp) { toast('Employee name required'); return; }
  const data = {id,employee:emp,department:document.getElementById('med_dept').value,
    examType:document.getElementById('med_type').value,date:document.getElementById('med_date').value,
    outcome:document.getElementById('med_out').value,nextDue:document.getElementById('med_next').value,
    physician:document.getElementById('med_phys').value,restrictions:document.getElementById('med_rest').value,
    notes:document.getElementById('med_notes').value};
  const idx = DB.medicalRecords.findIndex(x=>x.id===id);
  if(idx>=0) DB.medicalRecords[idx]=data; else DB.medicalRecords.push(data);
  saveDB(); closeModal('medModal'); navigate('medical'); toast('Medical record saved');
}
function exportMedXLS() {
  exportXLS([['EMPLOYEE','DEPT','EXAM TYPE','DATE','OUTCOME','NEXT DUE','PHYSICIAN','RESTRICTIONS'],
    ...DB.medicalRecords.map(r=>[r.employee,r.department,r.examType,r.date,r.outcome,r.nextDue,r.physician,r.restrictions])],'Medical_Surveillance.xls');
}
function previewMedReport() {
  const rows = DB.medicalRecords.map(r=>`<tr><td>${esc(r.employee)}</td><td>${esc(r.department)}</td><td>${esc(r.examType)}</td><td>${fmtDate(r.date)}</td><td>${esc(r.outcome)}</td><td>${fmtDate(r.nextDue)}</td></tr>`).join('');
  previewDoc('Medical Surveillance Register',`<table><thead><tr><th>Employee</th><th>Dept</th><th>Exam Type</th><th>Date</th><th>Outcome</th><th>Next Due</th></tr></thead><tbody>${rows}</tbody></table>`,{'Date':fmtDate(today()),'Total':DB.medicalRecords.length});
}

/* ================================================================
   EMPLOYEES — Full profile with linked records
   ================================================================ */
VIEWS.employees = function(el) {
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Personnel Register</h2><div class="desc">Full employee profiles with linked training, medical, PPE and induction records</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportEmpXLS()')}
        <button class="btn btn-accent" onclick="openEmpEditor()">+ Add Employee</button>
      </div>
    </div>
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Name</th><th>ID No.</th><th>Dept</th><th>Job Title</th><th>Status</th><th>Medical</th><th>Training</th><th>Induction</th><th></th></tr></thead>
      <tbody>
        ${DB.employees.map(r=>{
          const medNext = [...DB.medicalRecords].filter(m=>m.employee===r.name).sort((a,b)=>new Date(b.date)-new Date(a.date))[0];
          const trCount = DB.trainingRecords.filter(t=>t.employee===r.name).length;
          const induced = DB.inductions.some(i=>i.personName===r.name);
          return `<tr>
            <td><strong>${esc(r.name)}</strong></td>
            <td class="ref">${esc(r.idNo)}</td>
            <td>${esc(r.department)}</td>
            <td>${esc(r.jobTitle)}</td>
            <td>${pill(r.status||'Active')}</td>
            <td>${medNext?duePill(medNext.nextDue):'<span class="pill pill-grey">None</span>'}</td>
            <td class="num">${trCount} record(s)</td>
            <td>${induced?pill('Inducted','green'):pill('Not Inducted','red')}</td>
            <td class="flex gap-8">
              <button class="btn btn-sm" onclick="openEmpEditor('${r.id}')">Edit</button>
              <button class="btn btn-sm btn-accent" onclick="openEmpProfile('${r.id}')">Profile</button>
              <button class="btn btn-sm btn-danger" onclick="delRec('employees','${r.id}')">Del</button>
            </td>
          </tr>`;
        }).join('') || '<tr class="empty-row"><td colspan="9">No employees captured</td></tr>'}
      </tbody>
    </table></div></div>`;
};
function openEmpEditor(id) {
  const r = id ? DB.employees.find(x=>x.id===id)
    : {id:uid('emp'),name:'',idNo:'',department:'',jobTitle:'',startDate:today(),status:'Active',
       phone:'',email:'',address:'',nextOfKinName:'',nextOfKinRel:'',nextOfKinPhone:'',
       bloodGroup:'',medicalAid:'',notes:'',photo:''};
  openModal('empModal',id?'Edit Employee':'New Employee',`
    <div class="tabs" id="emp-tabs">
      <div class="tab active" data-etab="basic">Basic Info</div>
      <div class="tab" data-etab="contact">Contact &amp; NOK</div>
      <div class="tab" data-etab="health">Health Info</div>
    </div>
    <div id="emp-pane-basic">
      <div class="grid g2">
        <div class="field"><label class="req">Full Name</label><input type="text" id="emp_name" value="${esc(r.name)}"></div>
        <div class="field"><label>SA ID No. / Passport</label><input type="text" id="emp_id" value="${esc(r.idNo)}"></div>
        <div class="field"><label>Department</label>
          <select id="emp_dept"><option value="">— Select —</option>${deptOptions(r.department)}</select>
        </div>
        <div class="field"><label>Job Title</label><input type="text" id="emp_title" value="${esc(r.jobTitle)}"></div>
        <div class="field"><label>Start Date</label><input type="date" id="emp_start" value="${r.startDate}"></div>
        <div class="field"><label>Status</label>
          <select id="emp_status"><option ${r.status==='Active'?'selected':''}>Active</option><option ${r.status==='On Leave'?'selected':''}>On Leave</option><option ${r.status==='Suspended'?'selected':''}>Suspended</option><option ${r.status==='Terminated'?'selected':''}>Terminated</option></select>
        </div>
      </div>
    </div>
    <div id="emp-pane-contact" style="display:none">
      <div class="grid g2">
        <div class="field"><label>Phone</label><input type="tel" id="emp_phone" value="${esc(r.phone||'')}"></div>
        <div class="field"><label>Email</label><input type="email" id="emp_email" value="${esc(r.email||'')}"></div>
        <div class="field"><label>Home Address</label><input type="text" id="emp_addr" value="${esc(r.address||'')}"></div>
      </div>
      <div class="section-head mt-12">Next of Kin / Emergency Contact</div>
      <div class="grid g2">
        <div class="field"><label>NOK Full Name</label><input type="text" id="emp_nok" value="${esc(r.nextOfKinName||'')}"></div>
        <div class="field"><label>Relationship</label><input type="text" id="emp_nokrel" value="${esc(r.nextOfKinRel||'')}"></div>
        <div class="field"><label>NOK Phone</label><input type="tel" id="emp_nokph" value="${esc(r.nextOfKinPhone||'')}"></div>
      </div>
    </div>
    <div id="emp-pane-health" style="display:none">
      <div class="grid g2">
        <div class="field"><label>Blood Group</label>
          <select id="emp_blood"><option value="">—</option>${['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b=>`<option ${b===r.bloodGroup?'selected':''}>${b}</option>`).join('')}</select>
        </div>
        <div class="field"><label>Medical Aid / Number</label><input type="text" id="emp_medaid" value="${esc(r.medicalAid||'')}"></div>
      </div>
      <div class="field"><label>Photo</label>
        <input type="file" id="emp_photo" accept="image/*">
        ${r.photo?`<img src="${r.photo}" style="max-height:80px;margin-top:6px;border-radius:50%;border:2px solid var(--line)">`:''}
      </div>
      <div class="field"><label>Notes</label><textarea id="emp_notes">${esc(r.notes)}</textarea></div>
    </div>
  `,`<button class="btn" onclick="closeModal('empModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveEmp('${r.id}')">Save Employee</button>`,'700px');

  // Tab switching inside modal
  setTimeout(()=>{
    document.querySelectorAll('#emp-tabs .tab').forEach(tab=>{
      tab.onclick=()=>{
        document.querySelectorAll('#emp-tabs .tab').forEach(t=>t.classList.remove('active'));
        tab.classList.add('active');
        ['basic','contact','health'].forEach(p=>{
          const el = document.getElementById('emp-pane-'+p);
          if(el) el.style.display = p===tab.dataset.etab?'':'none';
        });
      };
    });
    const photoInput = document.getElementById('emp_photo');
    if(photoInput) photoInput.onchange = e=>{
      const f=e.target.files[0]; if(!f) return;
      const reader=new FileReader();
      reader.onload=ev=>{ window._empPhotoData=ev.target.result; };
      reader.readAsDataURL(f);
    };
  },50);
}
function saveEmp(id) {
  const name = document.getElementById('emp_name')?.value?.trim();
  if (!name) { toast('Employee name required'); return; }
  const existing = DB.employees.find(x=>x.id===id);
  const data = {id,name,
    idNo:document.getElementById('emp_id')?.value||'',
    department:document.getElementById('emp_dept')?.value||'',
    jobTitle:document.getElementById('emp_title')?.value||'',
    startDate:document.getElementById('emp_start')?.value||'',
    status:document.getElementById('emp_status')?.value||'Active',
    phone:document.getElementById('emp_phone')?.value||'',
    email:document.getElementById('emp_email')?.value||'',
    address:document.getElementById('emp_addr')?.value||'',
    nextOfKinName:document.getElementById('emp_nok')?.value||'',
    nextOfKinRel:document.getElementById('emp_nokrel')?.value||'',
    nextOfKinPhone:document.getElementById('emp_nokph')?.value||'',
    bloodGroup:document.getElementById('emp_blood')?.value||'',
    medicalAid:document.getElementById('emp_medaid')?.value||'',
    notes:document.getElementById('emp_notes')?.value||'',
    photo: window._empPhotoData || existing?.photo || ''
  };
  window._empPhotoData = null;
  const idx = DB.employees.findIndex(x=>x.id===id);
  if(idx>=0) DB.employees[idx]=data; else DB.employees.push(data);
  saveDB(); closeModal('empModal'); navigate('employees'); toast('Employee saved');
}
function openEmpProfile(id) {
  const r = DB.employees.find(x=>x.id===id);
  if (!r) return;
  const training = DB.trainingRecords.filter(t=>t.employee===r.name);
  const medical  = DB.medicalRecords.filter(m=>m.employee===r.name);
  const ppeIss   = DB.ppeIssues.filter(p=>p.employee===r.name);
  const induct   = DB.inductions.filter(i=>i.personName===r.name);
  const incidents= DB.incidents.filter(i=>i.person===r.name||i.person?.includes(r.name));
  const rewards  = DB.rewards.filter(rw=>rw.recipient===r.name);

  openModal('empProfileModal',`Employee Profile — ${r.name}`,`
    <div class="emp-profile">
      <div>
        <div class="emp-avatar">${r.photo?`<img src="${r.photo}" alt="${esc(r.name)}">`:'👤'}</div>
        <div class="mt-8 small text-muted">${esc(r.status||'Active')}</div>
      </div>
      <div>
        <div style="font-size:18px;font-weight:700;color:var(--navy)">${esc(r.name)}</div>
        <div class="text-muted">${esc(r.jobTitle)} — ${esc(r.department)}</div>
        <div class="grid g2 mt-8" style="font-size:12px">
          <div><span class="text-muted">ID No: </span>${esc(r.idNo||'—')}</div>
          <div><span class="text-muted">Start Date: </span>${fmtDate(r.startDate)}</div>
          <div><span class="text-muted">Phone: </span>${esc(r.phone||'—')}</div>
          <div><span class="text-muted">Email: </span>${esc(r.email||'—')}</div>
          <div><span class="text-muted">Blood Group: </span>${esc(r.bloodGroup||'—')}</div>
          <div><span class="text-muted">Medical Aid: </span>${esc(r.medicalAid||'—')}</div>
          <div><span class="text-muted">NOK: </span>${esc(r.nextOfKinName||'—')} (${esc(r.nextOfKinRel||'—')})</div>
          <div><span class="text-muted">NOK Phone: </span>${esc(r.nextOfKinPhone||'—')}</div>
        </div>
      </div>
    </div>
    <div class="divider"></div>
    <div class="tabs" id="prof-tabs">
      <div class="tab active" data-ptab="tr">Training (${training.length})</div>
      <div class="tab" data-ptab="med">Medical (${medical.length})</div>
      <div class="tab" data-ptab="ppe">PPE Issues (${ppeIss.length})</div>
      <div class="tab" data-ptab="ind">Inductions (${induct.length})</div>
      <div class="tab" data-ptab="inc">Incidents (${incidents.length})</div>
      <div class="tab" data-ptab="rew">Rewards (${rewards.length})</div>
    </div>
    <div id="prof-pane-tr">
      <table><thead><tr><th>Course</th><th>Date</th><th>Expiry</th><th>Status</th></tr></thead><tbody>
        ${training.map(t=>`<tr><td>${esc(t.course)}</td><td>${fmtDate(t.date)}</td><td>${fmtDate(t.expiryDate)}</td><td>${pill(t.expiryDate&&daysUntil(t.expiryDate)<0?'Expired':'Current')}</td></tr>`).join('') || '<tr class="empty-row"><td colspan="4">No training records</td></tr>'}
      </tbody></table>
    </div>
    <div id="prof-pane-med" style="display:none">
      <table><thead><tr><th>Exam Type</th><th>Date</th><th>Outcome</th><th>Next Due</th></tr></thead><tbody>
        ${medical.map(m=>`<tr><td>${esc(m.examType)}</td><td>${fmtDate(m.date)}</td><td>${pill(m.outcome)}</td><td>${duePill(m.nextDue)}</td></tr>`).join('') || '<tr class="empty-row"><td colspan="4">No medical records</td></tr>'}
      </tbody></table>
    </div>
    <div id="prof-pane-ppe" style="display:none">
      <table><thead><tr><th>Date</th><th>Item</th><th>Qty</th><th>Returned</th></tr></thead><tbody>
        ${ppeIss.map(p=>`<tr><td>${fmtDate(p.date)}</td><td>${esc(p.item)}</td><td>${p.qty}</td><td>${p.returned?'Yes':'—'}</td></tr>`).join('') || '<tr class="empty-row"><td colspan="4">No PPE issues</td></tr>'}
      </tbody></table>
    </div>
    <div id="prof-pane-ind" style="display:none">
      <table><thead><tr><th>Date</th><th>Type</th><th>Inducted By</th><th>Sections</th></tr></thead><tbody>
        ${induct.map(i=>`<tr><td>${fmtDate(i.date)}</td><td>${esc(i.personType)}</td><td>${esc(i.inductedBy)}</td><td class="small">${esc((i.sectionsCompleted||[]).join(', '))}</td></tr>`).join('') || '<tr class="empty-row"><td colspan="4">No induction records</td></tr>'}
      </tbody></table>
    </div>
    <div id="prof-pane-inc" style="display:none">
      <table><thead><tr><th>Date</th><th>Type</th><th>Severity</th><th>Status</th></tr></thead><tbody>
        ${incidents.map(i=>`<tr><td>${fmtDate(i.date)}</td><td>${esc(i.type)}</td><td>${pill(i.severity)}</td><td>${pill(i.status)}</td></tr>`).join('') || '<tr class="empty-row"><td colspan="4">No incidents</td></tr>'}
      </tbody></table>
    </div>
    <div id="prof-pane-rew" style="display:none">
      <table><thead><tr><th>Date</th><th>Award</th><th>Reason</th></tr></thead><tbody>
        ${rewards.map(rw=>`<tr><td>${fmtDate(rw.date)}</td><td class="reward-badge">⭐ ${esc(rw.type)}</td><td>${esc(rw.reason)}</td></tr>`).join('') || '<tr class="empty-row"><td colspan="3">No rewards yet</td></tr>'}
      </tbody></table>
    </div>
  `,`<button class="btn" onclick="closeModal('empProfileModal')">Close</button>
     <button class="btn btn-accent" onclick="previewEmpProfile('${r.id}')">Print Profile</button>`,'820px');

  setTimeout(()=>{
    document.querySelectorAll('#prof-tabs .tab').forEach(tab=>{
      tab.onclick=()=>{
        document.querySelectorAll('#prof-tabs .tab').forEach(t=>t.classList.remove('active'));
        tab.classList.add('active');
        ['tr','med','ppe','ind','inc','rew'].forEach(p=>{
          const el=document.getElementById('prof-pane-'+p);
          if(el) el.style.display = p===tab.dataset.ptab?'':'none';
        });
      };
    });
  },50);
}
function previewEmpProfile(id) {
  const r = DB.employees.find(x=>x.id===id);
  const training = DB.trainingRecords.filter(t=>t.employee===r.name);
  const medical  = DB.medicalRecords.filter(m=>m.employee===r.name);
  previewDoc(`Employee Profile — ${r.name}`,
    `<div class="body-text"><strong>Job Title:</strong> ${r.jobTitle||'—'} &nbsp; <strong>Department:</strong> ${r.department||'—'}\n<strong>ID No:</strong> ${r.idNo||'—'} &nbsp; <strong>Start Date:</strong> ${fmtDate(r.startDate)}\n<strong>Phone:</strong> ${r.phone||'—'} &nbsp; <strong>Email:</strong> ${r.email||'—'}\n<strong>Blood Group:</strong> ${r.bloodGroup||'—'} &nbsp; <strong>Medical Aid:</strong> ${r.medicalAid||'—'}\n<strong>Next of Kin:</strong> ${r.nextOfKinName||'—'} (${r.nextOfKinRel||'—'}) — ${r.nextOfKinPhone||'—'}</div>
    <table><thead><tr><th>Training Course</th><th>Date</th><th>Expiry</th><th>Status</th></tr></thead><tbody>
      ${training.map(t=>`<tr><td>${esc(t.course)}</td><td>${fmtDate(t.date)}</td><td>${fmtDate(t.expiryDate)}</td><td>${t.expiryDate&&daysUntil(t.expiryDate)<0?'EXPIRED':'Current'}</td></tr>`).join('') || '<tr><td colspan="4">No training records</td></tr>'}
    </tbody></table>
    <table style="margin-top:10px"><thead><tr><th>Medical Exam</th><th>Date</th><th>Outcome</th><th>Next Due</th></tr></thead><tbody>
      ${medical.map(m=>`<tr><td>${esc(m.examType)}</td><td>${fmtDate(m.date)}</td><td>${esc(m.outcome)}</td><td>${fmtDate(m.nextDue)}</td></tr>`).join('') || '<tr><td colspan="4">No medical records</td></tr>'}
    </tbody></table>`,
    {'Name':r.name,'Status':r.status||'Active'});
}
function exportEmpXLS() {
  exportXLS([['NAME','ID NO','DEPARTMENT','JOB TITLE','START DATE','STATUS','PHONE','EMAIL','BLOOD GROUP','NOK NAME','NOK PHONE'],
    ...DB.employees.map(r=>[r.name,r.idNo,r.department,r.jobTitle,r.startDate,r.status||'Active',r.phone,r.email,r.bloodGroup,r.nextOfKinName,r.nextOfKinPhone])],'Personnel_Register.xls');
}

/* ================================================================
   INDUCTIONS
   ================================================================ */
VIEWS.inductions = function(el) {
  const arr = DB.inductions;
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Inductions</h2><div class="desc">Employee, visitor and contractor induction records</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportInductXLS()')}
        ${reportBtn('Induction Report','previewInductReport()')}
        <button class="btn btn-accent" onclick="openInductionEditor()">+ Record Induction</button>
      </div>
    </div>
    <div class="stats-row">
      <div class="stat-card"><div class="s-label">Total Inductions</div><div class="s-value">${arr.length}</div></div>
      <div class="stat-card"><div class="s-label">Employees</div><div class="s-value">${arr.filter(i=>i.personType==='Employee').length}</div></div>
      <div class="stat-card"><div class="s-label">Contractors</div><div class="s-value">${arr.filter(i=>i.personType==='Contractor').length}</div></div>
      <div class="stat-card"><div class="s-label">Visitors</div><div class="s-value">${arr.filter(i=>i.personType==='Visitor').length}</div></div>
    </div>
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Date</th><th>Person</th><th>Type</th><th>Company</th><th>Inducted By</th><th>Sections</th><th>Signed</th><th></th></tr></thead>
      <tbody>
        ${arr.slice().reverse().map(r=>`<tr>
          <td>${fmtDate(r.date)}</td><td><strong>${esc(r.personName)}</strong></td>
          <td>${pill(r.personType,r.personType==='Employee'?'green':r.personType==='Contractor'?'amber':'blue')}</td>
          <td>${esc(r.company||'—')}</td><td>${esc(r.inductedBy)}</td>
          <td class="small">${(r.sectionsCompleted||[]).length} / ${DB.setup.inductionSections?.length||'?'} sections</td>
          <td>${r.signed?pill('Signed','green'):pill('Pending','amber')}</td>
          <td class="flex gap-8">
            <button class="btn btn-sm" onclick="openInductionEditor('${r.id}')">Edit</button>
            <button class="btn btn-sm" onclick="previewInduction('${r.id}')">Certificate</button>
            <button class="btn btn-sm btn-danger" onclick="delRec('inductions','${r.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="8">No inductions recorded</td></tr>'}
      </tbody>
    </table></div></div>`;
};
function openInductionEditor(id) {
  const sections = DB.setup.inductionSections || [];
  const r = id ? DB.inductions.find(x=>x.id===id)
    : {id:uid('ind'),date:today(),personName:'',personType:'Employee',company:'',idNo:'',inductedBy:'',sectionsCompleted:[],notes:'',signed:false};
  if (!sections.length) {
    toast('Add induction sections in Setup → Induction Setup first');
  }
  openModal('inductModal','Induction Record',`
    <div class="grid g2">
      <div class="field"><label class="req">Person Name</label>
        <input type="text" id="ind_name" value="${esc(r.personName)}" list="ind-emp-list">
        <datalist id="ind-emp-list">${DB.employees.map(e=>`<option value="${esc(e.name)}">`).join('')}</datalist>
      </div>
      <div class="field"><label>Person Type</label>
        <select id="ind_type"><option ${r.personType==='Employee'?'selected':''}>Employee</option><option ${r.personType==='Contractor'?'selected':''}>Contractor</option><option ${r.personType==='Visitor'?'selected':''}>Visitor</option></select>
      </div>
      <div class="field"><label>Company / Organisation</label><input type="text" id="ind_comp" value="${esc(r.company||'')}"></div>
      <div class="field"><label>ID No. / Passport</label><input type="text" id="ind_idno" value="${esc(r.idNo||'')}"></div>
      <div class="field"><label>Date</label><input type="date" id="ind_date" value="${r.date}"></div>
      <div class="field"><label>Inducted By</label><input type="text" id="ind_by" value="${esc(r.inductedBy)}"></div>
    </div>
    <div class="section-head mt-8">Sections Completed</div>
    ${sections.length ? `
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
      ${sections.map(s=>`
        <label class="cb-row" style="flex-basis:calc(50% - 4px)">
          <input type="checkbox" class="ind-section" value="${esc(s)}" ${(r.sectionsCompleted||[]).includes(s)?'checked':''}>
          <span>${esc(s)}</span>
        </label>`).join('')}
    </div>` : '<div class="warn-box">No induction sections defined. Add them in Setup → Induction Setup.</div>'}
    <label class="cb-row"><input type="checkbox" id="ind_signed" ${r.signed?'checked':''}><span>Inductee has signed the induction register</span></label>
    <div class="field mt-8"><label>Notes</label><textarea id="ind_notes">${esc(r.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('inductModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveInduction('${r.id}')">Save Induction</button>`,'700px');
}
function saveInduction(id) {
  const personName = document.getElementById('ind_name').value.trim();
  if (!personName) { toast('Person name required'); return; }
  const sectionsCompleted = [...document.querySelectorAll('.ind-section:checked')].map(cb=>cb.value);
  const data = {id,date:document.getElementById('ind_date').value,personName,
    personType:document.getElementById('ind_type').value,
    company:document.getElementById('ind_comp').value,
    idNo:document.getElementById('ind_idno').value,
    inductedBy:document.getElementById('ind_by').value,
    sectionsCompleted,signed:document.getElementById('ind_signed').checked,
    notes:document.getElementById('ind_notes').value};
  const idx = DB.inductions.findIndex(x=>x.id===id);
  if(idx>=0) DB.inductions[idx]=data; else DB.inductions.push(data);
  saveDB(); closeModal('inductModal'); navigate('inductions'); toast('Induction saved');
}
function previewInduction(id) {
  const r = DB.inductions.find(x=>x.id===id);
  previewDoc(`Induction Certificate — ${r.personName}`,
    `<div class="body-text"><strong>This is to certify that ${esc(r.personName)} from ${esc(r.company||DB.setup.company||'—')} received HSE induction training on ${fmtDate(r.date)}.</strong>\n\n<strong>Type:</strong> ${r.personType} &nbsp; <strong>ID No:</strong> ${r.idNo||'—'}\n\n<strong>Sections Covered:</strong>\n${(r.sectionsCompleted||[]).map((s,i)=>`${i+1}. ${s}`).join('\n') || '—'}\n\n<strong>Inducted by:</strong> ${r.inductedBy||'—'}\n<strong>Inductee Signature:</strong> ${r.signed?'Signed':'Pending'}\n\n${r.notes?'Notes: '+r.notes:''}</div>`,
    {'Date':fmtDate(r.date),'Type':r.personType});
}
function exportInductXLS() {
  exportXLS([['DATE','PERSON','TYPE','COMPANY','ID NO','INDUCTED BY','SECTIONS','SIGNED'],
    ...DB.inductions.map(r=>[r.date,r.personName,r.personType,r.company,r.idNo,r.inductedBy,(r.sectionsCompleted||[]).join('; '),r.signed?'Yes':'No'])],'Induction_Register.xls');
}
function previewInductReport() {
  const rows = DB.inductions.map(r=>`<tr><td>${fmtDate(r.date)}</td><td>${esc(r.personName)}</td><td>${esc(r.personType)}</td><td>${esc(r.company)}</td><td>${esc(r.inductedBy)}</td><td>${r.signed?'Yes':'No'}</td></tr>`).join('');
  previewDoc('Induction Register',`<table><thead><tr><th>Date</th><th>Person</th><th>Type</th><th>Company</th><th>Inducted By</th><th>Signed</th></tr></thead><tbody>${rows}</tbody></table>`,{'Date':fmtDate(today()),'Total':DB.inductions.length});
}

/* ================================================================
   HSE REWARDS
   ================================================================ */
VIEWS.rewards = function(el) {
  const arr = DB.rewards;
  const types = DB.setup.rewardTypes || [];
  el.innerHTML = `
    <div class="view-head">
      <div><h2>HSE Rewards &amp; Recognition</h2><div class="desc">Recognise and reward HSE-positive behaviour &mdash; types configured in Setup</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportRewardsXLS()')}
        <button class="btn btn-accent" onclick="openRewardEditor()">+ Issue Award</button>
      </div>
    </div>
    ${!types.length?'<div class="warn-box">Add reward types in <a onclick="navigate(\'setup\')" style="cursor:pointer">Setup → Reward Types</a> first.</div>':''}
    <div class="stats-row">
      <div class="stat-card"><div class="s-label">Total Awards Issued</div><div class="s-value">${arr.length}</div></div>
      <div class="stat-card"><div class="s-label">This Year</div><div class="s-value">${arr.filter(r=>r.date&&r.date.startsWith(new Date().getFullYear()+'')).length}</div></div>
      <div class="stat-card"><div class="s-label">Unique Recipients</div><div class="s-value">${new Set(arr.map(r=>r.recipient)).size}</div></div>
      <div class="stat-card"><div class="s-label">Award Types</div><div class="s-value">${types.length}</div></div>
    </div>
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Date</th><th>Award Type</th><th>Recipient</th><th>Department</th><th>Reason</th><th></th></tr></thead>
      <tbody>
        ${arr.slice().reverse().map(r=>`<tr>
          <td>${fmtDate(r.date)}</td>
          <td><span class="reward-badge">⭐ ${esc(r.type)}</span></td>
          <td><strong>${esc(r.recipient)}</strong></td>
          <td>${esc(r.department)}</td>
          <td class="small">${esc((r.reason||'').slice(0,80))}</td>
          <td class="flex gap-8">
            <button class="btn btn-sm" onclick="previewRewardCert('${r.id}')">Certificate</button>
            <button class="btn btn-sm btn-danger" onclick="delRec('rewards','${r.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="6">No awards issued yet</td></tr>'}
      </tbody>
    </table></div></div>`;
};
function openRewardEditor() {
  const types = DB.setup.rewardTypes || [];
  openModal('rewardModal','Issue HSE Award',`
    <div class="grid g2">
      <div class="field"><label class="req">Award Type</label>
        <select id="rw_type"><option value="">— Select —</option>${types.map(t=>`<option>${esc(t)}</option>`).join('')}</select>
      </div>
      <div class="field"><label>Date</label><input type="date" id="rw_date" value="${today()}"></div>
      <div class="field"><label class="req">Recipient</label>
        <input type="text" id="rw_recip" list="rw-emp-list">
        <datalist id="rw-emp-list">${DB.employees.map(e=>`<option value="${esc(e.name)}">`).join('')}</datalist>
      </div>
      <div class="field"><label>Department</label>
        <select id="rw_dept"><option value="">— Select —</option>${deptOptions('')}</select>
      </div>
    </div>
    <div class="field"><label>Reason / Achievement</label><textarea id="rw_reason"></textarea></div>
  `,`<button class="btn" onclick="closeModal('rewardModal')">Cancel</button>
     <button class="btn btn-accent" onclick="saveReward()">Issue Award</button>`);
}
function saveReward() {
  const type = document.getElementById('rw_type').value;
  const recipient = document.getElementById('rw_recip').value.trim();
  if (!type||!recipient) { toast('Award type and recipient required'); return; }
  DB.rewards.push({id:uid('rw'),date:document.getElementById('rw_date').value,
    type,recipient,department:document.getElementById('rw_dept').value,
    reason:document.getElementById('rw_reason').value});
  saveDB(); closeModal('rewardModal'); navigate('rewards'); toast('Award issued');
}
function previewRewardCert(id) {
  const r = DB.rewards.find(x=>x.id===id);
  previewDoc(`HSE Award Certificate — ${r.type}`,
    `<div style="text-align:center;padding:20px 0">
      <div style="font-size:28pt;margin-bottom:8px">⭐</div>
      <div style="font-size:16pt;font-weight:bold;color:#0D1B2A">CERTIFICATE OF RECOGNITION</div>
      <div style="font-size:11pt;color:#888;margin:8px 0">HSE Award — ${esc(r.type)}</div>
      <div style="font-size:14pt;margin:16px 0">This certifies that</div>
      <div style="font-size:20pt;font-weight:bold;color:#0D1B2A;border-bottom:2px solid #F5C400;display:inline-block;padding-bottom:4px">${esc(r.recipient)}</div>
      <div style="font-size:11pt;margin:12px 0">${esc(r.department?'('+r.department+')':'')}</div>
      <div style="font-size:12pt;margin:12px 0">is hereby recognised for</div>
      <div style="font-size:13pt;font-style:italic;margin:8px 0">${esc(r.reason||r.type)}</div>
      <div style="font-size:11pt;color:#888;margin-top:16px">Issued: ${fmtDate(r.date)}</div>
    </div>`,
    {'Award':r.type,'Recipient':r.recipient,'Date':fmtDate(r.date)});
}
function exportRewardsXLS() {
  exportXLS([['DATE','AWARD TYPE','RECIPIENT','DEPARTMENT','REASON'],
    ...DB.rewards.map(r=>[r.date,r.type,r.recipient,r.department,r.reason])],'HSE_Rewards.xls');
}

/* ================================================================
   ENVIRONMENT
   ================================================================ */
VIEWS.environment = function(el) {
  const arr = DB.envMonitoring;
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Environmental Monitoring</h2><div class="desc">NEM:AQA &bull; ISO 14001 §9.1 &bull; AEL &bull; GHG</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportEnvXLS()')}
        ${reportBtn('Env Report','previewEnvReport()')}
        <button class="btn btn-accent" onclick="openEnvEditor()">+ Add Record</button>
      </div>
    </div>
    ${complianceStrip(arr,'nextDue','next monitoring')}
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Ref</th><th>Category</th><th>Parameter</th><th class="num">Result</th><th>Unit</th><th class="num">Limit</th><th>Compliant</th><th>Date</th><th>Next Due</th><th></th></tr></thead>
      <tbody>
        ${arr.slice().reverse().map(r=>`<tr>
          <td class="ref">${esc(r.ref||'')}</td><td>${esc(r.category)}</td>
          <td><strong>${esc(r.parameter)}</strong></td>
          <td class="num bold ${!r.compliant?'text-red':''}">${esc(r.result)}</td>
          <td>${esc(r.unit)}</td>
          <td class="num">${esc(r.limit)}</td>
          <td>${pill(r.compliant?'Compliant':'Non-Conformance')}</td>
          <td>${fmtDate(r.date)}</td><td>${duePill(r.nextDue)}</td>
          <td class="flex gap-8">
            <button class="btn btn-sm" onclick="openEnvEditor('${r.id}')">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="delRec('envMonitoring','${r.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="10">No environmental monitoring records</td></tr>'}
      </tbody>
    </table></div></div>`;
};
function openEnvEditor(id) {
  const cats = ['Atmospheric Emissions (AEL)','GHG Emissions','Noise (dB)','Water Quality','Waste (tonnes)','Stormwater','Dust Fall','Vibration','Soil','Other'];
  const r = id ? DB.envMonitoring.find(x=>x.id===id)
    : {id:uid('env'),ref:'',category:'Atmospheric Emissions (AEL)',parameter:'',result:'',unit:'',limit:'',compliant:true,date:today(),nextDue:'',notes:''};
  openModal('envModal','Environmental Monitoring Record',`
    <div class="grid g2">
      <div class="field"><label class="req">Category</label>
        <select id="env_cat">${cats.map(c=>`<option ${c===r.category?'selected':''}>${c}</option>`).join('')}</select>
      </div>
      <div class="field"><label class="req">Parameter</label><input type="text" id="env_param" value="${esc(r.parameter)}" placeholder="e.g. SO₂, PM10, CO₂e"></div>
      <div class="field"><label>Result</label><input type="text" id="env_result" value="${esc(r.result)}"></div>
      <div class="field"><label>Unit</label><input type="text" id="env_unit" value="${esc(r.unit)}" placeholder="mg/Nm³, t/a, dB(A)"></div>
      <div class="field"><label>Permitted Limit</label><input type="text" id="env_limit" value="${esc(r.limit)}"></div>
      <div class="field"><label>Compliant?</label>
        <select id="env_comp"><option value="1" ${r.compliant?'selected':''}>Yes — Compliant</option><option value="0" ${!r.compliant?'selected':''}>No — Exceedance</option></select>
      </div>
      <div class="field"><label>Date</label><input type="date" id="env_date" value="${r.date}"></div>
      <div class="field"><label>Next Monitoring Due</label><input type="date" id="env_next" value="${r.nextDue||''}"></div>
    </div>
    <div class="field"><label>Notes / Action</label><textarea id="env_notes">${esc(r.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('envModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveEnv('${r.id}')">Save</button>`,'680px');
}
function saveEnv(id) {
  const param = document.getElementById('env_param').value.trim();
  if (!param) { toast('Parameter required'); return; }
  const data = {id,ref:DB.envMonitoring.find(x=>x.id===id)?.ref||genDocNumber(),
    category:document.getElementById('env_cat').value,parameter:param,
    result:document.getElementById('env_result').value,unit:document.getElementById('env_unit').value,
    limit:document.getElementById('env_limit').value,
    compliant:document.getElementById('env_comp').value==='1',
    date:document.getElementById('env_date').value,nextDue:document.getElementById('env_next').value,
    notes:document.getElementById('env_notes').value};
  const idx = DB.envMonitoring.findIndex(x=>x.id===id);
  if(idx>=0) DB.envMonitoring[idx]=data; else DB.envMonitoring.push(data);
  saveDB(); closeModal('envModal'); navigate('environment'); toast('Environmental record saved');
}
function exportEnvXLS() {
  exportXLS([['REF','CATEGORY','PARAMETER','RESULT','UNIT','LIMIT','COMPLIANT','DATE','NEXT DUE','NOTES'],
    ...DB.envMonitoring.map(r=>[r.ref,r.category,r.parameter,r.result,r.unit,r.limit,r.compliant?'Yes':'No',r.date,r.nextDue,r.notes])],'Environmental_Monitoring.xls');
}
function previewEnvReport() {
  const rows = DB.envMonitoring.map(r=>`<tr><td>${esc(r.parameter)}</td><td>${esc(r.category)}</td><td>${esc(r.result)} ${esc(r.unit)}</td><td>${esc(r.limit)} ${esc(r.unit)}</td><td>${r.compliant?'Compliant':'Exceedance'}</td><td>${fmtDate(r.date)}</td><td>${fmtDate(r.nextDue)}</td></tr>`).join('');
  previewDoc('Environmental Monitoring Report',`<table><thead><tr><th>Parameter</th><th>Category</th><th>Result</th><th>Limit</th><th>Status</th><th>Date</th><th>Next Due</th></tr></thead><tbody>${rows}</tbody></table>`,{'Date':fmtDate(today()),'AEL No':DB.setup.ael||'—'});
}

/* ================================================================
   EMERGENCY PREPAREDNESS
   ================================================================ */
VIEWS.emergency = function(el) {
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Emergency Preparedness</h2><div class="desc">Plans, drills &bull; ISO 45001 §8.2 &bull; ISO 14001 §8.2</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportDrillsXLS()')}
        <button class="btn btn-accent" onclick="openDrillEditor()">+ Log Drill</button>
        <button class="btn" onclick="openPlanEditor()">+ Add Plan</button>
      </div>
    </div>
    ${complianceStrip(DB.drills,'nextDue','next drill')}
    <div class="tabs" id="em-tabs">
      <div class="tab active" data-etab="drills">Drills &amp; Exercises</div>
      <div class="tab" data-etab="plans">Emergency Plans</div>
    </div>
    <div id="em-pane-drills">
      <div class="card"><div class="tbl-wrap"><table>
        <thead><tr><th>Date</th><th>Type</th><th>Area</th><th class="num">Participants</th><th class="num">Duration (min)</th><th>Outcome</th><th>Next Due</th><th></th></tr></thead>
        <tbody>
          ${DB.drills.slice().reverse().map(r=>`<tr>
            <td>${fmtDate(r.date)}</td><td>${esc(r.type)}</td><td>${esc(r.area)}</td>
            <td class="num">${r.participants}</td><td class="num">${r.duration}</td>
            <td>${pill(r.outcome)}</td><td>${duePill(r.nextDue)}</td>
            <td class="flex gap-8">
              <button class="btn btn-sm" onclick="openDrillEditor('${r.id}')">Edit</button>
              <button class="btn btn-sm" onclick="previewDrillReport('${r.id}')">Report</button>
              <button class="btn btn-sm btn-danger" onclick="delRec('drills','${r.id}')">Del</button>
            </td>
          </tr>`).join('') || '<tr class="empty-row"><td colspan="8">No drills recorded</td></tr>'}
        </tbody>
      </table></div></div>
    </div>
    <div id="em-pane-plans" style="display:none">
      <div class="card card-pad">
        ${DB.emergencyPlans.map(p=>`
          <div style="border:1px solid var(--line);border-radius:var(--radius);padding:12px 14px;margin-bottom:10px">
            <div class="flex-between"><strong>${esc(p.title)}</strong>
              <div class="flex gap-8">
                <button class="btn btn-sm" onclick="openPlanEditor('${p.id}')">Edit</button>
                <button class="btn btn-sm" onclick="previewPlan('${p.id}')">Print</button>
                <button class="btn btn-sm btn-danger" onclick="delRec('emergencyPlans','${p.id}')">Del</button>
              </div>
            </div>
            <div class="small text-muted mt-4">Rev: ${esc(p.revision)} &bull; Reviewed: ${fmtDate(p.reviewDate)}</div>
            <div class="small mt-4">${esc(p.scope?.slice(0,100)||'')}</div>
          </div>`).join('') || '<div class="text-muted small">No emergency plans captured.</div>'}
        <button class="btn btn-accent mt-8" onclick="openPlanEditor()">+ Add Emergency Plan</button>
      </div>
    </div>`;
  el.querySelectorAll('#em-tabs .tab').forEach(tab=>{
    tab.onclick=()=>{
      el.querySelectorAll('#em-tabs .tab').forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('em-pane-drills').style.display=tab.dataset.etab==='drills'?'':'none';
      document.getElementById('em-pane-plans').style.display=tab.dataset.etab==='plans'?'':'none';
    };
  });
};
function openDrillEditor(id) {
  const types = ['Fire Evacuation','Medical Emergency','Chemical Spill','Confined Space Rescue','Flood Response','Power Failure','Bomb Threat','Other'];
  const r = id ? DB.drills.find(x=>x.id===id)
    : {id:uid('dr'),date:today(),type:'Fire Evacuation',area:'',participants:0,duration:15,outcome:'Pass',issues:'',nextDue:'',notes:''};
  openModal('drillModal','Emergency Drill Record',`
    <div class="grid g2">
      <div class="field"><label>Date</label><input type="date" id="dr_date" value="${r.date}"></div>
      <div class="field"><label>Drill Type</label>
        <select id="dr_type">${types.map(t=>`<option ${t===r.type?'selected':''}>${t}</option>`).join('')}</select>
      </div>
      <div class="field"><label>Area</label>
        <select id="dr_area"><option value="">— Select —</option>${areaOptions(r.area)}</select>
      </div>
      <div class="field"><label>Outcome</label>
        <select id="dr_out"><option ${r.outcome==='Pass'?'selected':''}>Pass</option><option ${r.outcome==='Fail'?'selected':''}>Fail</option><option ${r.outcome==='Partial'?'selected':''}>Partial</option></select>
      </div>
      <div class="field"><label>Participants</label><input type="number" id="dr_part" value="${r.participants}"></div>
      <div class="field"><label>Duration (min)</label><input type="number" id="dr_dur" value="${r.duration}"></div>
      <div class="field"><label>Next Drill Due</label><input type="date" id="dr_next" value="${r.nextDue||''}"></div>
    </div>
    <div class="field"><label>Issues / Findings</label><textarea id="dr_iss">${esc(r.issues)}</textarea></div>
    <div class="field"><label>Notes</label><textarea id="dr_notes">${esc(r.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('drillModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveDrill('${r.id}')">Save</button>`);
}
function saveDrill(id) {
  const data = {id,date:document.getElementById('dr_date').value,type:document.getElementById('dr_type').value,
    area:document.getElementById('dr_area').value,participants:Number(document.getElementById('dr_part').value),
    duration:Number(document.getElementById('dr_dur').value),outcome:document.getElementById('dr_out').value,
    nextDue:document.getElementById('dr_next').value,issues:document.getElementById('dr_iss').value,
    notes:document.getElementById('dr_notes').value};
  const idx = DB.drills.findIndex(x=>x.id===id);
  if(idx>=0) DB.drills[idx]=data; else DB.drills.push(data);
  saveDB(); closeModal('drillModal'); navigate('emergency'); toast('Drill saved');
}
function previewDrillReport(id) {
  const r = DB.drills.find(x=>x.id===id);
  previewDoc(`Emergency Drill Report — ${r.type}`,
    `<div class="body-text"><strong>Date:</strong> ${fmtDate(r.date)} &nbsp; <strong>Area:</strong> ${r.area||'—'}\n<strong>Participants:</strong> ${r.participants} &nbsp; <strong>Duration:</strong> ${r.duration} min &nbsp; <strong>Outcome:</strong> ${r.outcome}\n\n<strong>Issues / Findings:</strong>\n${r.issues||'—'}\n\n<strong>Notes:</strong>\n${r.notes||'—'}</div>`,
    {'Next Drill Due':fmtDate(r.nextDue)});
}
function openPlanEditor(id) {
  const r = id ? DB.emergencyPlans.find(x=>x.id===id)
    : {id:uid('ep'),title:'',revision:'Rev 0',reviewDate:today(),scope:'',content:''};
  openModal('planModal',id?'Edit Emergency Plan':'New Emergency Plan',`
    <div class="grid g2">
      <div class="field"><label class="req">Plan Title</label><input type="text" id="ep_title" value="${esc(r.title)}" placeholder="e.g. Fire Emergency Response Plan"></div>
      <div class="field"><label>Revision</label><input type="text" id="ep_rev" value="${esc(r.revision)}"></div>
      <div class="field"><label>Review Date</label><input type="date" id="ep_revdate" value="${r.reviewDate}"></div>
    </div>
    <div class="field"><label>Scope / Purpose</label><textarea id="ep_scope">${esc(r.scope)}</textarea></div>
    <div class="field"><label>Plan Content / Summary</label><textarea id="ep_content" style="min-height:100px">${esc(r.content)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('planModal')">Cancel</button>
     <button class="btn btn-primary" onclick="savePlan('${r.id}')">Save Plan</button>`);
}
function savePlan(id) {
  const title = document.getElementById('ep_title').value.trim();
  if (!title) { toast('Title required'); return; }
  const data = {id,title,revision:document.getElementById('ep_rev').value,
    reviewDate:document.getElementById('ep_revdate').value,
    scope:document.getElementById('ep_scope').value,content:document.getElementById('ep_content').value};
  const idx = DB.emergencyPlans.findIndex(x=>x.id===id);
  if(idx>=0) DB.emergencyPlans[idx]=data; else DB.emergencyPlans.push(data);
  saveDB(); closeModal('planModal'); navigate('emergency'); toast('Plan saved');
}
function previewPlan(id) {
  const r = DB.emergencyPlans.find(x=>x.id===id);
  previewDoc(r.title,`<div class="body-text"><strong>Revision:</strong> ${r.revision} &nbsp; <strong>Review Date:</strong> ${fmtDate(r.reviewDate)}\n\n<strong>Scope / Purpose:</strong>\n${r.scope||'—'}\n\n<strong>Plan Content:</strong>\n${r.content||'—'}</div>`,{});
}
function exportDrillsXLS() {
  exportXLS([['DATE','TYPE','AREA','PARTICIPANTS','DURATION','OUTCOME','NEXT DUE','ISSUES'],
    ...DB.drills.map(r=>[r.date,r.type,r.area,r.participants,r.duration,r.outcome,r.nextDue,r.issues])],'Emergency_Drills.xls');
}

/* ================================================================
   SHE COMMITTEE
   ================================================================ */
VIEWS.shecommittee = function(el) {
  el.innerHTML = `
    <div class="view-head">
      <div><h2>SHE Committee</h2><div class="desc">OHS Act s19 &bull; ISO 45001 §5.4</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportSHEXLS()')}
        <button class="btn btn-accent" onclick="openSHEMeetingEditor()">+ Record Meeting</button>
      </div>
    </div>
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Date</th><th>Meeting Type</th><th>Attendees</th><th>Next Meeting</th><th></th></tr></thead>
      <tbody>
        ${DB.sheMeetings.slice().reverse().map(r=>`<tr>
          <td>${fmtDate(r.date)}</td><td>${esc(r.type)}</td>
          <td class="small">${esc((r.attendees||'').slice(0,60))}</td>
          <td>${duePill(r.nextMeeting)}</td>
          <td class="flex gap-8">
            <button class="btn btn-sm" onclick="openSHEMeetingEditor('${r.id}')">Edit</button>
            <button class="btn btn-sm" onclick="previewSHEMinutes('${r.id}')">Minutes</button>
            <button class="btn btn-sm btn-danger" onclick="delRec('sheMeetings','${r.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="5">No meetings recorded</td></tr>'}
      </tbody>
    </table></div></div>`;
};
function openSHEMeetingEditor(id) {
  const types = ['Monthly SHE Committee','Quarterly Management Review','Toolbox Talk','Safety Stand-Down','Ad Hoc Safety Meeting','Risk Review','ISO Management Review'];
  const r = id ? DB.sheMeetings.find(x=>x.id===id)
    : {id:uid('she'),date:today(),type:'Monthly SHE Committee',attendees:'',agenda:'',minutes:'',actions:'',nextMeeting:'',notes:''};
  openModal('sheMeetModal','SHE Meeting Record',`
    <div class="grid g2">
      <div class="field"><label>Date</label><input type="date" id="sh_date" value="${r.date}"></div>
      <div class="field"><label>Type</label>
        <select id="sh_type">${types.map(t=>`<option ${t===r.type?'selected':''}>${t}</option>`).join('')}</select>
      </div>
    </div>
    <div class="field"><label>Attendees</label><input type="text" id="sh_att" value="${esc(r.attendees)}" placeholder="Comma-separated names"></div>
    <div class="field"><label>Agenda</label><textarea id="sh_ag">${esc(r.agenda)}</textarea></div>
    <div class="field"><label>Discussion / Minutes</label><textarea id="sh_min" style="min-height:100px">${esc(r.minutes)}</textarea></div>
    <div class="field"><label>Action Items (one per line)</label><textarea id="sh_act">${esc(r.actions)}</textarea></div>
    <div class="field"><label>Next Meeting Date</label><input type="date" id="sh_next" value="${r.nextMeeting||''}"></div>
  `,`<button class="btn" onclick="closeModal('sheMeetModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveSHEMeeting('${r.id}')">Save Minutes</button>`,'700px');
}
function saveSHEMeeting(id) {
  const data = {id,date:document.getElementById('sh_date').value,type:document.getElementById('sh_type').value,
    attendees:document.getElementById('sh_att').value,agenda:document.getElementById('sh_ag').value,
    minutes:document.getElementById('sh_min').value,actions:document.getElementById('sh_act').value,
    nextMeeting:document.getElementById('sh_next').value};
  const idx = DB.sheMeetings.findIndex(x=>x.id===id);
  if(idx>=0) DB.sheMeetings[idx]=data; else DB.sheMeetings.push(data);
  saveDB(); closeModal('sheMeetModal'); navigate('shecommittee'); toast('Meeting saved');
}
function previewSHEMinutes(id) {
  const r = DB.sheMeetings.find(x=>x.id===id);
  previewDoc(`${r.type} — Minutes`,
    `<div class="body-text"><strong>Date:</strong> ${fmtDate(r.date)}\n<strong>Attendees:</strong> ${r.attendees||'—'}\n\n<strong>Agenda:</strong>\n${r.agenda||'—'}\n\n<strong>Discussion / Minutes:</strong>\n${r.minutes||'—'}\n\n<strong>Action Items:</strong>\n${r.actions||'—'}\n\n<strong>Next Meeting:</strong> ${fmtDate(r.nextMeeting)}</div>`,{});
}
function exportSHEXLS() {
  exportXLS([['DATE','TYPE','ATTENDEES','AGENDA','ACTIONS','NEXT MEETING'],
    ...DB.sheMeetings.map(r=>[r.date,r.type,r.attendees,r.agenda,r.actions,r.nextMeeting])],'SHE_Committee_Meetings.xls');
}

/* ================================================================
   CONTRACTORS — flexible compliance docs, no CIPC
   ================================================================ */
VIEWS.contractors = function(el) {
  const arr = DB.contractors;
  const checkItems = DB.setup.contractorChecklistItems || [];
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Contractor Management</h2><div class="desc">OHS Act s37/38 &bull; ISO 45001 §8.1.4 &bull; Compliance docs defined in Setup</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportContractorsXLS()')}
        <button class="btn btn-accent" onclick="openContractorEditor()">+ Add Contractor</button>
      </div>
    </div>
    ${!checkItems.length?'<div class="info-box">Define your contractor compliance checklist items in <a onclick="navigate(\'setup\')" style="cursor:pointer">Setup → Contractor Setup</a>.</div>':''}
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Company</th><th>Trade</th><th>Contact</th><th>Risk</th><th>Status</th><th>Compliance</th><th></th></tr></thead>
      <tbody>
        ${arr.map(r=>{
          const docs = DB.contractorDocs.filter(d=>d.contractorId===r.id);
          const completed = checkItems.filter(item=>r.checklist&&r.checklist[item]).length;
          const total = checkItems.length;
          const pct = total>0?Math.round(completed/total*100):0;
          const col = pct===100?'text-green':pct>=60?'text-amber':'text-red';
          return `<tr>
            <td><strong>${esc(r.name)}</strong></td>
            <td>${esc(r.trade)}</td><td>${esc(r.contact)}</td>
            <td>${pill(r.riskRating||'Medium')}</td><td>${pill(r.status||'Active')}</td>
            <td><span class="${col} bold">${pct}% (${completed}/${total})</span></td>
            <td class="flex gap-8">
              <button class="btn btn-sm" onclick="openContractorEditor('${r.id}')">Edit</button>
              <button class="btn btn-sm" onclick="openContractorDocs('${r.id}')">Docs</button>
              <button class="btn btn-sm" onclick="previewContractorLetter('${r.id}')">s37 Letter</button>
              <button class="btn btn-sm btn-danger" onclick="delRec('contractors','${r.id}')">Del</button>
            </td>
          </tr>`;
        }).join('') || '<tr class="empty-row"><td colspan="7">No contractors captured</td></tr>'}
      </tbody>
    </table></div></div>`;
};
function openContractorEditor(id) {
  const checkItems = DB.setup.contractorChecklistItems || [];
  const r = id ? DB.contractors.find(x=>x.id===id)
    : {id:uid('con'),name:'',trade:'',contact:'',phone:'',email:'',riskRating:'Medium',status:'Active',notes:'',checklist:{},induction:false};
  openModal('conModal','Contractor Record',`
    <div class="grid g2">
      <div class="field"><label class="req">Company Name</label><input type="text" id="con_name" value="${esc(r.name)}"></div>
      <div class="field"><label>Trade / Scope</label><input type="text" id="con_trade" value="${esc(r.trade)}"></div>
      <div class="field"><label>Contact Person</label><input type="text" id="con_contact" value="${esc(r.contact)}"></div>
      <div class="field"><label>Phone</label><input type="tel" id="con_phone" value="${esc(r.phone||'')}"></div>
      <div class="field"><label>Email</label><input type="email" id="con_email" value="${esc(r.email||'')}"></div>
      <div class="field"><label>Risk Rating</label>
        <select id="con_risk"><option ${r.riskRating==='Low'?'selected':''}>Low</option><option ${r.riskRating==='Medium'?'selected':''}>Medium</option><option ${r.riskRating==='High'?'selected':''}>High</option></select>
      </div>
      <div class="field"><label>Status</label>
        <select id="con_status"><option ${r.status==='Active'?'selected':''}>Active</option><option ${r.status==='Suspended'?'selected':''}>Suspended</option><option ${r.status==='Blacklisted'?'selected':''}>Blacklisted</option></select>
      </div>
    </div>
    <label class="cb-row"><input type="checkbox" id="con_ind" ${r.induction?'checked':''}><span>Site induction completed</span></label>
    ${checkItems.length?`
    <div class="section-head mt-8">Compliance Checklist</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
      ${checkItems.map(item=>`
        <label class="cb-row" style="flex-basis:calc(50% - 4px)">
          <input type="checkbox" class="con-chk" data-item="${esc(item)}" ${(r.checklist&&r.checklist[item])?'checked':''}>
          <span>${esc(item)}</span>
        </label>`).join('')}
    </div>`:'<div class="text-muted small">No checklist items defined — add them in Setup → Contractor Setup.</div>'}
    <div class="field"><label>Notes</label><textarea id="con_notes">${esc(r.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('conModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveContractor('${r.id}')">Save</button>`,'700px');
}
function saveContractor(id) {
  const name = document.getElementById('con_name').value.trim();
  if (!name) { toast('Company name required'); return; }
  const checklist = {};
  document.querySelectorAll('.con-chk').forEach(cb=>{ checklist[cb.dataset.item]=cb.checked; });
  const data = {id,name,trade:document.getElementById('con_trade').value,
    contact:document.getElementById('con_contact').value,phone:document.getElementById('con_phone').value,
    email:document.getElementById('con_email').value,riskRating:document.getElementById('con_risk').value,
    status:document.getElementById('con_status').value,induction:document.getElementById('con_ind').checked,
    checklist,notes:document.getElementById('con_notes').value};
  const idx = DB.contractors.findIndex(x=>x.id===id);
  if(idx>=0) DB.contractors[idx]=data; else DB.contractors.push(data);
  saveDB(); closeModal('conModal'); navigate('contractors'); toast('Contractor saved');
}
function openContractorDocs(contractorId) {
  const con = DB.contractors.find(x=>x.id===contractorId);
  const docs = DB.contractorDocs.filter(d=>d.contractorId===contractorId);
  openModal('conDocsModal',`Documents — ${con.name}`,`
    <div class="flex-between mb-8">
      <div class="small text-muted">${docs.length} document(s) on record</div>
      <button class="btn btn-sm btn-accent" onclick="openConDocUpload('${contractorId}')">+ Upload Document</button>
    </div>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Title</th><th>Type</th><th>Expiry</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${docs.map(d=>`<tr>
          <td><strong>${esc(d.title)}</strong></td><td>${esc(d.docType)}</td>
          <td>${duePill(d.expiryDate)}</td><td>${pill(d.status||'Current')}</td>
          <td class="flex gap-8">
            ${d.fileData?`<button class="btn btn-sm" onclick="downloadConDoc('${d.id}')">Download</button>`:''}
            <button class="btn btn-sm btn-danger" onclick="delConDoc('${d.id}','${contractorId}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="5">No documents uploaded</td></tr>'}
      </tbody>
    </table></div>
  `,`<button class="btn" onclick="closeModal('conDocsModal')">Close</button>`,'720px');
}
function openConDocUpload(contractorId) {
  closeModal('conDocsModal');
  openModal('conDocUploadModal','Upload Contractor Document',`
    <div class="grid g2">
      <div class="field"><label class="req">Document Title</label><input type="text" id="cdu_title" placeholder="e.g. COID Good Standing Letter"></div>
      <div class="field"><label>Document Type</label>
        <select id="cdu_type">
          ${(DB.setup.contractorChecklistItems||['COID Letter','Safety File','Insurance Certificate','Medical Certificate','Trade Certificate','Other']).map(i=>`<option>${esc(i)}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>Expiry Date</label><input type="date" id="cdu_exp"></div>
      <div class="field"><label>Status</label>
        <select id="cdu_stat"><option>Current</option><option>Expired</option><option>Pending</option></select>
      </div>
    </div>
    <div class="field"><label>File</label><input type="file" id="cdu_file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx"></div>
  `,`<button class="btn" onclick="openContractorDocs('${contractorId}')">Cancel</button>
     <button class="btn btn-primary" onclick="saveConDoc('${contractorId}')">Save</button>`);
}
function saveConDoc(contractorId) {
  const title = document.getElementById('cdu_title').value.trim();
  if (!title) { toast('Title required'); return; }
  const fileInput = document.getElementById('cdu_file');
  const file = fileInput?.files?.[0];
  function doSave(fileData, fileName, mimeType) {
    DB.contractorDocs.push({id:uid('cdoc'),contractorId,title,
      docType:document.getElementById('cdu_type').value,
      expiryDate:document.getElementById('cdu_exp').value,
      status:document.getElementById('cdu_stat').value,
      fileData, fileName, mimeType, uploadDate:today()});
    saveDB(); closeModal('conDocUploadModal'); openContractorDocs(contractorId); toast('Document saved');
  }
  if (file) {
    if (file.size > 1.5*1024*1024 && !confirm(`File is ${(file.size/1024/1024).toFixed(1)} MB. Continue?`)) return;
    const reader = new FileReader();
    reader.onload = ev => doSave(ev.target.result, file.name, file.type);
    reader.readAsDataURL(file);
  } else { doSave(null, '', ''); }
}
function downloadConDoc(id) {
  const d = DB.contractorDocs.find(x=>x.id===id);
  if (!d?.fileData) { toast('No file stored'); return; }
  const a = document.createElement('a');
  a.href = d.fileData; a.download = d.fileName||d.title;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
}
function delConDoc(docId, contractorId) {
  if (!confirm('Delete this document?')) return;
  DB.contractorDocs = DB.contractorDocs.filter(x=>x.id!==docId);
  saveDB(); openContractorDocs(contractorId); toast('Deleted');
}
function previewContractorLetter(id) {
  const r = DB.contractors.find(x=>x.id===id);
  previewDoc('Section 37(2) Agreement — OHS Act',
    `<div class="body-text">Dear ${esc(r.contact||r.name)},\n\nPursuant to Section 37(2) of the Occupational Health and Safety Act 85 of 1993, ${esc(DB.setup.company||'[Company]')} hereby notifies ${esc(r.name)} that:\n\n1. You are required to comply with all applicable provisions of the OHS Act 85 of 1993 and all relevant Regulations whilst executing work on our premises.\n\n2. You shall submit a valid Safety File prior to commencement of any work.\n\n3. All your employees and subcontractors must complete the site induction prior to starting work.\n\n4. Any incidents occurring on our premises must be reported immediately to the HSE Manager.\n\n5. You shall maintain all required compliance documentation current for the duration of the contract.\n\nBy signing below you confirm receipt and acceptance of these obligations.\n\nYours sincerely,</div>`,
    {'Contractor':r.name,'Trade':r.trade,'Date':fmtDate(today()),'Risk Rating':r.riskRating||'Medium'});
}
function exportContractorsXLS() {
  const checkItems = DB.setup.contractorChecklistItems || [];
  const headers = ['COMPANY','TRADE','CONTACT','PHONE','EMAIL','RISK','STATUS','INDUCTION',...checkItems];
  const rows = DB.contractors.map(r=>[r.name,r.trade,r.contact,r.phone,r.email,r.riskRating,r.status,r.induction?'Yes':'No',...checkItems.map(i=>r.checklist&&r.checklist[i]?'Yes':'No')]);
  exportXLS([headers,...rows],'Contractor_Register.xls');
}

/* ================================================================
   DOCUMENT REGISTER
   ================================================================ */
VIEWS.documents = function(el) {
  const arr = DB.docRegister;
  const types = DB.setup.documentTypes || ['Procedure','Work Instruction','Form','Policy','Register','Plan'];
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Document Register</h2><div class="desc">Controlled documents — types configured in Setup &bull; ISO 45001 §7.5 &bull; ISO 14001 §7.5</div></div>
      <div class="actions">
        ${reportBtn('Export Excel','exportDocsXLS()')}
        ${reportBtn('Doc Register Report','previewDocRegReport()')}
        <button class="btn btn-accent" onclick="openDocRegEditor()">+ Add Document</button>
      </div>
    </div>
    ${complianceStrip(arr,'reviewDate','review')}
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Doc No.</th><th>Title</th><th>Type</th><th>Owner</th><th>Revision</th><th>Review Date</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${arr.map(r=>`<tr>
          <td class="ref">${esc(r.docNo)}</td>
          <td><strong>${esc(r.title)}</strong><div class="small text-muted">${esc(r.scope?.slice(0,60)||'')}</div></td>
          <td>${esc(r.type)}</td><td>${esc(r.owner)}</td>
          <td class="ref">${esc(r.revision)}</td>
          <td>${duePill(r.reviewDate)}</td>
          <td>${pill(r.status)}</td>
          <td class="flex gap-8">
            <button class="btn btn-sm" onclick="openDocRegEditor('${r.id}')">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="delRec('docRegister','${r.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="8">No documents registered</td></tr>'}
      </tbody>
    </table></div></div>`;
};
function openDocRegEditor(id) {
  const types = DB.setup.documentTypes?.length ? DB.setup.documentTypes : ['Procedure','Work Instruction','Form','Policy','Register','Plan','Manual','Standard','Other'];
  const r = id ? DB.docRegister.find(x=>x.id===id)
    : {id:uid('doc'),docNo:'',title:'',type:types[0]||'',owner:'',revision:'Rev 0',reviewDate:'',status:'Current',scope:'',notes:''};
  openModal('docRegModal','Document Register Entry',`
    <div class="grid g2">
      <div class="field"><label class="req">Document Number</label><input type="text" id="dr_docno" value="${esc(r.docNo)}" placeholder="e.g. HSE-PRO-001"></div>
      <div class="field"><label class="req">Title</label><input type="text" id="dr_title" value="${esc(r.title)}"></div>
      <div class="field"><label>Type</label>
        <select id="dr_type">${types.map(t=>`<option ${t===r.type?'selected':''}>${t}</option>`).join('')}</select>
      </div>
      <div class="field"><label>Document Owner</label><input type="text" id="dr_owner" value="${esc(r.owner)}"></div>
      <div class="field"><label>Revision</label><input type="text" id="dr_rev" value="${esc(r.revision)}" placeholder="Rev 0 / Rev A / v1.0"></div>
      <div class="field"><label>Status</label>
        <select id="dr_status"><option ${r.status==='Current'?'selected':''}>Current</option><option ${r.status==='Under Review'?'selected':''}>Under Review</option><option ${r.status==='Obsolete'?'selected':''}>Obsolete</option><option ${r.status==='Draft'?'selected':''}>Draft</option></select>
      </div>
      <div class="field"><label>Next Review Date</label><input type="date" id="dr_revdate" value="${r.reviewDate||''}"></div>
    </div>
    <div class="field"><label>Scope / Description</label><textarea id="dr_scope">${esc(r.scope)}</textarea></div>
    <div class="field"><label>Notes</label><textarea id="dr_notes">${esc(r.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('docRegModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveDocReg('${r.id}')">Save</button>`,'700px');
}
function saveDocReg(id) {
  const docNo = document.getElementById('dr_docno').value.trim();
  const title = document.getElementById('dr_title').value.trim();
  if (!docNo||!title) { toast('Document number and title required'); return; }
  const data = {id,docNo,title,type:document.getElementById('dr_type').value,owner:document.getElementById('dr_owner').value,
    revision:document.getElementById('dr_rev').value,status:document.getElementById('dr_status').value,
    reviewDate:document.getElementById('dr_revdate').value,scope:document.getElementById('dr_scope').value,
    notes:document.getElementById('dr_notes').value};
  const idx = DB.docRegister.findIndex(x=>x.id===id);
  if(idx>=0) DB.docRegister[idx]=data; else DB.docRegister.push(data);
  saveDB(); closeModal('docRegModal'); navigate('documents'); toast('Document registered');
}
function exportDocsXLS() {
  exportXLS([['DOC NO','TITLE','TYPE','OWNER','REVISION','REVIEW DATE','STATUS','SCOPE'],
    ...DB.docRegister.map(r=>[r.docNo,r.title,r.type,r.owner,r.revision,r.reviewDate,r.status,r.scope])],'Document_Register.xls');
}
function previewDocRegReport() {
  const rows = DB.docRegister.map(r=>`<tr><td>${esc(r.docNo)}</td><td>${esc(r.title)}</td><td>${esc(r.type)}</td><td>${esc(r.owner)}</td><td>${esc(r.revision)}</td><td>${fmtDate(r.reviewDate)}</td><td>${esc(r.status)}</td></tr>`).join('');
  previewDoc('Document Register',`<table><thead><tr><th>Doc No</th><th>Title</th><th>Type</th><th>Owner</th><th>Revision</th><th>Review Date</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`,{'Date':fmtDate(today()),'Total':DB.docRegister.length});
}

/* ================================================================
   DOCUMENT UPLOADS
   ================================================================ */
VIEWS.uploads = function(el) {
  const docs = DB.uploadedDocs || [];
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Document Uploads</h2><div class="desc">Upload certificates, reports, photos, CoCs, scanned checklists. Stored in browser.</div></div>
      <div class="actions">
        <button class="btn btn-accent" onclick="openUploadEditor()">+ Upload Document</button>
      </div>
    </div>
    <div class="warn-box">&#9888; Files are stored in browser localStorage on this PC only. Keep uploads under 2 MB each. Use the <strong>Backup</strong> sidebar link regularly.</div>
    <div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Title</th><th>Category</th><th>Linked Module</th><th>File</th><th>Uploaded</th><th>Expiry</th><th></th></tr></thead>
      <tbody>
        ${docs.slice().sort((a,b)=>new Date(b.uploadDate)-new Date(a.uploadDate)).map(d=>`<tr>
          <td><strong>${esc(d.title)}</strong>${d.notes?`<div class="small text-muted">${esc(d.notes.slice(0,60))}</div>`:''}</td>
          <td>${esc(d.category)}</td><td>${esc(d.linkedModule||'—')}</td>
          <td><span class="ref">${esc(d.fileType||'—')}</span></td>
          <td>${fmtDate(d.uploadDate)}</td>
          <td>${d.expiryDate?duePill(d.expiryDate):'<span class="pill pill-grey">N/A</span>'}</td>
          <td class="flex gap-8">
            ${d.fileData?`<button class="btn btn-sm" onclick="downloadUpload('${d.id}')">Download</button>`:''}
            ${d.fileData&&(d.mimeType||'').match(/image|pdf/)?`<button class="btn btn-sm" onclick="previewUpload('${d.id}')">Preview</button>`:''}
            <button class="btn btn-sm" onclick="openUploadEditor('${d.id}')">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="deleteUpload('${d.id}')">Del</button>
          </td>
        </tr>`).join('') || '<tr class="empty-row"><td colspan="7">No documents uploaded yet</td></tr>'}
      </tbody>
    </table></div></div>`;
};
const UPLOAD_CATS = ['Certificate','CoC (Certificate of Compliance)','Permit / Licence','Inspection Report','Test Results','Training Certificate','Medical Certificate','Risk Assessment','Emergency Plan','SHE Meeting Minutes','Contractor Document','Legal Appointment Letter','Environmental Report','Audit Report','Photograph / Image','Scanned Checklist','Other'];
const LINKED_MODS = ['—','Legal Register','Legal Appointments','Risk Register','Incidents','Inspections','Permit to Work','Audits','NCRs','PPE Register','Training','Medical Surveillance','Environmental','Emergency','SHE Committee','Contractors','Document Register'];
function openUploadEditor(id) {
  const d = id ? (DB.uploadedDocs||[]).find(x=>x.id===id)
    : {id:uid('upl'),title:'',category:'Certificate',linkedModule:'—',expiryDate:'',notes:'',uploadDate:today(),fileData:null,fileName:'',mimeType:'',fileType:''};
  openModal('uploadModal',id?'Edit Document Record':'Upload Document',`
    <div class="grid g2">
      <div class="field"><label class="req">Document Title</label><input type="text" id="upl_title" value="${esc(d.title)}"></div>
      <div class="field"><label>Category</label>
        <select id="upl_cat">${UPLOAD_CATS.map(c=>`<option ${c===d.category?'selected':''}>${c}</option>`).join('')}</select>
      </div>
      <div class="field"><label>Linked Module</label>
        <select id="upl_mod">${LINKED_MODS.map(m=>`<option ${m===(d.linkedModule||'—')?'selected':''}>${m}</option>`).join('')}</select>
      </div>
      <div class="field"><label>Expiry Date (if applicable)</label><input type="date" id="upl_exp" value="${d.expiryDate||''}"></div>
    </div>
    <div class="field"><label>${id&&d.fileName?`Replace File (current: <strong>${esc(d.fileName)}</strong>)`:'Select File'}</label>
      <input type="file" id="upl_file" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.txt,.csv">
      <div class="hint">PDF, Word, Excel, images. Keep under 2 MB.</div>
    </div>
    <div class="field"><label>Notes</label><textarea id="upl_notes">${esc(d.notes)}</textarea></div>
  `,`<button class="btn" onclick="closeModal('uploadModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveUpload('${d.id}')">Save</button>`,'680px');
}
function saveUpload(id) {
  const title = document.getElementById('upl_title').value.trim();
  if (!title) { toast('Title required'); return; }
  const existing = (DB.uploadedDocs||[]).find(x=>x.id===id);
  const file = document.getElementById('upl_file')?.files?.[0];
  function doSave(fileData,fileName,mimeType,fileType) {
    const data = {id,title,category:document.getElementById('upl_cat').value,
      linkedModule:document.getElementById('upl_mod').value,
      expiryDate:document.getElementById('upl_exp').value,
      notes:document.getElementById('upl_notes').value,
      uploadDate:existing?.uploadDate||today(),
      fileData:fileData||existing?.fileData||null,
      fileName:fileName||existing?.fileName||'',
      mimeType:mimeType||existing?.mimeType||'',fileType:fileType||existing?.fileType||''};
    if (!DB.uploadedDocs) DB.uploadedDocs=[];
    const idx = DB.uploadedDocs.findIndex(x=>x.id===id);
    if(idx>=0) DB.uploadedDocs[idx]=data; else DB.uploadedDocs.push(data);
    try { saveDB(); closeModal('uploadModal'); navigate('uploads'); toast('Document saved'); }
    catch(e) {
      if(e.name==='QuotaExceededError'||String(e).includes('quota')) {
        data.fileData=null;
        const idx2=DB.uploadedDocs.findIndex(x=>x.id===id);
        if(idx2>=0) DB.uploadedDocs[idx2]=data; else DB.uploadedDocs.push(data);
        saveDB(); closeModal('uploadModal'); navigate('uploads');
        toast('File too large for storage — record saved without file. Try a smaller file.');
      } else { toast('Save failed: '+e.message); }
    }
  }
  if (file) {
    if (file.size>1.5*1024*1024&&!confirm(`File is ${(file.size/1024/1024).toFixed(1)} MB. Continue?`)) return;
    const r=new FileReader();
    r.onload=ev=>doSave(ev.target.result,file.name,file.type,file.name.split('.').pop().toUpperCase());
    r.readAsDataURL(file);
  } else doSave(null,null,null,null);
}
function downloadUpload(id) {
  const d=(DB.uploadedDocs||[]).find(x=>x.id===id);
  if(!d?.fileData){toast('No file stored');return;}
  const a=document.createElement('a'); a.href=d.fileData;
  a.download=d.fileName||(d.title.replace(/[^a-z0-9]/gi,'_'));
  document.body.appendChild(a); a.click(); document.body.removeChild(a); toast('Download started');
}
function previewUpload(id) {
  const d=(DB.uploadedDocs||[]).find(x=>x.id===id);
  if(!d?.fileData){toast('No file stored');return;}
  let preview='';
  if((d.mimeType||'').startsWith('image/')) preview=`<div style="text-align:center;background:#e8e6df;padding:18px;border-radius:6px"><img src="${d.fileData}" style="max-width:100%;max-height:65vh;border-radius:4px"></div>`;
  else if(d.mimeType==='application/pdf') preview=`<iframe src="${d.fileData}" style="width:100%;height:65vh;border:none;border-radius:4px"></iframe>`;
  else preview=`<div class="warn-box">Preview not available for ${esc(d.fileType||d.mimeType)}. Use Download.</div>`;
  openModal('uplPreviewModal',d.title,`<div class="small text-muted mb-8">${esc(d.category)} &bull; ${fmtDate(d.uploadDate)}${d.expiryDate?' &bull; Expires: '+fmtDate(d.expiryDate):''}</div>${preview}`,
    `<button class="btn" onclick="closeModal('uplPreviewModal')">Close</button>
     <button class="btn btn-accent" onclick="downloadUpload('${id}')">Download</button>`,'860px');
}
function deleteUpload(id) {
  if(!confirm('Delete this document? The file will be permanently removed.')) return;
  DB.uploadedDocs=(DB.uploadedDocs||[]).filter(x=>x.id!==id);
  saveDB(); navigate('uploads'); toast('Deleted');
}

/* ================================================================
   CHECKLISTS — upload templates, complete instances, upload scans
   ================================================================ */
VIEWS.checklists = function(el) {
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Checklists</h2><div class="desc">Build checklist templates, complete them digitally, upload scanned copies</div></div>
      <div class="actions">
        <button class="btn" onclick="openChecklistTemplateEditor()">+ New Template</button>
        <button class="btn btn-accent" onclick="openChecklistCompletion()">+ Complete Checklist</button>
      </div>
    </div>
    <div class="tabs" id="cl-tabs">
      <div class="tab active" data-cltab="templates">Templates (${DB.checklists.length})</div>
      <div class="tab" data-cltab="results">Completed (${DB.checklistResults.length})</div>
    </div>
    <div id="cl-pane-templates">
      <div class="card"><div class="tbl-wrap"><table>
        <thead><tr><th>Checklist Title</th><th>Category</th><th class="num">Items</th><th></th></tr></thead>
        <tbody>
          ${DB.checklists.map(t=>`<tr>
            <td><strong>${esc(t.title)}</strong></td><td>${esc(t.category)}</td>
            <td class="num">${(t.items||[]).length}</td>
            <td class="flex gap-8">
              <button class="btn btn-sm" onclick="openChecklistTemplateEditor('${t.id}')">Edit</button>
              <button class="btn btn-sm btn-accent" onclick="openChecklistCompletion('${t.id}')">Complete</button>
              <button class="btn btn-sm btn-danger" onclick="delRec('checklists','${t.id}')">Del</button>
            </td>
          </tr>`).join('') || '<tr class="empty-row"><td colspan="4">No checklist templates — create your first template</td></tr>'}
        </tbody>
      </table></div></div>
    </div>
    <div id="cl-pane-results" style="display:none">
      <div class="card"><div class="tbl-wrap"><table>
        <thead><tr><th>Date</th><th>Checklist</th><th>Completed By</th><th>Area</th><th>Score</th><th>Scan</th><th></th></tr></thead>
        <tbody>
          ${DB.checklistResults.slice().reverse().map(r=>`<tr>
            <td>${fmtDate(r.date)}</td><td>${esc(r.title)}</td>
            <td>${esc(r.completedBy)}</td><td>${esc(r.area||'—')}</td>
            <td class="num">${r.score!=null?r.score+'%':'—'}</td>
            <td>${r.scanData?pill('Uploaded','green'):pill('No scan','grey')}</td>
            <td class="flex gap-8">
              <button class="btn btn-sm" onclick="previewChecklistResult('${r.id}')">Report</button>
              ${r.scanData?`<button class="btn btn-sm" onclick="downloadChecklistScan('${r.id}')">Scan</button>`:''}
              <button class="btn btn-sm btn-danger" onclick="delRec('checklistResults','${r.id}')">Del</button>
            </td>
          </tr>`).join('') || '<tr class="empty-row"><td colspan="7">No completed checklists</td></tr>'}
        </tbody>
      </table></div></div>
    </div>`;
  el.querySelectorAll('#cl-tabs .tab').forEach(tab=>{
    tab.onclick=()=>{
      el.querySelectorAll('#cl-tabs .tab').forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('cl-pane-templates').style.display=tab.dataset.cltab==='templates'?'':'none';
      document.getElementById('cl-pane-results').style.display=tab.dataset.cltab==='results'?'':'none';
    };
  });
};
function openChecklistTemplateEditor(id) {
  const t = id ? DB.checklists.find(x=>x.id===id)
    : {id:uid('cl'),title:'',category:'Safety',items:[]};
  openModal('clTemplModal','Checklist Template',`
    <div class="grid g2">
      <div class="field"><label class="req">Checklist Title</label><input type="text" id="clt_title" value="${esc(t.title)}" placeholder="e.g. Daily Safety Inspection"></div>
      <div class="field"><label>Category</label>
        <select id="clt_cat"><option ${t.category==='Safety'?'selected':''}>Safety</option><option ${t.category==='Environmental'?'selected':''}>Environmental</option><option ${t.category==='Fire'?'selected':''}>Fire</option><option ${t.category==='Housekeeping'?'selected':''}>Housekeeping</option><option ${t.category==='PPE'?'selected':''}>PPE</option><option ${t.category==='Other'?'selected':''}>Other</option></select>
      </div>
    </div>
    <div class="section-head">Checklist Items</div>
    <div id="clt-items-list" style="margin-bottom:8px">
      ${(t.items||[]).map((item,i)=>`
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
          <span style="flex:1;font-size:12.5px">${i+1}. ${esc(item)}</span>
          <button type="button" class="btn btn-sm btn-danger" onclick="removeCLItem(${i})">✕</button>
        </div>`).join('')}
    </div>
    <div class="flex gap-8">
      <input type="text" id="clt_new_item" placeholder="Add checklist item..." style="flex:1"
        onkeydown="if(event.key==='Enter'){event.preventDefault();addCLItem();}">
      <button type="button" class="btn btn-accent" onclick="addCLItem()">+ Add Item</button>
    </div>
  `,`<button class="btn" onclick="closeModal('clTemplModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveChecklistTemplate('${t.id}')">Save Template</button>`,'680px');
  window._clItems = [...(t.items||[])];
}
function addCLItem() {
  const input = document.getElementById('clt_new_item');
  const val = input?.value?.trim(); if (!val) return;
  window._clItems = window._clItems||[];
  window._clItems.push(val);
  input.value='';
  const list = document.getElementById('clt-items-list');
  if(list) list.innerHTML = window._clItems.map((item,i)=>`
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
      <span style="flex:1;font-size:12.5px">${i+1}. ${esc(item)}</span>
      <button type="button" class="btn btn-sm btn-danger" onclick="removeCLItem(${i})">✕</button>
    </div>`).join('');
}
function removeCLItem(i) {
  window._clItems.splice(i,1);
  const list = document.getElementById('clt-items-list');
  if(list) list.innerHTML = window._clItems.map((item,idx)=>`
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
      <span style="flex:1;font-size:12.5px">${idx+1}. ${esc(item)}</span>
      <button type="button" class="btn btn-sm btn-danger" onclick="removeCLItem(${idx})">✕</button>
    </div>`).join('');
}
function saveChecklistTemplate(id) {
  const title = document.getElementById('clt_title').value.trim();
  if (!title) { toast('Title required'); return; }
  const data = {id,title,category:document.getElementById('clt_cat').value,items:window._clItems||[]};
  const idx = DB.checklists.findIndex(x=>x.id===id);
  if(idx>=0) DB.checklists[idx]=data; else DB.checklists.push(data);
  saveDB(); closeModal('clTemplModal'); navigate('checklists'); toast('Template saved');
}
function openChecklistCompletion(templateId) {
  const templates = DB.checklists;
  const t = templateId ? templates.find(x=>x.id===templateId) : templates[0];
  if (!t && !templates.length) { toast('Create a checklist template first'); return; }
  const sel = t || templates[0];
  openModal('clComplModal','Complete Checklist',`
    <div class="grid g2">
      <div class="field"><label>Checklist</label>
        <select id="clc_tmpl" onchange="reloadChecklistItems()">${templates.map(x=>`<option value="${x.id}" ${x.id===sel.id?'selected':''}>${esc(x.title)}</option>`).join('')}</select>
      </div>
      <div class="field"><label>Date</label><input type="date" id="clc_date" value="${today()}"></div>
      <div class="field"><label class="req">Completed By</label><input type="text" id="clc_by"></div>
      <div class="field"><label>Area / Location</label>
        <select id="clc_area"><option value="">— Select —</option>${areaOptions('')}</select>
      </div>
    </div>
    <div id="clc-items" class="mt-8"></div>
    <div class="field mt-8"><label>Notes / Findings</label><textarea id="clc_notes"></textarea></div>
    <div class="field"><label>Upload Scanned Copy (optional)</label>
      <input type="file" id="clc_scan" accept=".pdf,.jpg,.jpeg,.png">
    </div>
  `,`<button class="btn" onclick="closeModal('clComplModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveChecklistResult()">Save Result</button>`,'700px');
  setTimeout(reloadChecklistItems, 50);
}
function reloadChecklistItems() {
  const tmplId = document.getElementById('clc_tmpl')?.value;
  const t = DB.checklists.find(x=>x.id===tmplId);
  const div = document.getElementById('clc-items');
  if (!div) return;
  if (!t||!t.items?.length) { div.innerHTML='<div class="text-muted small">No items in this template.</div>'; return; }
  div.innerHTML = `<div class="section-head">Checklist Items</div>
    ${t.items.map((item,i)=>`
      <div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid var(--line-soft)">
        <div style="flex:1;font-size:12.5px">${i+1}. ${esc(item)}</div>
        <label class="cb-row"><input type="radio" name="cl_item_${i}" value="yes"> <span style="color:var(--signal-green)">&#10003; OK</span></label>
        <label class="cb-row"><input type="radio" name="cl_item_${i}" value="no"> <span style="color:var(--signal-red)">&#10007; Fail</span></label>
        <label class="cb-row"><input type="radio" name="cl_item_${i}" value="na"> <span style="color:var(--slate)">N/A</span></label>
      </div>`).join('')}`;
}
function saveChecklistResult() {
  const tmplId = document.getElementById('clc_tmpl').value;
  const by = document.getElementById('clc_by').value.trim();
  if (!by) { toast('Completed By required'); return; }
  const t = DB.checklists.find(x=>x.id===tmplId);
  const responses = (t?.items||[]).map((item,i)=>{
    const sel = document.querySelector(`input[name="cl_item_${i}"]:checked`);
    return {item,response:sel?.value||'na'};
  });
  const yes = responses.filter(r=>r.response==='yes').length;
  const applicable = responses.filter(r=>r.response!=='na').length;
  const score = applicable>0 ? Math.round(yes/applicable*100) : null;
  const file = document.getElementById('clc_scan')?.files?.[0];
  function doSave(scanData, scanName) {
    DB.checklistResults.push({id:uid('clr'),templateId:tmplId,title:t?.title||'Checklist',
      date:document.getElementById('clc_date').value,completedBy:by,
      area:document.getElementById('clc_area').value,responses,score,
      notes:document.getElementById('clc_notes').value,
      scanData,scanName,uploadDate:today()});
    saveDB(); closeModal('clComplModal'); navigate('checklists'); toast('Checklist result saved');
  }
  if (file) {
    if(file.size>1.5*1024*1024&&!confirm(`File is ${(file.size/1024/1024).toFixed(1)} MB. Continue?`)) return;
    const r=new FileReader(); r.onload=ev=>doSave(ev.target.result,file.name); r.readAsDataURL(file);
  } else doSave(null,'');
}
function previewChecklistResult(id) {
  const r = DB.checklistResults.find(x=>x.id===id);
  const rows = (r.responses||[]).map(resp=>`<tr><td>${esc(resp.item)}</td><td style="color:${resp.response==='yes'?'#1A7A4A':resp.response==='no'?'#B5271E':'#888'}">${resp.response==='yes'?'✓ OK':resp.response==='no'?'✗ Fail':'N/A'}</td></tr>`).join('');
  previewDoc(`Checklist Result — ${r.title}`,
    `<div class="body-text"><strong>Date:</strong> ${fmtDate(r.date)} &nbsp; <strong>Completed By:</strong> ${r.completedBy} &nbsp; <strong>Area:</strong> ${r.area||'—'} &nbsp; <strong>Score:</strong> ${r.score!=null?r.score+'%':'—'}</div>
    <table><thead><tr><th>Item</th><th>Result</th></tr></thead><tbody>${rows}</tbody></table>
    ${r.notes?`<div class="body-text mt-8"><strong>Notes:</strong>\n${esc(r.notes)}</div>`:''}`,
    {'Score':r.score!=null?r.score+'%':'—','Signed scan':r.scanData?'Yes':'No'});
}
function downloadChecklistScan(id) {
  const r = DB.checklistResults.find(x=>x.id===id);
  if(!r?.scanData){toast('No scan stored');return;}
  const a=document.createElement('a'); a.href=r.scanData; a.download=r.scanName||'checklist_scan';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
}

/* ================================================================
   CUSTOM REGISTERS — user builds own registers with custom columns
   ================================================================ */
VIEWS.registers = function(el) {
  const regs = DB.setup.customRegisters || [];
  el.innerHTML = `
    <div class="view-head">
      <div><h2>Custom Registers</h2><div class="desc">Build your own registers with any columns you need</div></div>
      <div class="actions">
        <button class="btn btn-accent" onclick="openCustomRegEditor()">+ New Register</button>
      </div>
    </div>
    ${!regs.length?'<div class="info-box">No custom registers yet — create your first one by clicking &ldquo;+ New Register&rdquo;.</div>':''}
    <div style="display:flex;flex-wrap:wrap;gap:12px">
      ${regs.map(reg=>`
        <div class="card" style="width:280px">
          <div class="card-header">
            <h3>${esc(reg.name)}</h3>
            <div class="flex gap-8">
              <button class="btn btn-sm" onclick="openCustomRegView('${reg.id}')">Open</button>
              <button class="btn btn-sm btn-danger" onclick="deleteCustomReg('${reg.id}')">Del</button>
            </div>
          </div>
          <div class="card-pad small text-muted">
            ${(reg.columns||[]).length} columns &bull; ${(DB.customData[reg.id]||[]).length} records
          </div>
        </div>`).join('')}
    </div>`;
};
function openCustomRegEditor() {
  openModal('customRegDefModal','New Custom Register',`
    <div class="field"><label class="req">Register Name</label><input type="text" id="crn_name" placeholder="e.g. Chemical Inventory"></div>
    <div class="section-head mt-8">Columns</div>
    <div id="crn-cols"></div>
    <div class="flex gap-8 mt-8">
      <input type="text" id="crn_new_col" placeholder="Column name..." style="flex:1"
        onkeydown="if(event.key==='Enter'){event.preventDefault();addCRNCol();}">
      <button type="button" class="btn btn-accent" onclick="addCRNCol()">+ Add Column</button>
    </div>
  `,`<button class="btn" onclick="closeModal('customRegDefModal')">Cancel</button>
     <button class="btn btn-primary" onclick="saveCustomReg()">Create Register</button>`);
  window._crnCols=[];
}
function addCRNCol() {
  const input=document.getElementById('crn_new_col');
  const val=input?.value?.trim(); if(!val)return;
  window._crnCols=window._crnCols||[];
  window._crnCols.push(val); input.value='';
  const div=document.getElementById('crn-cols');
  if(div) div.innerHTML=window._crnCols.map((c,i)=>`<div style="display:flex;gap:8px;align-items:center;margin-bottom:5px"><span style="flex:1;font-size:12.5px">${esc(c)}</span><button type="button" class="btn btn-sm btn-danger" onclick="window._crnCols.splice(${i},1);addCRNCol()">✕</button></div>`).join('');
}
function saveCustomReg() {
  const name=document.getElementById('crn_name').value.trim();
  if(!name){toast('Register name required');return;}
  if(!(window._crnCols||[]).length){toast('Add at least one column');return;}
  const reg={id:uid('creg'),name,columns:window._crnCols};
  if(!DB.setup.customRegisters) DB.setup.customRegisters=[];
  DB.setup.customRegisters.push(reg);
  if(!DB.customData) DB.customData={};
  DB.customData[reg.id]=[];
  saveDB(); closeModal('customRegDefModal'); navigate('registers'); toast('Register created');
}
function deleteCustomReg(id) {
  if(!confirm('Delete this register and all its records?')) return;
  DB.setup.customRegisters=(DB.setup.customRegisters||[]).filter(r=>r.id!==id);
  if(DB.customData) delete DB.customData[id];
  saveDB(); navigate('registers'); toast('Register deleted');
}
function openCustomRegView(regId) {
  const reg = (DB.setup.customRegisters||[]).find(r=>r.id===regId);
  if (!reg) return;
  const records = DB.customData[regId] || [];
  const cols = reg.columns || [];
  openModal('customRegViewModal',reg.name,`
    <div class="flex-between mb-8">
      <div class="small text-muted">${records.length} record(s)</div>
      <div class="flex gap-8">
        <button class="btn btn-sm" onclick="exportCustomRegXLS('${regId}')">Export Excel</button>
        <button class="btn btn-sm btn-accent" onclick="openCustomRegRowEditor('${regId}')">+ Add Record</button>
      </div>
    </div>
    <div class="tbl-wrap"><table>
      <thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}<th></th></tr></thead>
      <tbody>
        ${records.map((row,i)=>`<tr>
          ${cols.map(c=>`<td>${esc(row[c]||'')}</td>`).join('')}
          <td><button class="btn btn-sm btn-danger" onclick="deleteCustomRegRow('${regId}',${i})">Del</button></td>
        </tr>`).join('') || `<tr class="empty-row"><td colspan="${cols.length+1}">No records yet</td></tr>`}
      </tbody>
    </table></div>
  `,`<button class="btn" onclick="closeModal('customRegViewModal')">Close</button>`,'800px');
}
function openCustomRegRowEditor(regId) {
  const reg = (DB.setup.customRegisters||[]).find(r=>r.id===regId);
  if (!reg) return;
  closeModal('customRegViewModal');
  openModal('customRegRowModal',`Add Record — ${reg.name}`,`
    ${(reg.columns||[]).map(c=>`<div class="field"><label>${esc(c)}</label><input type="text" data-col="${esc(c)}" class="crr-input"></div>`).join('')}
  `,`<button class="btn" onclick="openCustomRegView('${regId}')">Cancel</button>
     <button class="btn btn-primary" onclick="saveCustomRegRow('${regId}')">Add Record</button>`);
}
function saveCustomRegRow(regId) {
  const row={};
  document.querySelectorAll('.crr-input').forEach(input=>{ row[input.dataset.col]=input.value; });
  if(!DB.customData) DB.customData={};
  if(!DB.customData[regId]) DB.customData[regId]=[];
  DB.customData[regId].push(row);
  saveDB(); closeModal('customRegRowModal'); openCustomRegView(regId); toast('Record added');
}
function deleteCustomRegRow(regId, i) {
  if(!confirm('Delete this record?')) return;
  if(DB.customData&&DB.customData[regId]) DB.customData[regId].splice(i,1);
  saveDB(); openCustomRegView(regId); toast('Deleted');
}
function exportCustomRegXLS(regId) {
  const reg=(DB.setup.customRegisters||[]).find(r=>r.id===regId);
  const records=DB.customData[regId]||[];
  const cols=reg?.columns||[];
  exportXLS([cols,...records.map(row=>cols.map(c=>row[c]||''))],`${(reg?.name||'Register').replace(/[^a-z0-9]/gi,'_')}.xls`);
}
