import { $, all, clamp, mix, reduced } from './runtime.js'
import { customers } from './customers.js'

const num = (n) => n.toLocaleString('en-US')
const money = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
function animate(el, duration = 320) {
  if (!reduced.matches)
    el.animate(
      [
        { translate: '0 .32em', opacity: 0.1 },
        { translate: 'none', opacity: 1 }
      ],
      { duration, easing: 'cubic-bezier(.19,1,.22,1)' }
    )
}
export function tabs(el, options, action, selected = 0) {
  el.innerHTML = options
    .map((label, i) => `<button data-auto aria-pressed="${i === selected}">${label}</button>`)
    .join('')
  const buttons = all('button', el)
  buttons.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        buttons.forEach((b, j) => b.setAttribute('aria-pressed', i === j))
        action(i)
      })
  )
}

// A common tangent at each sample keeps the line inside the range of its neighbours.
function curve(ys, left, right) {
  const step = (right - left) / (ys.length - 1)
  const slope = ys.slice(1).map((y, i) => y - ys[i])
  const tangents = ys.map((_, i) => {
    if (i === 0) return slope[0]
    if (i === slope.length) return slope.at(-1)
    const a = slope[i - 1],
      b = slope[i]
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  })
  let d = `M${left} ${ys[0]}`
  for (let i = 1; i < ys.length; i++) {
    const x = left + i * step
    d += `C${x - (2 * step) / 3} ${ys[i - 1] + tangents[i - 1] / 3} ${x - step / 3} ${ys[i] - tangents[i] / 3} ${x} ${ys[i]}`
  }
  return d
}
function series(duration, render) {
  let current, request
  return (target) => {
    cancelAnimationFrame(request)
    const start = performance.now(),
      from = current || target
    function frame(t) {
      const f = reduced.matches || from === target ? 1 : clamp((t - start) / duration)
      current = target.map((y, i) => mix(from[i], y, 1 - (1 - f) ** 4))
      render(current)
      if (f < 1) request = requestAnimationFrame(frame)
    }
    frame(start)
  }
}

