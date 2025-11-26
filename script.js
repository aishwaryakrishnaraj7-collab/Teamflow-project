// teamflow script.js — navigation and interactions for Team Flow prototype
document.addEventListener('DOMContentLoaded', ()=>{
  const menuLinks = document.querySelectorAll('#main-menu a');
  const workspace = document.getElementById('workspace-content');
  const dashboardView = document.getElementById('dashboard-view');
  const cliqTabs = document.querySelectorAll('#cliq-tabs a');
  const cliqList = document.getElementById('cliq-list-content');
  const connectInput = document.getElementById('connect-input');
  const connectPostBtn = document.getElementById('connect-post');
  const connectFeed = document.getElementById('connect-feed');

  // Save original dashboard markup to restore later
  const dashboardHTML = dashboardView ? dashboardView.outerHTML : '';

  // Decide initial app (use active menu link if present) and remove original dashboard DOM
  const activeMenuLink = document.querySelector('#main-menu a.active') || document.querySelector('#main-menu a');
  const initialApp = activeMenuLink ? activeMenuLink.dataset.app : 'dashboard';
  if(dashboardView && dashboardView.parentNode){
    // remove the static dashboard content so app views render cleanly
    dashboardView.parentNode.removeChild(dashboardView);
  }

  // Simple localStorage-backed feed for Connect
  let feed = JSON.parse(localStorage.getItem('tf:feed') || '[]');
  function renderFeed(){
    if(connectFeed) connectFeed.innerHTML = feed.slice().reverse().map(f=>`<div class="card" style="margin-bottom:8px"><div><strong>${escapeHtml(f.user)}</strong> <small class="text-muted">${new Date(f.ts).toLocaleString()}</small></div><p style="margin-top:6px">${escapeHtml(f.text)}</p></div>`).join('');
  }
  renderFeed();

  if(connectPostBtn) connectPostBtn.addEventListener('click', ()=>{
    const text = connectInput.value.trim(); if(!text) return;
    feed.push({user:'You',text,ts:Date.now()});
    localStorage.setItem('tf:feed', JSON.stringify(feed));
    connectInput.value = '';
    renderFeed();
  });

  // Cliq tab switching
  cliqTabs.forEach(tab=>tab.addEventListener('click', e=>{
    e.preventDefault(); cliqTabs.forEach(t=>t.classList.remove('active')); tab.classList.add('active');
    const name = tab.getAttribute('data-tab');
    if(cliqList) cliqList.querySelectorAll('.cliq-item').forEach(item=>{
      item.style.display = item.getAttribute('data-tab-content')===name ? 'flex' : 'none';
    });
  }));

  // Meeting join buttons (delegate)
  workspace.addEventListener('click', e=>{
    if(e.target.classList.contains('join-btn')){
      alert('Joining meeting — (placeholder)');
    }
  });

  // Email preview: when clicking an email item on dashboard, open Mail app
  document.querySelectorAll('.email-item').forEach((el,i)=>{
    el.addEventListener('click', ()=>{
      const link = Array.from(menuLinks).find(a=>a.dataset.app==='mail');
      if(link) link.click();
      // after switching, highlight first mail
      setTimeout(()=>{
        const first = document.querySelector('.mail-list .p-4');
        if(first) first.click();
      }, 120);
    });
  });

  // App switcher — load simple simulated content per app (with per-app navigation/toolbars and selection controls)
  function loadSimulatedContent(app){
    if(app === 'dashboard'){
      // compose overview counts using saved dashboardHTML and localStorage
      const cliqCount = (JSON.parse(localStorage.getItem('tf:cliq') || '[]')).length;
      const feedCount = (JSON.parse(localStorage.getItem('tf:feed') || '[]')).length;
      const tmp = document.createElement('div'); tmp.innerHTML = dashboardHTML || '';
      const mailCount = (tmp.querySelectorAll ? tmp.querySelectorAll('.email-item').length : 0) || 0;
      const meetCount = (tmp.querySelectorAll ? tmp.querySelectorAll('.meeting-item').length : 0) || 0;
      const fileCount = (tmp.querySelectorAll ? tmp.querySelectorAll('.workdrive-card ul li').length : 0) || 0;
      const summaryHTML = `
        <div class="card">
          <h2 class="text-lg font-bold">Dashboard Overview</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-top:12px">
            <div class="card overview-card" data-app="cliq" style="cursor:pointer"><div class="text-sm text-muted">Cliq</div><div class="text-2xl font-bold">${cliqCount}</div><div class="text-xs text-muted">messages</div></div>
            <div class="card overview-card" data-app="mail" style="cursor:pointer"><div class="text-sm text-muted">Mail</div><div class="text-2xl font-bold">${mailCount}</div><div class="text-xs text-muted">inbox</div></div>
            <div class="card overview-card" data-app="meeting" style="cursor:pointer"><div class="text-sm text-muted">Meetings</div><div class="text-2xl font-bold">${meetCount}</div><div class="text-xs text-muted">today</div></div>
            <div class="card overview-card" data-app="workdrive" style="cursor:pointer"><div class="text-sm text-muted">WorkDrive</div><div class="text-2xl font-bold">${fileCount}</div><div class="text-xs text-muted">files</div></div>
            <div class="card overview-card" data-app="connect" style="cursor:pointer"><div class="text-sm text-muted">Connect</div><div class="text-2xl font-bold">${feedCount}</div><div class="text-xs text-muted">posts</div></div>
          </div>
        </div>
      `;
      workspace.innerHTML = summaryHTML + (dashboardHTML || '<div class="card"><em>No dashboard content available</em></div>');
      // attach quick-nav handlers
      document.querySelectorAll('.overview-card').forEach(c=> c.addEventListener('click', ()=> loadSimulatedContent(c.dataset.app)));
      return;
    }
    switch(app){
      case 'cliq':
        // Dedicated Cliq app: message list + composer + simple search
        workspace.innerHTML = `
          <div class="app-page tf-app tf-app--cliq tf-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
              <h1 class="text-xl font-bold">Cliq — Messages</h1>
              <div>
                <input id="cliq-search" placeholder="Search messages" style="padding:8px;border-radius:6px;border:1px solid #e6e9ef" />
                <button id="cliq-refresh" style="margin-left:8px" class="px-3 py-1 rounded-md">Refresh</button>
              </div>
            </div>
            <div id="cliq-messages" style="max-height:360px;overflow:auto;border-top:1px solid #f1f5f9;padding-top:10px">
              <!-- messages rendered here -->
            </div>
            <div style="margin-top:12px;display:flex;gap:8px;align-items:flex-start">
              <textarea id="cliq-input" rows="3" placeholder="Type a message..." style="flex:1;padding:10px;border-radius:8px;border:1px solid #e6e9ef"></textarea>
              <div style="display:flex;flex-direction:column;gap:8px"><button id="cliq-send" class="px-4 py-2 bg-blue-600 text-white rounded-md">Send</button><button id="cliq-clear" class="px-4 py-2 rounded-md">Clear</button></div>
            </div>
          </div>`;

        // load messages from localStorage or seed
        let cliqMessages = JSON.parse(localStorage.getItem('tf:cliq') || '[]');
        if(!cliqMessages.length){
          cliqMessages = [
            {user:'Priya',text:'Planning session at 10am tomorrow',ts:Date.now()-1000*60*60*24},
            {user:'Ravi',text:'Reviewed the Q3 report — looks good',ts:Date.now()-1000*60*60*5}
          ];
          localStorage.setItem('tf:cliq', JSON.stringify(cliqMessages));
        }

        function renderCliq(){
          const el = document.getElementById('cliq-messages');
          el.innerHTML = cliqMessages.map(m=>`<div style="padding:8px;border-bottom:1px solid #f1f5f9"><div style="font-size:13px;color:#6b7280">${escapeHtml(m.user)} • ${new Date(m.ts).toLocaleString()}</div><div style="margin-top:6px">${escapeHtml(m.text)}</div></div>`).join('');
        }
        renderCliq();

        document.getElementById('cliq-send').addEventListener('click', ()=>{
          const v = document.getElementById('cliq-input').value.trim(); if(!v) return;
          cliqMessages.push({user:'You',text:v,ts:Date.now()});
          localStorage.setItem('tf:cliq', JSON.stringify(cliqMessages));
          document.getElementById('cliq-input').value = '';
          renderCliq();
        });

        document.getElementById('cliq-clear').addEventListener('click', ()=>{ if(confirm('Clear all messages?')){ cliqMessages = []; localStorage.setItem('tf:cliq', JSON.stringify(cliqMessages)); renderCliq(); } });
        break;

      case 'mail':
        // Mail app with select checkboxes and toolbar actions
        workspace.innerHTML = `
          <div class="app-page mail-layout tf-app tf-app--mail tf-card">
            <div class="mail-sidebar card">
              <button class="bg-blue-600 text-white w-full py-2 rounded-md mb-6">Compose</button>
              <div class="mail-folder">Inbox (3)</div>
              <div class="mail-folder">Starred</div>
              <div class="mail-folder">Sent</div>
               <div class="mail-folder">All mail</div>
              <div class="mail-folder">Drafts</div>
              <div class="mail-folder">Spam</div>
            </div>
            <div class="mail-list card">
              <div style="display:flex;align-items:center;gap:8px;padding:8px;border-bottom:1px solid #f1f5f9">
                <input type="checkbox" id="mail-select-all" />
                <button id="mail-delete" class="px-3 py-1 rounded-md">Delete</button>
                <button id="mail-archive" class="px-3 py-1 rounded-md">Archive</button>
                <div style="margin-left:auto;color:#6b7280">3 messages</div>
              </div>
              <div id="mail-rows">
                <div class="p-4 border-b hover:bg-gray-50 cursor-pointer mail-row"><label><input class="mail-chk" type="checkbox" /> <strong>New Feature Rollout</strong></label><div class="text-xs text-muted">Hi Team, the new feature has been deployed...</div></div>
                <div class="p-4 border-b hover:bg-gray-50 cursor-pointer mail-row"><label><input class="mail-chk" type="checkbox" /> <strong>Security Team</strong></label><div class="text-xs text-muted">Action Required: Update your password...</div></div>
                <div class="p-4 border-b hover:bg-gray-50 cursor-pointer mail-row"><label><input class="mail-chk" type="checkbox" /> <strong>Suresh R.</strong></label><div class="text-xs text-muted">Can you review the attached spreadsheet?</div></div>
              </div>
            </div>
            <div class="mail-view card" id="mail-preview"><em>Select a message</em></div>
          </div>`;

        // toolbar actions
        document.getElementById('mail-select-all').addEventListener('change', (e)=>{
          document.querySelectorAll('.mail-chk').forEach(cb=>cb.checked = e.target.checked);
        });
        document.getElementById('mail-delete').addEventListener('click', ()=>{
          const rows = Array.from(document.querySelectorAll('.mail-row'));
          rows.forEach(row=>{ const cb = row.querySelector('.mail-chk'); if(cb && cb.checked) row.remove(); });
        });
        document.getElementById('mail-archive').addEventListener('click', ()=>{ alert('Archive selected (simulated)'); });

        // preview on row click
        document.querySelectorAll('.mail-row').forEach((row, idx)=>row.addEventListener('click', ()=>{
          const preview = document.getElementById('mail-preview');
          const title = row.querySelector('strong').textContent;
          preview.innerHTML = `<h2>${escapeHtml(title)}</h2><p class="text-muted">From: example@team</p><div style="margin-top:12px">Full message content for item ${idx+1}.</div>`;
        }));
        break;

      case 'meeting':
        // Meetings with RSVP checkbox per meeting
        workspace.innerHTML = `
          <div class="app-page tf-app tf-app--meeting tf-card">
            <h1 class="text-xl font-bold mb-4">Meeting Central</h1>
            <div class="card"><h3>Your Schedule Today</h3>
              <ul style="list-style:none;padding:0;margin:0">
                <li style="margin-bottom:8px;padding:8px;border:1px solid #f1f5f9;border-radius:8px"><label><input class="meet-chk" type="checkbox" /> <strong>10:00 AM: Sprint Review</strong> <small class="text-muted">• 45 min</small></label></li>
                <li style="margin-bottom:8px;padding:8px;border:1px solid #f1f5f9;border-radius:8px"><label><input class="meet-chk" type="checkbox" /> <strong>2:30 PM: Marketing Sync-up</strong> <small class="text-muted">• 1 hr</small></label></li>
              </ul>
            </div>
          </div>`;

        document.querySelectorAll('.meet-chk').forEach(cb=>cb.addEventListener('change', (e)=>{ if(e.target.checked) e.target.closest('li').style.background='#f0fff4'; else e.target.closest('li').style.background='transparent'; }));
        break;

      case 'sheet':
        workspace.innerHTML = `
          <div class="app-page tf-app tf-app--sheet tf-card"><h1 class="text-xl font-bold">Sheet — Quarterly Budget</h1><div style="margin-top:8px"><button id="sheet-filter" class="px-3 py-1 rounded-md tf-button">Filter</button> <button id="sheet-chart" class="px-3 py-1 rounded-md tf-button">Chart</button></div>
            <div style="margin-top:12px">
              <table style="width:100%;border-collapse:collapse">
                <thead><tr><th style="text-align:left;padding:8px;border-bottom:1px solid #eef6ff">Account</th><th style="text-align:right;padding:8px;border-bottom:1px solid #eef6ff">Q1</th><th style="text-align:right;padding:8px;border-bottom:1px solid #eef6ff">Q2</th><th style="text-align:right;padding:8px;border-bottom:1px solid #eef6ff">Q3</th></tr></thead>
                <tbody>
                  <tr><td style="padding:8px;border-bottom:1px solid #f3f7fb">Marketing</td><td style="padding:8px;border-bottom:1px solid #f3f7fb;text-align:right">12,000</td><td style="padding:8px;border-bottom:1px solid #f3f7fb;text-align:right">15,300</td><td style="padding:8px;border-bottom:1px solid #f3f7fb;text-align:right">13,800</td></tr>
                  <tr><td style="padding:8px;border-bottom:1px solid #f3f7fb">Engineering</td><td style="padding:8px;border-bottom:1px solid #f3f7fb;text-align:right">22,000</td><td style="padding:8px;border-bottom:1px solid #f3f7fb;text-align:right">19,500</td><td style="padding:8px;border-bottom:1px solid #f3f7fb;text-align:right">21,700</td></tr>
                  <tr><td style="padding:8px">Operations</td><td style="padding:8px;text-align:right">8,500</td><td style="padding:8px;text-align:right">9,200</td><td style="padding:8px;text-align:right">9,800</td></tr>
                </tbody>
              </table>
            </div>
          </div>`;
        break;

      case 'show':
        workspace.innerHTML = `
          <div class="app-page tf-app tf-app--show tf-card"><h1 class="text-xl font-bold">Show — Presentations</h1><div style="margin-top:8px"><button class="px-3 py-1 rounded-md tf-button">Present</button> <button class="px-3 py-1 rounded-md tf-button">Export</button></div>
            <div style="margin-top:12px;display:flex;gap:12px">
              <div style="width:260px">
                <ul style="list-style:none;padding:0;margin:0">
                  <li class="card" style="margin-bottom:8px;padding:10px"><strong>Slide 1</strong><div class="text-muted">Title slide</div></li>
                  <li class="card" style="margin-bottom:8px;padding:10px"><strong>Slide 2</strong><div class="text-muted">Project overview</div></li>
                  <li class="card" style="margin-bottom:8px;padding:10px"><strong>Slide 3</strong><div class="text-muted">Roadmap</div></li>
                </ul>
              </div>
              <div style="flex:1" class="card">
                <div style="padding:20px"><h3>Preview: Slide 2</h3><p class="text-muted">This slide contains the project overview, high-level goals, and KPIs. Replace this with your content when editing.</p></div>
              </div>
            </div>
          </div>`;
        break;

      case 'connect':
        workspace.innerHTML = `
          <div class="app-page card">
            <h1 class="text-xl font-bold">Connect — Team Feed</h1>
            <textarea id="connect-input-2" class="connect-post" rows="3" placeholder="Share an update..."></textarea>
            <div style="display:flex;justify-content:flex-end;margin-top:8px"><button id="connect-post-2" class="px-3 py-1 bg-purple-600 text-white rounded-md">Post</button></div>
            <div id="connect-feed-2" style="margin-top:12px"></div>
          </div>`;
        // wire posting
        const input2 = document.getElementById('connect-input-2');
        const btn2 = document.getElementById('connect-post-2');
        const feed2 = document.getElementById('connect-feed-2');
        feed2.innerHTML = feed.slice().reverse().map(f=>`<div class="card" style="margin-bottom:8px"><div><strong>${escapeHtml(f.user)}</strong> <small class="text-muted">${new Date(f.ts).toLocaleString()}</small></div><p style="margin-top:6px">${escapeHtml(f.text)}</p></div>`).join('');
        btn2.addEventListener('click', ()=>{ const v=input2.value.trim(); if(!v) return; feed.push({user:'You',text:v,ts:Date.now()}); localStorage.setItem('tf:feed',JSON.stringify(feed)); input2.value=''; feed2.innerHTML = feed.slice().reverse().map(f=>`<div class="card" style="margin-bottom:8px"><div><strong>${escapeHtml(f.user)}</strong> <small class="text-muted">${new Date(f.ts).toLocaleString()}</small></div><p style="margin-top:6px">${escapeHtml(f.text)}</p></div>`).join(''); });
        break;

      case 'workdrive':
        workspace.innerHTML = `
          <div class="app-page card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
              <h1 class="text-xl font-bold">WorkDrive — My Files</h1>
              <div><input id="drive-select-all" type="checkbox" /> <button id="drive-delete" class="px-3 py-1 rounded-md">Delete</button></div>
            </div>
            <div class="workdrive-grid" id="drive-grid">
              <div class="card"><label><input class="drive-chk" type="checkbox" /> <i class="i-pdf fa-file-pdf text-red-500"></i> <strong>Client-Proposal.pdf</strong><div class="text-muted">2.5MB</div></label></div>
              <div class="card"><label><input class="drive-chk" type="checkbox" /> <i class="i-xls fa-file-excel text-green-500"></i> <strong>Budget-Q4.xlsx</strong><div class="text-muted">500KB</div></label></div>
            </div>
          </div>`;
        document.getElementById('drive-select-all').addEventListener('change', (e)=>{ document.querySelectorAll('.drive-chk').forEach(cb=>cb.checked = e.target.checked); });
        document.getElementById('drive-delete').addEventListener('click', ()=>{ Array.from(document.querySelectorAll('.drive-chk')).forEach(cb=>{ if(cb.checked) cb.closest('.card').remove(); }); });
        break;

      default:
        workspace.innerHTML = `<div class="app-page card"><h1>Not found</h1></div>`;
    }
  }

  // Attach top-level menu click handlers
  menuLinks.forEach(link=>link.addEventListener('click', e=>{ e.preventDefault(); menuLinks.forEach(l=>l.classList.remove('active')); link.classList.add('active'); loadSimulatedContent(link.dataset.app); }));

  // Load the initial app view (prevents the static dashboard appearing when refreshing)
  if(typeof initialApp !== 'undefined'){
    loadSimulatedContent(initialApp);
  }

  // attach dashboard internal handlers (when restored)
  function attachDashboardHandlers(){
    // re-bind cliq tab listeners
    const tabs = document.querySelectorAll('#cliq-tabs a');
    const list = document.getElementById('cliq-list-content');
    if(tabs && list){
      tabs.forEach(t => {
        t.addEventListener('click', e => {
          e.preventDefault();
          tabs.forEach(x => x.classList.remove('active'));
          t.classList.add('active');
          const name = t.dataset.tab;
          list.querySelectorAll('.cliq-item').forEach(it => {
            it.style.display = (it.dataset.tabContent === name) ? 'flex' : 'none';
          });
        });
      });
    }

    // bind connect feed in dashboard
    const postBtn = document.getElementById('connect-post');
    const input = document.getElementById('connect-input');
    const feedEl = document.getElementById('connect-feed');
    if(postBtn && input && feedEl){
      postBtn.addEventListener('click', ()=>{
        const v = input.value.trim();
        if(!v) return;
        feed.push({user:'You',text:v,ts:Date.now()});
        localStorage.setItem('tf:feed', JSON.stringify(feed));
        input.value = '';
        feedEl.innerHTML = feed.slice().reverse().map(f=>`<div class="card" style="margin-bottom:8px"><div><strong>${escapeHtml(f.user)}</strong> <small class="text-muted">${new Date(f.ts).toLocaleString()}</small></div><p style="margin-top:6px">${escapeHtml(f.text)}</p></div>`).join('');
      });
      // render existing feed
      feedEl.innerHTML = feed.slice().reverse().map(f=>`<div class="card" style="margin-bottom:8px"><div><strong>${escapeHtml(f.user)}</strong> <small class="text-muted">${new Date(f.ts).toLocaleString()}</small></div><p style="margin-top:6px">${escapeHtml(f.text)}</p></div>`).join('');
    }
  }

  // small helper
  function escapeHtml(s){ return String(s).replace(/[&<>\"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":"&#39;"})[c]); }

  // initialize dashboard handlers
  attachDashboardHandlers();

});