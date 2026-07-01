/* ================================================================
   DASHBOARD — Rich KPI dashboard, auto-populated from all modules
   ================================================================ */

VIEWS.dashboard = function(el) {
  const s  = DB.setup;
  const now = new Date();

  /* ---- Aggregate stats ---- */
  const emp      = DB.employees.length;
  const activeP  = DB.permits.filter(p => p.status === 'Active').length;
  const openInc  = DB.incidents.filter(i => i.status === 'Open' || i.status === 'Under Investigation').length;
  const lti      = DB.incidents.filter(i => i.type === 'Lost Time Injury').length;
  const openNCR  = DB.ncrs.filter(n => n.status !== 'Closed').length;
  const openAudit= DB.audits.filter(a => a.status !== 'Closed' && a.status !== 'Complete').length;

  /* ---- YTD frequency rates ---- */
  const yearStats = (DB.monthlyStats||[]).filter(m => m.year === now.getFullYear());
  const ytdMH  = yearStats.reduce((a,m) => a + Number(m.manHours||0), 0);
  const ytdLTI = yearStats.reduce((a,m) => a + Number(m.lti||0), 0);
  const ytdMTC = yearStats.reduce((a,m) => a + Number(m.mtc||0), 0);
  const ytdDL  = yearStats.reduce((a,m) => a + Number(m.daysLost||0), 0);
  const ytdRates = ytdMH > 0 ? calcRates(ytdMH, ytdLTI, ytdMTC, 0, 0, ytdDL) : null;

  /* ---- Overdue counters ---- */
  function overdue(arr, dateKey) {
    return arr.filter(r => {
      const d = r[dateKey];
      return d && daysUntil(d) < 0 &&
        r.status !== 'Closed' && r.status !== 'Complete' && r.status !== 'Revoked' && r.status !== 'Expired';
    }).length;
  }
  function dueSoon(arr, dateKey) {
    return arr.filter(r => {
      const d = daysUntil(r[dateKey]);
      return d !== null && d >= 0 && d <= 30 &&
        r.status !== 'Closed' && r.status !== 'Complete' && r.status !== 'Revoked';
    }).length;
  }

  const overdueMap = {
    'Legal Register':      overdue(DB.legalRegister,   'nextReviewDate'),
    'Appointments':        overdue(DB.appointments,    'expiryDate'),
    'Risk Register':       overdue(DB.risks,           'reviewDate'),
    'Inspections':         overdue(DB.inspections,     'dueDate'),
    'NCRs':                openNCR,
    'Training Records':    overdue(DB.trainingRecords,  'expiryDate'),
    'Medical Records':     overdue(DB.medicalRecords,  'nextDue'),
    'Environmental':       overdue(DB.envMonitoring,   'nextDue'),
    'PPE Expiry':          overdue(DB.ppeItems,        'expiryDate'),
    'Documents':           overdue(DB.docRegister,     'reviewDate'),
    'Contractor Docs':     overdue(DB.contractorDocs,  'expiryDate'),
  };

  /* ---- Build alert list ---- */
  const alerts = [];
  const navMap = {
    'Legal Register':'legal','Appointments':'appointments','Risk Register':'risks',
    'Inspections':'inspections','NCRs':'ncrs','Training Records':'training',
    'Medical Records':'medical','Environmental':'environment','PPE Expiry':'ppe',
    'Documents':'documents','Contractor Docs':'contractors'
  };
  Object.entries(overdueMap).forEach(([label, count]) => {
    if (count > 0) alerts.push({ label, count, view: navMap[label], type:'red' });
  });
  if (openInc > 0)   alerts.push({ label:`${openInc} open incident(s) requiring action`, count:openInc, view:'incidents',   type:'red' });
  if (openAudit > 0) alerts.push({ label:`${openAudit} audit(s) pending close-out`,      count:openAudit, view:'audits',    type:'amber' });
  if (activeP > 0)   alerts.push({ label:`${activeP} active permit(s) to work`,           count:activeP, view:'permits',    type:'green' });

  /* Due soon warnings */
  [
    ['Training expiring soon', DB.trainingRecords, 'expiryDate', 'training'],
    ['Medical due soon',       DB.medicalRecords,  'nextDue',    'medical'],
    ['Appointments expiring',  DB.appointments,    'expiryDate', 'appointments'],
    ['Documents due for review',DB.docRegister,   'reviewDate', 'documents'],
  ].forEach(([label, arr, key, view]) => {
    const n = dueSoon(arr, key);
    if (n > 0) alerts.push({ label:`${n} ${label} within 30 days`, count:n, view, type:'amber' });
  });

  if (!s.setupDone) alerts.push({ label:'System setup not complete — enter your details in Setup', count:0, view:'setup', type:'grey' });

  /* ---- Reward last winner ---- */
  const lastReward = [...(DB.rewards||[])].sort((a,b)=>new Date(b.date)-new Date(a.date))[0];

  /* ---- Recent incidents for table ---- */
  const recentInc = [...DB.incidents].sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,5);

  /* ---- Active permits ---- */
  const activePermits = DB.permits.filter(p=>p.status==='Active').slice(0,4);

  el.innerHTML = `
    <div class="view-head">
      <div>
        <h2>${esc(s.systemName||'HSE Management System')}</h2>
        <div class="desc">${esc(s.company||'')}${s.company?' &mdash; ':''}<strong>${fmtDate(today())}</strong></div>
      </div>
      <div class="actions">
        <button class="btn" onclick="navigate('incidents');setTimeout(openIncidentEditor,40)">+ Log Incident</button>
        <button class="btn btn-accent" onclick="navigate('permits');setTimeout(openPermitEditor,40)">+ New Permit</button>
      </div>
    </div>

    <!-- KPI ROW 1 -->
    <div class="stats-row">
      <div class="stat-card">
        <div class="s-label">Personnel on Register</div>
        <div class="s-value">${emp}</div>
        <div class="s-sub">${DB.employees.filter(e=>e.status==='Active').length} active</div>
      </div>
      <div class="stat-card">
        <div class="s-label">Incidents YTD</div>
        <div class="s-value ${openInc>0?'text-red':''}">${DB.incidents.filter(i=>i.date&&i.date.startsWith(now.getFullYear()+'')).length}</div>
        <div class="s-sub">${lti} LTI &bull; ${openInc} open</div>
      </div>
      <div class="stat-card">
        <div class="s-label">Open NCRs</div>
        <div class="s-value ${openNCR>0?'text-red':''}">${openNCR}</div>
        <div class="s-sub">Corrective actions pending</div>
      </div>
      <div class="stat-card">
        <div class="s-label">Active Permits to Work</div>
        <div class="s-value ${activeP>0?'text-amber':''}">${activeP}</div>
        <div class="s-sub">Currently in progress</div>
      </div>
    </div>

    <!-- YTD FREQUENCY RATES -->
    ${ytdRates ? `
    <div class="rate-box mb-12">
      <div class="section-head">YTD Frequency Rates ${now.getFullYear()} &mdash; base 200 000 man-hours &mdash; ${Number(ytdMH).toLocaleString()} hrs worked</div>
      <div class="rate-grid">
        <div class="rate-item"><div class="r-label">LTIFR</div><div class="r-val ${ytdRates.LTIFR>0?'text-red':'text-green'}">${ytdRates.LTIFR}</div></div>
        <div class="rate-item"><div class="r-label">MTCFR</div><div class="r-val">${ytdRates.MTCFR}</div></div>
        <div class="rate-item"><div class="r-label">DART Rate</div><div class="r-val">${ytdRates.DARTFR}</div></div>
        <div class="rate-item"><div class="r-label">TRIFR</div><div class="r-val">${ytdRates.TRIFR}</div></div>
        <div class="rate-item"><div class="r-label">Severity Rate</div><div class="r-val">${ytdRates.SR}</div></div>
      </div>
    </div>` : `
    <div class="info-box mb-12">No monthly statistics captured yet &mdash;
      <a onclick="navigate('reports_monthly')" style="cursor:pointer">add monthly stats</a> to see YTD frequency rates on the dashboard.
    </div>`}

    <div class="grid g2" style="gap:16px">
      <!-- ALERTS -->
      <div class="card">
        <div class="card-header">
          <h3>Compliance Alerts</h3>
          <span class="small text-muted">${alerts.filter(a=>a.type==='red').length} critical</span>
        </div>
        <div class="card-pad" style="max-height:300px;overflow-y:auto">
          ${alerts.length ? alerts.map(a=>`
            <div class="db-alert ${a.type}" onclick="navigate('${a.view}')">
              <span class="da-icon">${a.type==='red'?'🔴':a.type==='amber'?'🟡':a.type==='green'?'🟢':'⚪'}</span>
              <span class="da-text">${esc(a.label)}</span>
              <span class="da-arrow">&#8594;</span>
            </div>`).join('') :
            '<div class="success-box">&#10003; No compliance alerts — everything on track.</div>'}
        </div>
      </div>

      <!-- QUICK ACTIONS -->
      <div class="card">
        <div class="card-header"><h3>Quick Navigation</h3></div>
        <div class="card-pad" style="display:flex;flex-wrap:wrap;gap:7px">
          ${[
            ['Risk Register','risks'],['Legal Register','legal'],['Appointments','appointments'],
            ['Incidents','incidents'],['Inspections','inspections'],['Permits','permits'],
            ['Audits','audits'],['NCRs','ncrs'],['Checklists','checklists'],
            ['PPE','ppe'],['Training','training'],['Medical','medical'],
            ['Inductions','inductions'],['Employees','employees'],['Rewards','rewards'],
            ['Environment','environment'],['Emergency','emergency'],['SHE Committee','shecommittee'],
            ['Contractors','contractors'],['Documents','documents'],['Uploads','uploads'],
            ['Registers','registers'],['Monthly Report','reports_monthly'],['Annual Report','reports_annual'],
          ].map(([l,v])=>`<button class="btn btn-sm" onclick="navigate('${v}')">${l}</button>`).join('')}
        </div>
      </div>
    </div>

    <!-- ACTIVE PERMITS + LAST REWARD -->
    <div class="grid g2 mt-16" style="gap:16px">
      <div class="card">
        <div class="card-header">
          <h3>Active Permits to Work</h3>
          <a onclick="navigate('permits')" style="cursor:pointer;font-size:12px;color:var(--signal-blue)">View all &#8594;</a>
        </div>
        ${activePermits.length ? `<div class="tbl-wrap"><table>
          <thead><tr><th>Type</th><th>Holder</th><th>Expires</th></tr></thead>
          <tbody>
            ${activePermits.map(p=>`<tr>
              <td>${esc(p.type)}</td><td>${esc(p.holder)}</td>
              <td>${duePill(p.expiryDate)}</td>
            </tr>`).join('')}
          </tbody>
        </table></div>` : '<div class="card-pad text-muted small">No active permits to work.</div>'}
      </div>

      <div class="card">
        <div class="card-header"><h3>HSE Rewards &amp; Recognition</h3>
          <a onclick="navigate('rewards')" style="cursor:pointer;font-size:12px;color:var(--signal-blue)">View all &#8594;</a>
        </div>
        <div class="card-pad">
          ${lastReward ? `
            <div class="reward-badge" style="margin-bottom:10px">⭐ Last Award: ${esc(lastReward.type)} &mdash; ${esc(lastReward.recipient)} &mdash; ${fmtDate(lastReward.date)}</div>` : ''}
          <div class="stats-row" style="grid-template-columns:1fr 1fr;gap:10px;margin:0">
            <div class="stat-card" style="padding:10px 12px">
              <div class="s-label">Total Awards</div>
              <div class="s-value" style="font-size:20px">${DB.rewards.length}</div>
            </div>
            <div class="stat-card" style="padding:10px 12px">
              <div class="s-label">Awards This Year</div>
              <div class="s-value" style="font-size:20px">${DB.rewards.filter(r=>r.date&&r.date.startsWith(now.getFullYear()+'')).length}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- RECENT INCIDENTS -->
    <div class="card mt-16">
      <div class="card-header">
        <h3>Recent Incidents</h3>
        <a onclick="navigate('incidents')" style="cursor:pointer;font-size:12px;color:var(--signal-blue)">View all &#8594;</a>
      </div>
      <div class="tbl-wrap"><table>
        <thead><tr><th>Date</th><th>Type</th><th>Person / Area</th><th>Severity</th><th>Status</th><th>Due</th></tr></thead>
        <tbody>
          ${recentInc.map(i=>`<tr onclick="navigate('incidents')" style="cursor:pointer">
            <td>${fmtDate(i.date)}</td><td>${esc(i.type)}</td>
            <td>${esc(i.person||i.area||'—')}</td>
            <td>${pill(i.severity)}</td><td>${pill(i.status)}</td>
            <td>${duePill(i.dueDate)}</td>
          </tr>`).join('') || '<tr class="empty-row"><td colspan="6">No incidents recorded</td></tr>'}
        </tbody>
      </table></div>
    </div>

    <!-- LTIFR TREND (last 6 months) -->
    ${buildLTIFRTrend()}
  `;
};