export function wallet(card) {
  const history = [
    [
      15236.2, 15263, 15245.19, 15302.25, 15290.09, 15349.16, 15382.38, 15362.65, 15439.55, 15511.56, 15496, 15551.49,
      15600.45
    ],
    [
      15748.23, 15800.4, 15862.12, 15823.15, 15771.21, 15693.02, 15717.66, 15649.83, 15632.84, 15672.4, 15581.88,
      15612.65, 15600.45
    ],
    [
      14306.95, 14360.3, 14288.92, 14494.99, 14458.07, 14662.4, 14796.42, 14732.89, 15012.17, 14957.62, 15239.49,
      15455.3, 15600.45
    ],
    [
      10334.74, 10743.35, 10502.56, 11349.48, 11884.41, 11567.35, 12724.25, 13243.85, 12877.16, 14211.98, 14993.98,
      14667.47, 15600.45
    ]
  ]
  const accounts = [
    ['USD', '$', 1],
    ['GBP', '£', 0.79],
    ['EUR', '€', 0.92]
  ]
  let currency = 0,
    period = 0,
    point = null,
    heights
  card.innerHTML = `<div class="wbal-balance">
    <div class="wbal-head">Balance<button data-auto class="wbal-acct"></button></div>
    <p class="wbal-amount"></p><p class="wbal-line"></p></div>
    <div class="wbal-chart"><svg width="304" height="56" viewBox="0 0 304 56">
    <defs><linearGradient id="balance-shade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".16"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient>
    <clipPath id="past"><rect x="-8" y="-8" height="72"/></clipPath></defs>
    <path fill="url(#balance-shade)"/><g stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><path opacity=".25"/><path clip-path="url(#past)"/></g>
    <line y1="-4" y2="60" stroke="#aaa" stroke-dasharray="2 3"/><circle r="4" fill="currentColor" stroke="white" stroke-width="2"/></svg>
    <div class="seg wbal-seg"></div></div>
    <div class="wbal-actions">${['Send', 'Receive', 'Swap'].map((s, i) => `<button class="wbal-act"><b>${'↑↓↔'[i]}</b>${s}</button>`).join('')}</div>`
  const svg = $('.wbal-chart svg', card),
    chip = $('.wbal-acct', card),
    line = $('.wbal-line', card)
  function read() {
    const [, symbol, rate] = accounts[currency],
      data = history[period]
    const index = point ?? 12,
      x = 4 + (296 * index) / 12
    $('rect', svg).setAttribute('width', x + 8)
    $('circle', svg).setAttribute('cx', x)
    $('circle', svg).setAttribute('cy', heights[index])
    const marker = $('line', svg)
    marker.setAttribute('x1', x)
    marker.setAttribute('x2', x)
    marker.style.opacity = point === null ? 0 : 1
    if (point === null) {
      const delta = data.at(-1) - data[0],
        sign = delta >= 0 ? '+' : '−'
      line.textContent = `${sign}${symbol}${money(Math.abs(delta) * rate)} (${sign}${((100 * Math.abs(delta)) / data[0]).toFixed(1)}%) ${delta >= 0 ? '↗' : '↘'}`
      line.style.color = ''
    } else {
      const d = new Date(Date.now() - ((12 - point) / 12) * [1, 7, 30, 365][period] * 86400000)
      const options = [
        { hour: 'numeric' },
        { weekday: 'short', hour: 'numeric' },
        { month: 'short', day: 'numeric' },
        { year: 'numeric', month: 'short' }
      ]
      line.textContent = `${symbol}${money(data[point] * rate)} · ${point === 12 ? 'Now' : new Intl.DateTimeFormat('en-US', options[period]).format(d)}`
      line.style.color = '#18181a'
    }
  }
  const morph = series(600, (ys) => {
    heights = ys
    const path = curve(ys, 4, 300)
    all('path', svg).forEach((p, i) => p.setAttribute('d', path + (i === 0 ? 'L300 56H4Z' : '')))
    read()
  })
  function update() {
    const data = history[period],
      [code, symbol, rate] = accounts[currency]
    const [integer, cents] = money(data.at(-1) * rate).split('.')
    chip.innerHTML = `<span><i class="flag-${code}"></i>${code}</span>`
    $('.wbal-amount', card).innerHTML = `${symbol}${integer}<small>.${cents}</small>`
    card.style.setProperty('--tone', data.at(-1) >= data[0] ? 'var(--green)' : 'var(--red)')
    const min = Math.min(...data)
    morph(data.map((n) => 52 - (48 * (n - min)) / (Math.max(...data) - min)))
  }
  tabs($('.wbal-seg', card), ['1D', '1W', '1M', '1Y'], (i) => {
    period = i
    point = null
    update()
  })
  chip.onclick = () => {
    currency = (currency + 1) % 3
    update()
    animate(chip.firstChild)
    animate($('.wbal-amount', card))
  }
  svg.onpointermove = svg.onpointerdown = (e) => {
    const box = svg.getBoundingClientRect()
    point = Math.round(clamp((((e.clientX - box.left) / box.width) * 304 - 4) / 296) * 12)
    read()
  }
  svg.onpointerleave = () => {
    point = null
    read()
  }
  update()
}

