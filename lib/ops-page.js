// Page /ops. HTML autonome : le flux arrive en SSE, pas de build front.

export function opsPageHtml() {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex" />
  <title>Opt-ins · YoGyFace</title>
  <style>
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body { margin: 0; font: 15px/1.4 ui-sans-serif, system-ui, sans-serif; background: #f6f4f1; color: #1c1917; }
    header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px 24px; align-items: center; padding: 28px 28px 16px; }
    h1 { margin: 0; font-size: 22px; font-weight: 650; letter-spacing: -0.03em; }
    .sub { margin: 4px 0 0; color: #57534e; font-size: 13px; }
    .live { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #57534e; white-space: nowrap; flex: none; }
    .dot { width: 8px; height: 8px; border-radius: 99px; background: #16a34a; }
    .dot.off { background: #b91c1c; }
    .counts { display: flex; gap: 8px; padding: 0 28px 16px; }
    .counts b { font-variant-numeric: tabular-nums; }
    .pill { border: 1px solid #e7e5e4; background: #fff; border-radius: 999px; padding: 6px 12px; font-size: 13px; }
    .filters { display: flex; gap: 6px; padding: 0 28px 12px; }
    button { border: 1px solid transparent; background: transparent; border-radius: 999px; padding: 6px 12px; font: inherit; font-size: 13px; cursor: pointer; color: #44403c; }
    button.on { background: #1c1917; color: #fff; }
    ul { list-style: none; margin: 0; padding: 0 16px 32px; }
    li { display: grid; grid-template-columns: 72px 110px 1fr; gap: 12px; align-items: baseline; padding: 10px 12px; border-top: 1px solid #e7e5e4; }
    time { font-variant-numeric: tabular-nums; color: #78716c; font-size: 13px; }
    .ch { font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; color: #78716c; }
    .row { display: flex; gap: 8px; align-items: baseline; min-width: 0; }
    .mark { width: 8px; height: 8px; border-radius: 99px; flex: none; transform: translateY(1px); }
    .ok { background: #16a34a; }
    .bad { background: #b91c1c; }
    .wait { background: #d97706; }
    .title { font-weight: 600; }
    .detail { color: #57534e; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .empty { padding: 24px 28px; color: #78716c; }
    @media (max-width: 640px) {
      li { grid-template-columns: 64px 1fr; }
      .ch { display: none; }
    }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>Opt-ins</h1>
      <p class="sub">Formulaire, Airtable, ActiveCampaign. Les 200 derniers événements de ce serveur. L’e-mail est masqué.</p>
    </div>
    <div class="live"><span class="dot" id="dot"></span><span id="state">connexion…</span></div>
  </header>
  <div class="counts">
    <span class="pill">OK <b id="n-ok">0</b></span>
    <span class="pill">Échec <b id="n-bad">0</b></span>
    <span class="pill">Essai <b id="n-wait">0</b></span>
  </div>
  <div class="filters">
    <button class="on" data-f="tous">Tout</button>
    <button data-f="formulaire">Formulaire</button>
    <button data-f="airtable">Airtable</button>
    <button data-f="activecampaign">ActiveCampaign</button>
  </div>
  <p class="empty" id="empty">En attente d’un opt-in.</p>
  <ul id="list"></ul>
  <script>
    const rows = []
    let filter = 'tous'
    const list = document.getElementById('list')
    const empty = document.getElementById('empty')
    const dot = document.getElementById('dot')
    const state = document.getElementById('state')
    const labels = { formulaire: 'Formulaire', airtable: 'Airtable', activecampaign: 'ActiveCampaign' }

    function paint() {
      const shown = rows.filter((r) => filter === 'tous' || r.channel === filter)
      let ok = 0, bad = 0, wait = 0
      for (const r of rows) {
        if (r.ok === true) ok++
        else if (r.ok === false) bad++
        else wait++
      }
      document.getElementById('n-ok').textContent = ok
      document.getElementById('n-bad').textContent = bad
      document.getElementById('n-wait').textContent = wait
      empty.hidden = shown.length > 0
      list.innerHTML = shown.map((r) => {
        const cls = r.ok === true ? 'ok' : r.ok === false ? 'bad' : 'wait'
        const time = new Date(r.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        const detail = r.detail ? '<span class="detail">' + escapeHtml(r.detail) + '</span>' : ''
        return '<li><time>' + time + '</time><span class="ch">' + (labels[r.channel] || r.channel) + '</span><span class="row"><i class="mark ' + cls + '"></i><span class="title">' + escapeHtml(r.title) + '</span>' + detail + '</span></li>'
      }).join('')
    }

    function escapeHtml(s) {
      return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
    }

    function push(event) {
      if (rows.some((r) => r.id === event.id)) return
      rows.unshift(event)
      if (rows.length > 200) rows.length = 200
      paint()
    }

    document.querySelectorAll('.filters button').forEach((btn) => {
      btn.addEventListener('click', () => {
        filter = btn.dataset.f
        document.querySelectorAll('.filters button').forEach((b) => b.classList.toggle('on', b === btn))
        paint()
      })
    })

    function connect() {
      const es = new EventSource('/api/ops/stream')
      es.addEventListener('snapshot', (e) => {
        rows.length = 0
        for (const event of JSON.parse(e.data)) rows.push(event)
        paint()
      })
      es.onmessage = (e) => push(JSON.parse(e.data))
      es.onopen = () => { dot.classList.remove('off'); state.textContent = 'en direct' }
      es.onerror = () => { dot.classList.add('off'); state.textContent = 'reconnexion…' }
    }
    connect()
  </script>
</body>
</html>`
}
