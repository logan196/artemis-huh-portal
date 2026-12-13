
/* ---------- Gold Master #intro dismissal + scroll progress ---------- */
(function(){
  var intro = document.getElementById('intro');
  var prog = document.getElementById('progress');
  window.addEventListener('scroll', function(){
    if (!prog) return;
    var h = document.documentElement;
    var max = Math.max(1, h.scrollHeight - h.clientHeight);
    prog.style.width = (100 * h.scrollTop / max) + '%';
  }, { passive: true });

  if (!intro || !document.documentElement.classList.contains('intro-on')) return;
  var done = false;
  function dismiss() {
    if (done) return;
    done = true;
    intro.classList.add('out');
    document.documentElement.classList.remove('intro-on');
    try { sessionStorage.setItem('artemis_huh_intro', '1'); } catch(e) {}
    setTimeout(function(){ if (intro) intro.style.display = 'none'; }, 760);
  }
  var skip = document.getElementById('skip');
  if (skip) skip.addEventListener('click', dismiss);
  setTimeout(dismiss, 3150);
})();


/* ---------- Live Interactive Hero Centerpiece: Huh Two-Step Gating & Cross-Organ Morph Canvas ---------- */
(function(){
  const cv = document.getElementById('heroCanvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let D = null, mode = 'gating', nodes = [], hov = null, t0 = performance.now();

  function showTip(ev, h) {
    const t = document.getElementById('geneTip'); if (!t) return;
    t.innerHTML = h; t.style.display = 'block';
    const pad = 12;
    let x = ev.clientX + 14, y = ev.clientY + 14;
    if (x + t.offsetWidth + pad > window.innerWidth) x = Math.max(pad, ev.clientX - t.offsetWidth - 14);
    if (y + t.offsetHeight + pad > window.innerHeight) y = Math.max(pad, ev.clientY - t.offsetHeight - 14);
    t.style.left = x + 'px'; t.style.top = y + 'px';
  }
  function hideTip() { const t = document.getElementById('geneTip'); if (t) t.style.display = 'none'; }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = cv.getBoundingClientRect();
    cv.width = Math.max(260, Math.round(rect.width * dpr));
    cv.height = Math.max(200, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (D) buildTargets();
  }

  function buildTargets() {
    const W = cv.getBoundingClientRect().width, H = cv.getBoundingClientRect().height;
    const cap = document.getElementById('heroStageCap');
    if (mode === 'gating') {
      const cols = { 'CD36-LepR- DN': '#94a3b8', 'LepR-SP': '#fbbf24', 'CD36+LepR+ DP': '#f87171' };
      const xPos = { 'CD36-LepR- DN': W * 0.2, 'LepR-SP': W * 0.5, 'CD36+LepR+ DP': W * 0.8 };
      nodes = D.lepr_samples.map((s, i) => {
        const sc = s.ifng_score;
        const ty = H - 46 - ((sc + 0.45) / 0.95) * (H - 84);
        const jitter = ((i % 3) - 1) * 14;
        return { kind: 'sample', s, x: xPos[s.group] + jitter, y: ty, tx: xPos[s.group] + jitter, ty, col: cols[s.group], r: 7.5 };
      });
      if (cap) cap.innerHTML = '<strong>WT Tumor CD8+ Two-Step Gating:</strong> LepR-SP = 5.5% (p=0.528) → +CD36 locks in 94.5% (p=0.0041)';
    } else {
      const sub = D.explorer.filter(r => r.iec !== null);
      nodes = sub.map(r => {
        const tx = 44 + ((Math.max(-6, Math.min(9, r.iec)) + 6) / 15) * (W - 68);
        const ty = H - 38 - ((Math.max(-5, Math.min(7, r.c)) + 5) / 12) * (H - 64);
        const isShared = r.cat === 'Pan-organ shared (IEC+CD8)';
        return { kind: 'gene', r, x: tx, y: ty, tx, ty, col: isShared ? '#f87171' : 'rgba(148,163,184,0.45)', rSize: isShared ? 6.8 : 3.5, isShared };
      });
      if (cap) cap.innerHTML = '<strong>Cross-Organ Orthogonality (r=0.018):</strong> Coral = 21 shared hits led by Cd36 (+8.02 IEC / +3.82 CD8) & Apoc2';
    }
  }

  function frame(now) {
    const W = cv.getBoundingClientRect().width, H = cv.getBoundingClientRect().height;
    ctx.clearRect(0, 0, W, H);
    const pulse = ((now - t0) % 2200) / 2200;

    if (mode === 'gating') {
      // Three gate columns + animated flow line
      const xs = [W * 0.2, W * 0.5, W * 0.8];
      const means = [-0.210, -0.151, 0.247];
      const ys = means.map(sc => H - 46 - ((sc + 0.45) / 0.95) * (H - 84));
      const labels = ['DN (n=3)', 'LepR-SP (n=4)', 'CD36+LepR+ (n=5)'];
      const subs = ['Baseline', '+5.5% (NS)', '+94.5% Lock-In'];
      // Zero line
      const y0 = H - 46 - ((0 + 0.45) / 0.95) * (H - 84);
      ctx.strokeStyle = 'rgba(159,195,200,0.22)'; ctx.setLineDash([4,4]);
      ctx.beginPath(); ctx.moveTo(24, y0); ctx.lineTo(W - 20, y0); ctx.stroke(); ctx.setLineDash([]);
      // Connecting curve
      ctx.strokeStyle = '#4ecdc4'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(xs[0], ys[0]); ctx.lineTo(xs[1], ys[1]); ctx.lineTo(xs[2], ys[2]); ctx.stroke();
      // Flowing energy particles along Step 1 -> Step 2
      const seg = pulse < 0.35 ? 0 : 1;
      const frac = seg === 0 ? pulse / 0.35 : (pulse - 0.35) / 0.65;
      const px = xs[seg] + (xs[seg+1] - xs[seg]) * frac, py = ys[seg] + (ys[seg+1] - ys[seg]) * frac;
      ctx.save(); ctx.shadowColor = '#f87171'; ctx.shadowBlur = 12;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      // Labels
      ctx.textAlign = 'center';
      xs.forEach((x, i) => {
        ctx.fillStyle = '#e4eef0'; ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(labels[i], x, H - 22);
        ctx.fillStyle = i === 2 ? '#fca5a5' : '#8ab0b8'; ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(subs[i], x, H - 8);
      });
      ctx.textAlign = 'left';
      ctx.fillStyle = '#8ab0b8'; ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText('↑ 520-Gene IFN-γ-CyCLoPs Score (z)', 12, 16);

      nodes.forEach(n => {
        const isHov = hov === n;
        ctx.save(); ctx.shadowColor = n.col; ctx.shadowBlur = isHov ? 14 : 6;
        ctx.fillStyle = n.col; ctx.beginPath(); ctx.arc(n.x, n.y, isHov ? 9.5 : 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#0f242c'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
      });
    } else {
      // Zero crosshairs
      const zx = 44 + (6 / 15) * (W - 68), zy = H - 38 - (5 / 12) * (H - 64);
      ctx.strokeStyle = 'rgba(159,195,200,0.22)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(zx, 18); ctx.lineTo(zx, H - 28); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(30, zy); ctx.lineTo(W - 18, zy); ctx.stroke();
      ctx.fillStyle = '#8ab0b8'; ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText('↑ Tumor CD8+ IFN-γ LFC', 12, 15);
      ctx.fillText('Ileal IEC IL-17A LFC →', W - 150, H - 10);

      nodes.forEach(n => {
        const isHov = hov === n;
        ctx.save();
        if (n.isShared) { ctx.shadowColor = '#f87171'; ctx.shadowBlur = isHov ? 14 : 7; }
        ctx.fillStyle = n.col;
        ctx.beginPath(); ctx.arc(n.x, n.y, isHov ? 8.5 : n.rSize, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        if (n.isShared && ['Cd36','Apoc2','Pmp22','H2bc21'].includes(n.r.g)) {
          ctx.fillStyle = '#fecaca'; ctx.font = 'bold 10.5px "JetBrains Mono", monospace';
          ctx.fillText(n.r.g, n.x + 8, n.y + 3);
        }
      });
    }
    requestAnimationFrame(frame);
  }

  cv.addEventListener('mousemove', ev => {
    const r = cv.getBoundingClientRect();
    const mx = ev.clientX - r.left, my = ev.clientY - r.top;
    let best = null, bd = 16;
    nodes.forEach(n => { const d = Math.hypot(n.x - mx, n.y - my); if (d < bd) { bd = d; best = n; } });
    hov = best;
    if (best) {
      if (best.kind === 'sample') {
        const s = best.s;
        showTip(ev, `<div class="gt-name">${s.sample} (${s.group})</div>` +
          `<div>IFN-γ-CyCLoPs Score: <b>${s.ifng_score >= 0 ? '+' : ''}${s.ifng_score}</b></div>` +
          `<div>Cd36: ${s.Cd36} · Cd38: ${s.Cd38} · Gzmb: ${s.Gzmb}</div>`);
      } else {
        const g = best.r;
        showTip(ev, `<div class="gt-name">${g.g}</div><div>${g.cat}</div>` +
          `<div>Ileal IEC IL-17A: <b>${g.iec >= 0 ? '+' : ''}${g.iec}</b></div>` +
          `<div>Tumor CD8 IFN-γ: <b>${g.c >= 0 ? '+' : ''}${g.c}</b> · WT DP: ${g.dp >= 0 ? '+' : ''}${g.dp}</div>`);
      }
    } else hideTip();
  });
  cv.addEventListener('mouseleave', () => { hov = null; hideTip(); });

  fetch('data.json').then(r => r.json()).then(data => {
    D = data;
    resize();
    window.addEventListener('resize', resize);
    document.querySelectorAll('[data-hmode]').forEach(b => {
      b.addEventListener('click', () => {
        mode = b.dataset.hmode;
        document.querySelectorAll('[data-hmode]').forEach(x => x.classList.toggle('on', x === b));
        buildTargets();
      });
    });
    requestAnimationFrame(frame);
  });
})();

(function(){
  const PAL = {
    'Pan-organ shared (IEC+CD8)': '#c24130',
    'CD36-locked CyCLoPs': '#146b68',
    'LepR-early CyCLoPs': '#2563eb',
    'Reporter-only (unvalidated)': '#a97014',
    'Marker / context gene': '#94a3b8'
  };
  const cfgBase = { responsive: true, displayModeBar: false };
  const layoutBase = {
    paper_bgcolor: '#ffffff', plot_bgcolor: '#fbfaf6',
    font: { family: 'Plus Jakarta Sans, sans-serif', color: '#16202a', size: 12 },
    margin: { t: 26, r: 18, b: 54, l: 56 }
  };

  function showTip(ev, htmlStr) {
    const t = document.getElementById('geneTip');
    if (!t) return;
    t.innerHTML = htmlStr; t.style.display = 'block';
    const pad = 12;
    let x = ev.clientX + 14, y = ev.clientY + 14;
    if (x + t.offsetWidth + pad > window.innerWidth) x = Math.max(pad, ev.clientX - t.offsetWidth - 14);
    if (y + t.offsetHeight + pad > window.innerHeight) y = Math.max(pad, ev.clientY - t.offsetHeight - 14);
    t.style.left = x + 'px'; t.style.top = y + 'px';
  }
  function hideTip() { const t = document.getElementById('geneTip'); if (t) t.style.display = 'none'; }

  fetch('data.json').then(r => r.json()).then(D => {
    let stepView = 'wt';
    function drawStepChart() {
      if (stepView === 'wt') {
        const order = ['CD36-LepR- DN', 'LepR-SP', 'CD36+LepR+ DP'];
        const cols = ['#64748b', '#a97014', '#c24130'];
        const means = order.map(g => D.two_step_validation.lepr_group_mean_scores[g]);
        const barTrace = {
          name: 'Group mean', x: order, y: means, type: 'bar', width: 0.45,
          marker: { color: cols, opacity: 0.28, line: { color: cols, width: 2 } },
          hovertemplate: '<b>%{x}</b><br>Mean IFN-γ-CyCLoPs score: %{y:+.3f}<extra></extra>'
        };
        const ptX = [], ptY = [], ptTxt = [], ptCol = [];
        D.lepr_samples.forEach(s => {
          const idx = order.indexOf(s.group);
          ptX.push(s.group); ptY.push(s.ifng_score); ptCol.push(cols[idx]);
          ptTxt.push(`<b>${s.sample}</b> (${s.group})<br>IFN-γ-CyCLoPs score: ${s.ifng_score >= 0 ? '+' : ''}${s.ifng_score}<br>Cd36: ${s.Cd36} | Cd38: ${s.Cd38} | Gzmb: ${s.Gzmb}`);
        });
        Plotly.react('chartSteps', [barTrace, {
          name: 'Individual mice', x: ptX, y: ptY, text: ptTxt, hoverinfo: 'text',
          mode: 'markers', type: 'scatter',
          marker: { size: 11, color: ptCol, line: { width: 1.5, color: '#fff' } }
        }], {
          ...layoutBase, showlegend: false,
          yaxis: { title: '520-Gene IFN-γ-CyCLoPs Score (z)', zerolinecolor: '#16202a', gridcolor: '#eeeae0' },
          annotations: [
            { x: 'LepR-SP', y: 0.14, text: 'Step 1 (5.5%): p = 0.528 (NS)', showarrow: false, font: { size: 11, color: '#82540a' } },
            { x: 'CD36+LepR+ DP', y: 0.44, text: 'Step 2 (94.5%): p = 0.0041 vs SP', showarrow: false, font: { size: 11, color: '#9a2f22' } }
          ]
        }, cfgBase);
      } else {
        const order = ['mLN', 'Spleen', 'Tumor_TagBFP_SP (IFN-g-)', 'Tumor_DN (unlisted)', 'Tumor_DP (IFN-g+)'];
        const shortLabels = ['mLN (n=3)', 'Spleen (n=4)', 'Tumor BFP-SP (n=6)', 'Tumor DN unlisted (n=6)', 'Tumor DP IFN-γ+ (n=5)'];
        const cols = ['#64748b', '#64748b', '#146b68', '#a97014', '#c24130'];
        const means = order.map(g => D.two_step_validation.cd8_group_mean_scores[g]);
        const ptX = [], ptY = [], ptTxt = [], ptCol = [];
        D.cd8_samples.forEach(s => {
          const idx = order.indexOf(s.group);
          ptX.push(shortLabels[idx]); ptY.push(s.ifng_score); ptCol.push(cols[idx]);
          ptTxt.push(`<b>${s.sample}</b><br>${s.group}<br>Score: ${s.ifng_score >= 0 ? '+' : ''}${s.ifng_score}<br>Cd36: ${s.Cd36} | Lepr: ${s.Lepr}`);
        });
        Plotly.react('chartSteps', [
          {
            x: shortLabels, y: means, type: 'bar', width: 0.48,
            marker: { color: cols, opacity: 0.28, line: { color: cols, width: 2 } },
            hovertemplate: '<b>%{x}</b><br>Mean score: %{y:+.3f}<extra></extra>'
          },
          {
            x: ptX, y: ptY, text: ptTxt, hoverinfo: 'text', mode: 'markers', type: 'scatter',
            marker: { size: 10, color: ptCol, line: { width: 1.3, color: '#fff' } }
          }
        ], {
          ...layoutBase, showlegend: false,
          xaxis: { tickangle: -18 },
          yaxis: { title: '520-Gene IFN-γ-CyCLoPs Score (z)', zerolinecolor: '#16202a', gridcolor: '#eeeae0' },
          margin: { t: 24, r: 16, b: 86, l: 58 }
        }, cfgBase);
      }
    }
    drawStepChart();
    document.querySelectorAll('[data-stepview]').forEach(btn => {
      btn.addEventListener('click', () => {
        stepView = btn.dataset.stepview;
        document.querySelectorAll('[data-stepview]').forEach(b => b.classList.toggle('on', b === btn));
        drawStepChart();
      });
    });

    const mList = ['Cd36','Cd38','Nfkbiz','Lcn2','Havcr2','Gzmb','Ifng','Pdcd1','Lag3','Tigit','Tox','Tcf7'];
    const mMap = {}; D.markers.forEach(m => { mMap[m.gene] = m; });
    Plotly.react('chartMarkers', [
      { name: 'Step 1: LepR-SP vs DN', x: mList, y: mList.map(g => mMap[g] ? mMap[g].lepr_sp_dn : 0), type: 'bar', marker: { color: '#a97014' } },
      { name: 'Step 2: CD36+LepR+ DP vs LepR-SP', x: mList, y: mList.map(g => mMap[g] ? mMap[g].lepr_dp_sp : 0), type: 'bar', marker: { color: '#146b68' } },
      { name: 'Reporter: Tumor DP vs TagBFP-SP', x: mList, y: mList.map(g => mMap[g] ? mMap[g].cd8_lfc : 0), type: 'scatter', mode: 'markers', marker: { size: 10, color: '#c24130', symbol: 'diamond', line: { color: '#fff', width: 1.2 } } }
    ], {
      ...layoutBase, barmode: 'group',
      yaxis: { title: 'Log2 Fold-Change', zerolinecolor: '#16202a', gridcolor: '#eeeae0' },
      xaxis: { tickangle: -20 },
      legend: { orientation: 'h', y: -0.26, x: 0 },
      margin: { t: 18, r: 16, b: 88, l: 56 }
    }, cfgBase);

    const crossPts = D.explorer.filter(r => r.iec !== null);
    const sharedPts = crossPts.filter(r => r.cat === 'Pan-organ shared (IEC+CD8)');
    const otherPts  = crossPts.filter(r => r.cat !== 'Pan-organ shared (IEC+CD8)');
    Plotly.react('chartCross', [
      {
        name: 'Tissue/cytokine-specific genes', x: otherPts.map(r => r.iec), y: otherPts.map(r => r.c),
        text: otherPts.map(r => `<b>${r.g}</b><br>IEC IL-17A LFC: ${r.iec >= 0 ? '+' : ''}${r.iec}<br>CD8 IFN-γ LFC: ${r.c >= 0 ? '+' : ''}${r.c}`),
        hoverinfo: 'text', mode: 'markers', type: 'scatter',
        marker: { size: 7, color: '#94a3b8', opacity: 0.55 }
      },
      {
        name: 'Pan-organ shared (21 same-dir hits)', x: sharedPts.map(r => r.iec), y: sharedPts.map(r => r.c),
        text: sharedPts.map(r => `<b>${r.g}</b> (Pan-organ shared)<br>IEC IL-17A LFC: ${r.iec >= 0 ? '+' : ''}${r.iec}<br>CD8 IFN-γ LFC: ${r.c >= 0 ? '+' : ''}${r.c}<br>WT CD36+LepR+ DP: ${r.dp >= 0 ? '+' : ''}${r.dp}`),
        hoverinfo: 'text', mode: 'markers+text', type: 'scatter',
        textposition: 'top center',
        textfont: { size: 10.5, family: 'JetBrains Mono, monospace', color: '#9a2f22' },
        texttemplate: sharedPts.map(r => ['Cd36','Apoc2','Pmp22','H2bc21','Adamtsl5','Slc6a19'].includes(r.g) ? r.g : ''),
        marker: { size: 11, color: '#c24130', line: { width: 1.5, color: '#fff' } }
      }
    ], {
      ...layoutBase,
      xaxis: { title: 'Ileal IEC IL-17A-CyCLoPs (GFP-High vs Neg) log2FC', zerolinecolor: '#16202a', gridcolor: '#eeeae0' },
      yaxis: { title: 'Tumor CD8+ IFN-γ-CyCLoPs (DP vs BFP-SP) log2FC', zerolinecolor: '#16202a', gridcolor: '#eeeae0' },
      legend: { orientation: 'h', y: -0.25, x: 0 },
      margin: { t: 18, r: 18, b: 86, l: 58 }
    }, cfgBase);

    const cats = [...new Set(D.explorer.map(r => r.cat))];
    let activeCat = null, searchQ = '', sortBy = 'dp_abs';
    const pillWrap = document.getElementById('catPills');
    function renderPills() {
      if (!pillWrap.children.length) {
        cats.forEach(c => {
          const b = document.createElement('button');
          b.type = 'button';
          b.dataset.cat = c;
          b.textContent = c;
          b.addEventListener('click', () => { activeCat = (activeCat === c) ? null : c; renderPills(); renderExplorer(); });
          pillWrap.appendChild(b);
        });
      }
      [...pillWrap.children].forEach(b => {
        const c = b.dataset.cat;
        b.className = 'chip' + (activeCat === c ? ' on' : (activeCat ? ' dim' : ''));
      });
    }
    function filteredRows() {
      let rows = D.explorer.filter(r => (!activeCat || r.cat === activeCat) && (!searchQ || r.g.toLowerCase().includes(searchQ)));
      if (sortBy === 'dp_abs') rows.sort((a,b) => Math.abs(b.dp) - Math.abs(a.dp));
      else if (sortBy === 'c_abs') rows.sort((a,b) => Math.abs(b.c) - Math.abs(a.c));
      else if (sortBy === 's2_abs') rows.sort((a,b) => Math.abs(b.s2) - Math.abs(a.s2));
      else if (sortBy === 'cp') rows.sort((a,b) => a.cp - b.cp);
      return rows;
    }
    function renderExplorer() {
      const rows = filteredRows();
      const byCat = {};
      rows.forEach(r => {
        if (!byCat[r.cat]) byCat[r.cat] = { x: [], y: [], text: [] };
        byCat[r.cat].x.push(r.c); byCat[r.cat].y.push(r.dp);
        byCat[r.cat].text.push(
          `<b>${r.g}</b> (${r.cat})<br>IFN-γ Reporter LFC: ${r.c >= 0 ? '+' : ''}${r.c} (p=${r.cp})<br>` +
          `WT CD36+LepR+ DP vs DN: ${r.dp >= 0 ? '+' : ''}${r.dp}<br>` +
          `Step 1 (LepR-SP): ${r.sp >= 0 ? '+' : ''}${r.sp} | Step 2 (CD36): ${r.s2 >= 0 ? '+' : ''}${r.s2}` +
          (r.iec !== null ? `<br>Ileal IEC IL-17A LFC: ${r.iec >= 0 ? '+' : ''}${r.iec}` : '')
        );
      });
      Plotly.react('chartExplorer', Object.entries(byCat).map(([cat, g]) => ({
        name: cat, x: g.x, y: g.y, text: g.text, hoverinfo: 'text',
        mode: 'markers', type: 'scatter',
        marker: { size: cat === 'Marker / context gene' ? 7 : 10, color: PAL[cat] || '#64748b', opacity: 0.88, line: { width: 1, color: '#fff' } }
      })), {
        ...layoutBase,
        xaxis: { title: 'IFN-γ-CyCLoPs Reporter (DP vs BFP-SP) log2FC', zerolinecolor: '#16202a', gridcolor: '#eeeae0' },
        yaxis: { title: 'WT Tumor CD8 (CD36+LepR+ DP vs DN) log2FC', zerolinecolor: '#16202a', gridcolor: '#eeeae0' },
        legend: { orientation: 'h', y: -0.28, x: 0, font: { size: 11 } },
        margin: { t: 16, r: 16, b: 92, l: 58 }
      }, cfgBase);

      const tb = document.getElementById('geneTbody');
      tb.innerHTML = rows.slice(0, 80).map(r => `
        <tr data-g="${r.g}">
          <td class="mono"><strong>${r.g}</strong></td>
          <td>${r.cat}</td>
          <td class="mono ${r.c < 0 ? 'neg' : 'pos'}">${r.c >= 0 ? '+' : ''}${r.c.toFixed(2)}</td>
          <td class="mono">${r.sp >= 0 ? '+' : ''}${r.sp.toFixed(2)}</td>
          <td class="mono">${r.s2 >= 0 ? '+' : ''}${r.s2.toFixed(2)}</td>
          <td class="mono ${r.dp < 0 ? 'neg' : 'pos'}">${r.dp >= 0 ? '+' : ''}${r.dp.toFixed(2)}</td>
          <td class="mono">${r.iec === null ? '—' : (r.iec >= 0 ? '+' : '') + r.iec.toFixed(2)}</td>
        </tr>`).join('');
      tb.querySelectorAll('tr').forEach(tr => {
        const gObj = rows.find(x => x.g === tr.dataset.g);
        tr.addEventListener('mousemove', ev => showTip(ev,
          `<div class="gt-name">${gObj.g}</div><div>${gObj.cat}</div>` +
          `<div>Reporter DP vs B: <b>${gObj.c >= 0 ? '+' : ''}${gObj.c}</b></div>` +
          `<div>Step 1 (LepR-SP): ${gObj.sp} · Step 2 (+CD36): ${gObj.s2}</div>` +
          `<div>WT DP vs DN: <b>${gObj.dp >= 0 ? '+' : ''}${gObj.dp}</b></div>`
        ));
        tr.addEventListener('mouseleave', hideTip);
      });
      document.getElementById('explorerCount').textContent =
        `Showing ${Math.min(rows.length, 80)} of ${rows.length} matching genes (${D.explorer.length} curated from 44 libraries in GSE309768). Click any category pill to isolate or untoggle.`;
    }
    document.getElementById('geneSearch').addEventListener('input', e => { searchQ = e.target.value.trim().toLowerCase(); renderExplorer(); });
    document.getElementById('sortSel').addEventListener('change', e => { sortBy = e.target.value; renderExplorer(); });
    document.getElementById('resetExBtn').addEventListener('click', () => {
      activeCat = null; searchQ = ''; sortBy = 'dp_abs';
      document.getElementById('geneSearch').value = ''; document.getElementById('sortSel').value = 'dp_abs';
      renderPills(); renderExplorer();
    });
    renderPills(); renderExplorer();
  });
})();