export function customersTable(card) {
  let sort = 4,
    direction = -1,
    page = 1,
    selected = customers[2]
  const labels = ['Customer', 'Plan', 'Status', 'Date', 'Amount', 'Change']
  card.innerHTML = `<div class="dt-bar"><b>Customers</b><label>⌕ <input placeholder="Filter customers…" aria-label="Filter customers"><button class="dt-clear">✕</button></label><span></span></div>
  <div class="dt-body"><table><colgroup>${[200, 102, 106, 126, 100, 102].map((w) => `<col style="width:${w}px">`).join('')}</colgroup>
  <thead><tr>${labels.map((label) => `<th><button class="dt-sort" data-auto>${label}</button></th>`).join('')}</tr></thead><tbody></tbody></table></div>
  <div class="dt-foot"><span></span><nav class="dt-pages"></nav></div>`
  const filter = $('input', card),
    body = $('tbody', card),
    headers = all('th button', card)
  const clean = (s) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .replaceAll('ł', 'l')
      .replaceAll('ø', 'o')
      .replaceAll('ß', 'ss')
      .replaceAll('þ', 'th')
      .replaceAll('æ', 'ae')
  const field = (r) =>
    sort === 4
      ? Date.parse(r[4])
      : sort === 2
        ? ['Starter', 'Team', 'Business', 'Enterprise'].indexOf(r[2])
        : sort > 4
          ? parseFloat(r[sort].replace('−', '-').replace(/[^0-9.+-]/g, ''))
          : r[sort]
  function refresh() {
    const rows = customers.filter((row) => clean(row.slice(1, 4).join(' ')).includes(clean(filter.value.trim())))
    rows.sort(
      (a, b) =>
        direction * (typeof field(a) === 'string' ? field(a).localeCompare(field(b), 'en') : field(a) - field(b))
    )
    const count = Math.max(1, Math.ceil(rows.length / 8)),
      offset = (page - 1) * 8
    $('.dt-clear', card).hidden = !filter.value
    $('.dt-bar span', card).textContent = rows.length + ' of 148'
    headers.forEach((btn, i) => {
      btn.textContent = labels[i] + (i + 1 === sort ? (direction === 1 ? ' ↑' : ' ↓') : '')
    })
    const previous = new Map(all('tr', body).map((row) => [row.dataset.name, row.offsetTop]))
    body.replaceChildren()
    let delay = 0
    for (const [abbr, name, plan, state, date, amount, delta] of rows.slice(offset, offset + 8)) {
      const tr = body.insertRow()
      tr.innerHTML = `<td><i>${abbr}</i>${name}</td><td>${plan}</td><td><span data-state="${state}">● ${state}</span></td><td>${date}</td><td>${amount}</td><td class="${delta.includes('−') ? 'negative' : 'positive'}">${delta}</td>`
      tr.dataset.name = name
      tr.tabIndex = 0
      tr.classList.toggle('picked', selected?.[1] === name)
      tr.onclick = () => {
        selected = customers.find((row) => row[1] === name)
        all('tr', body).forEach((row) => row.classList.toggle('picked', row === tr))
      }
      tr.onkeydown = (e) => {
        if (['Enter', ' '].includes(e.key)) {
          e.preventDefault()
          tr.click()
        }
        if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
          e.preventDefault()
          const next = e.key === 'ArrowDown' ? tr.nextElementSibling : tr.previousElementSibling
          next?.focus()
        }
      }
      if (!reduced.matches) {
        if (previous.has(name))
          tr.animate([{ translate: `0 ${previous.get(name) - tr.offsetTop}px` }, { translate: 'none' }], 300)
        else tr.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 24 * delay++, fill: 'backwards' })
      }
    }
    if (!rows.length) body.innerHTML = '<tr><td colspan="6">No customers found</td></tr>'
    $('.dt-foot span', card).textContent =
      `Showing ${rows.length ? offset + 1 : 0}–${Math.min(rows.length, offset + 8)} of ${rows.length}`
    const pages = $('nav', card)
    pages.replaceChildren()
    const numbers =
      count <= 5
        ? Array.from({ length: count }, (_, i) => i + 1)
        : page < 4
          ? [1, 2, 3, '⋯', count]
          : page > count - 3
            ? [1, '⋯', count - 2, count - 1, count]
            : [1, '⋯', page, '⋯', count]
    for (const number of ['❮', ...numbers, '❯']) {
      const btn = document.createElement('button')
      btn.textContent = number
      btn.disabled = number === '⋯' || (number === '❮' && page === 1) || (number === '❯' && page === count)
      btn.setAttribute('aria-pressed', number === page)
      btn.onclick = () => {
        page = number === '❮' ? page - 1 : number === '❯' ? page + 1 : number
        refresh()
      }
      pages.append(btn)
    }
  }
  headers.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        direction = i + 1 === sort ? -direction : [0, 2].includes(i) ? 1 : -1
        sort = i + 1
        page = 1
        refresh()
      })
  )
  filter.oninput = () => {
    page = 1
    refresh()
  }
  $('.dt-clear', card).onclick = () => {
    filter.value = ''
    filter.oninput()
    filter.focus()
  }
  refresh()
}