function buildLTIFRTrend() {
  const stats = [...(DB.monthlyStats||[])].sort((a,b)=>a.year-b.year||a.month-b.month).slice(-12);
  if (stats.length < 2) return '';
  const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const ltifrs = stats.map(s => ({
    label: MONTHS_SHORT[s.month-1] + ' ' + String(s.year).slice(2),
    val: calcRates(s.manHours,s.lti,s.mtc,0,0,0).LTIFR,
    lti: s.lti
  }));
  const maxVal = Math.max(...ltifrs.map(x=>x.val), 1);
  const bars = ltifrs.map(x => {
    const pct = Math.round((x.val / maxVal) * 68);
    const col = x.val > 0 ? 'var(--signal-red)' : 'var(--signal-green)';
    return `<div class="trend-bar-wrap">
      <div class="trend-val">${x.val}</div>
      <div class="trend-bar" style="height:${Math.max(pct,2)}px;background:${col}"></div>
      <div class="trend-label">${x.label}</div>
    </div>`;
  }).join('');
  return `<div class="card mt-16">
    <div class="card-header"><h3>LTIFR Trend — Last ${stats.length} Months</h3>
      <span class="small text-muted">&#9632; Red = LTI recorded &nbsp; &#9632; Green = Zero LTI</span>
    </div>
    <div class="card-pad">
      <div class="trend-bars">${bars}</div>
    </div>
  </div>`;
}