export function keypad(card) {
  const names = [
    ['ÅL', 'Åsa Lindqvist'],
    ['TF', 'Tomás Ferreira'],
    ['ZO', 'Zoë Okafor']
  ]
  let to = 0,
    sum = '48',
    sent = false
  card.innerHTML = `<button data-auto class="skp-chip"></button><div class="skp-amount"><p></p><small>Balance €2,318.40</small></div>
    <div class="skp-keys">${[...'123456789.0⌫'].map((key) => `<button class="skp-key" data-auto>${key}</button>`).join('')}</div><button class="skp-go action"></button>`
  const chip = $('.skp-chip', card),
    figure = $('p', card),
    send = $('.skp-go', card)
  function display() {
    const [integer, decimal] = sum.split('.')
    const value = num(+integer) + (decimal === undefined ? '' : '.' + decimal)
    chip.innerHTML = `<b>${names[to][0]}</b>${names[to][1]} <span>⌄</span>`
    figure.innerHTML = `<span>€</span>${value}`
    figure.style.fontSize = (value.length > 7 ? 40 : value.length > 5 ? 56 : 80) + 'px'
    $('small', card).style.color = +sum > 2318.4 ? 'var(--red)' : ''
    send.disabled = sent || !+sum || +sum > 2318.4
    send.textContent = sent ? 'Sent €' + value + ' ✓' : 'Send €' + value
  }
  chip.onclick = () => {
    to = (to + 1) % names.length
    display()
    animate(chip)
  }
  function press(key) {
    if (sent) return
    const next = key === '⌫' ? sum.slice(0, -1) : key === '.' && !sum ? '0.' : (sum + key).replace(/^0(?=\d)/, '')
    if (!/^\d{0,5}(\.\d{0,2})?$/.test(next)) {
      if (!reduced.matches) figure.animate([{ translate: '-6px' }, { translate: '6px' }, { translate: '0' }], 180)
      return
    }
    sum = next
    display()
  }
  all('.skp-key', card).forEach((btn) => (btn.onclick = () => press(btn.textContent)))
  card.onkeydown = (e) => {
    if (/^[\d.,]$|^Backspace$/.test(e.key)) {
      e.preventDefault()
      press(e.key === 'Backspace' ? '⌫' : e.key.replace(',', '.'))
    }
  }
  send.onclick = () => {
    sent = true
    display()
    setTimeout(() => {
      sent = false
      sum = ''
      display()
    }, 1800)
  }
  display()
}

export function calendar(card) {
  const now = new Date(),
    today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let current = today
  const events = [
    [0, 'blue', ['Design crit with Saoirse', 'Type review with Mateus', 'Roadmap with Ingrid'], '9:30–10:15 AM'],
    [1, 'green', ['Dinner at Tasca do Zé', 'Pottery with Léa', 'Five-a-side at Hackney'], '7:00–9:30 PM'],
    [6, 'blue', ['1:1 with Björn', 'Kerning workshop', 'Show & tell'], '2:00–2:45 PM'],
    [10, 'green', ['Brunch with Chiara', 'Haircut at Åke’s', 'Climbing with Noor'], '11:00 AM–1:00 PM']
  ]
  function event(day) {
    const found = events.find(([slot]) => slot === ((day % 14) + 14) % 14)
    if (!found) return
    const [, color, titles, when] = found
    return { color, when, name: titles[((Math.floor(day / 14) % 3) + 3) % 3] }
  }
  card.innerHTML = `<header><b></b><button aria-label="Previous month">❮</button><button aria-label="Next month">❯</button></header>
    <div><div class="cal-week">${[...'SMTWTFS'].map((d) => `<span>${d}</span>`).join('')}</div><div class="cal-grid"></div></div><div class="cal-agenda"></div>`
  const days = $('.cal-grid', card)
  function show(date) {
    current = date
    const year = date.getFullYear(),
      month = date.getMonth(),
      start = new Date(year, month, 1).getDay()
    $('header b', card).innerHTML = date.toLocaleDateString('en-US', { month: 'long' }) + ` <span>${year}</span>`
    days.replaceChildren()
    const length = Math.ceil((start + new Date(year, month + 1, 0).getDate()) / 7) * 7
    for (let i = 0; i < length; i++) {
      const d = new Date(year, month, 1 - start + i)
      const btn = document.createElement('button')
      btn.textContent = d.getDate()
      btn.dataset.auto = ''
      btn.className = d.getMonth() === month ? 'cal-d' : 'cal-d out'
      if (d.getDay() % 6 === 0) btn.classList.add('weekend')
      const meeting = event(Math.round((d - today) / 86400000))
      if (meeting) btn.classList.add(meeting.color)
      btn.setAttribute('aria-pressed', +d === +current)
      if (+d === +today) btn.classList.add('today')
      btn.onclick = () => show(d)
      days.append(btn)
    }
    const agenda = $('.cal-agenda', card)
    agenda.replaceChildren()
    for (let day = Math.round((current - today) / 86400000); agenda.children.length < 2; day++) {
      const meeting = event(day)
      if (!meeting) continue
      const stamp =
        day === 0
          ? 'Today'
          : day === 1
            ? 'Tomorrow'
            : day === -1
              ? 'Yesterday'
              : new Date(+today + day * 86400000).toLocaleDateString('en-GB', {
                  month: 'short',
                  day: 'numeric',
                  weekday: 'short'
                })
      agenda.insertAdjacentHTML(
        'beforeend',
        `<p style="border-color:var(--${meeting.color})">${meeting.name}<small>${stamp} · ${meeting.when}</small></p>`
      )
    }
    animate(agenda)
  }
  all('header button', card).forEach(
    (btn, i) =>
      (btn.onclick = () => {
        show(new Date(current.getFullYear(), current.getMonth() + (i ? 1 : -1), 1))
        animate(days)
      })
  )
  show(today)
}

export function activity(card) {
  const steps = [6210, 11048, 3927, 7365, 9812, 5140, 8432],
    days = ['Friday', 'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Today']
  function hours(day) {
    const pattern =
      day === 1 || day === 2
        ? [0.4, 0.2, 0, 0, 0, 0, 0, 0.5, 2, 4, 6, 7, 6, 9, 12, 11, 6, 4, 5, 4, 3, 2, 1, 0.5]
        : [0.2, 0, 0, 0, 0, 0.3, 2, 5, 12, 6, 3, 3.5, 9, 4, 3, 3, 4, 11, 8, 6, 3, 2, 1.2, 0.5]
    let seed = 9301 + day * 7919
    const weights = pattern.map((n) => n && n * (0.7 + 0.6 * ((seed = (seed * 16807) % 2147483647) / 2147483647)))
    const total = weights.reduce((a, b) => a + b)
    const exact = weights.map((w) => (w * steps[day]) / total),
      rounded = exact.map(Math.floor)
    const residual = steps[day] - rounded.reduce((a, b) => a + b)
    exact
      .map((n, i) => i)
      .sort((a, b) => (exact[b] % 1) - (exact[a] % 1))
      .slice(0, residual)
      .forEach((i) => rounded[i]++)
    return rounded
  }
  let day = 6
  card.innerHTML =
    '<div class="seg ac-seg"></div><div class="ac-lead"></div><div class="ac-chart"></div><div class="ac-stats"></div>'
  function show(weekly) {
    const n = weekly ? steps.reduce((a, b) => a + b) : steps[day],
      goal = weekly ? 70000 : 10000,
      pct = Math.round((n / goal) * 100)
    const samples = weekly ? steps : hours(day),
      max = weekly ? 12000 : Math.max(...samples) * 1.15
    const desc = `${weekly ? '' : days[day] + ' · '}${pct}% of ${num(goal)}`
    $('.ac-lead', card).innerHTML =
      `<p>${num(n)} <span>steps</span></p><div><i style="width:${pct}%"></i></div><small>${desc}</small>`
    const area = $('.ac-chart', card)
    area.innerHTML = `<div class="ac-bars ${weekly ? 'weekly' : ''}">${samples.map((value, i) => `<button aria-label="${num(value)} steps"><i style="height:${(100 * value) / max}%;animation-delay:${i * (weekly ? 30 : 10)}ms"></i></button>`).join('')}</div>
      <div class="ac-axis">${(weekly ? days.map((d) => d[0]) : ['6:00', '12:00', '18:00']).map((t) => `<span>${t}</span>`).join('')}</div>`
    all('button', area).forEach(
      (button, i) =>
        (button.onclick = () => {
          if (weekly) {
            day = i
            $('.ac-seg button', card).click()
            return
          }
          button.classList.toggle('selected')
          all('button', area).forEach((b) => {
            if (b !== button) b.classList.remove('selected')
          })
          $('.ac-lead small', card).textContent = button.matches('.selected')
            ? `${days[day]}, ${i}:00–${i + 1}:00 · ${num(samples[i])} steps`
            : desc
        })
    )
    const minutes = Math.round(n / 180)
    $('.ac-stats', card).innerHTML =
      `<span>${(n * 0.000617).toFixed(1)}<small> km</small></span><span>${num(Math.round(n * 0.0458))}<small> kcal</small></span><span>${minutes > 59 ? Math.floor(minutes / 60) + 'h ' + (minutes % 60) : minutes}<small> min</small></span>`
  }
  tabs($('.ac-seg', card), ['Day', 'Week'], show)
  show(false)
}

export function traffic(card) {
  const date = (i) => new Date(Date.UTC(2026, 10, 8 - i))
  const label = (i) => date(i).toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' })
  let seed = 20261108
  function random() {
    seed = (seed + 0x6d2b79f5) | 0
    let x = Math.imul(seed ^ (seed >>> 15), seed | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
  const data = Array.from({ length: 180 }, (_, i) => {
    const weekday = date(179 - i).getUTCDay(),
      shift = [-900, 150, 500, 500, 150, 150, -900][weekday]
    const views = Math.round(3900 + i * 9 + shift + 900 * (random() - 0.5))
    return [views, Math.round(views * (0.023 + 0.006 * random())), views * (0.38 + 0.08 * random())]
  })
  function stats(rows) {
    const [views, signups, bounces] = [0, 1, 2].map((i) => rows.reduce((sum, row) => sum + row[i], 0))
    return [views, signups, signups / views, bounces / views]
  }
  card.innerHTML = `<header><b>Traffic</b><small></small><div class="seg kd-seg"></div></header><div class="kd-tiles"></div>
    <div class="kd-chart"><div><span>This period</span><span>Previous</span><small></small></div><aside hidden></aside>
    <svg viewBox="0 0 704 236" class="kd-svg">
      <defs><linearGradient id="visitors" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--blue)" stop-opacity=".16"/><stop offset="1" stop-color="var(--blue)" stop-opacity="0"/></linearGradient></defs>
      ${[0, 2, 4, 6, 8].map((n) => `<text x="2" y="${216 - n * 25.5}">${n ? n + 'K' : 0}</text><path stroke="#eee" d="M32 ${212 - n * 25.5}h672"/>`).join('')}
      <g class="kd-days"></g><path class="kd-area" fill="url(#visitors)"/><path class="kd-prev" fill="none" stroke="#aaa" stroke-width="1.5" stroke-dasharray="4 3"/><path class="kd-line" fill="none" stroke="var(--blue)" stroke-width="2"/><circle r="4" cx="688" fill="var(--blue)" stroke="white"/>
    </svg></div>`
  const svg = $('svg', card),
    tip = $('aside', card)
  const morph = series(520, (values) => {
    const current = curve(values.slice(0, 180), 48, 688),
      previous = curve(values.slice(180), 48, 688)
    $('.kd-area', svg).setAttribute('d', current + 'L688 212H48Z')
    $('.kd-line', svg).setAttribute('d', current)
    $('.kd-prev', svg).setAttribute('d', previous)
    $('circle', svg).setAttribute('cy', values[179])
  })
  function draw(index) {
    const days = [7, 30, 90][index],
      a = data.slice(-days),
      b = data.slice(-2 * days, -days),
      now = stats(a),
      before = stats(b)
    $('header small', card).textContent = `${label(days - 1)}–${label(0)} 2026, against the ${days} days before`
    $('.kd-tiles', card).innerHTML = ['Visitors', 'Sign-ups', 'Conversion', 'Bounce rate']
      .map((s, i) => {
        const delta = (now[i] / before[i] - 1) * 100
        return `<div>${s}<b>${i < 2 ? num(now[i]) : (now[i] * 100).toFixed(i === 2 ? 2 : 1) + '%'}</b><small class="${delta > 0 !== (i === 3) ? 'positive' : 'negative'}">${delta > 0 ? '+' : '−'}${Math.abs(delta).toFixed(1)}% ${delta > 0 ? '↗' : '↘'}</small></div>`
      })
      .join('')
    $('.kd-chart small', card).textContent =
      `Daily average ${num(Math.round(now[0] / days))} against ${num(Math.round(before[0] / days))}`
    const spacing = [1, 7, 14][index]
    $('.kd-days', card).innerHTML = a
      .map((_, i) =>
        (days - i - 1) % spacing
          ? ''
          : `<text x="${48 + (640 * i) / (days - 1)}" y="232" text-anchor="middle">${index === 0 ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i] : label(days - 1 - i)}</text>`
      )
      .join('')
    function sample(rows) {
      const ys = rows.map((r) => 212 - (r[0] * 204) / 8000)
      const d = ys.slice(1).map((y, i) => y - ys[i])
      const slopes = ys.map((_, i) =>
        i === 0
          ? d[0]
          : i === ys.length - 1
            ? d.at(-1)
            : d[i - 1] * d[i] <= 0
              ? 0
              : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])
      )
      return Array.from({ length: 180 }, (_, i) => {
        const position = (i * (ys.length - 1)) / 179
        const j = Math.min(ys.length - 2, Math.floor(position)),
          u = position - j
        const left = ys[j],
          right = ys[j + 1]
        return mix(left, right, u * u * (3 - 2 * u)) + u * (1 - u) * ((1 - u) * slopes[j] - u * slopes[j + 1])
      })
    }
    morph(sample(a).concat(sample(b)))
    svg.onpointermove = svg.onpointerdown = (e) => {
      const box = svg.getBoundingClientRect()
      const i = Math.round(clamp((((e.clientX - box.left) / box.width) * 704 - 48) / 640) * (days - 1))
      tip.hidden = false
      tip.style.left = clamp(48 + (i / (days - 1)) * 640, 54, 632) + 'px'
      tip.innerHTML = `${label(days - 1 - i)}<b>${num(a[i][0])}</b>${num(b[i][0])} before`
    }
    svg.onpointerleave = () => {
      tip.hidden = true
    }
  }
  tabs($('.kd-seg', card), ['7D', '30D', '90D'], draw)
  draw(0)
}
