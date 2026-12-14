import { $, all, reduced, motion } from './runtime.js'
import { tabs } from './cards.js'

function temporary(btn, done) {
  const initial = btn.textContent
  btn.disabled = true
  btn.textContent = done
  setTimeout(() => {
    btn.disabled = false
    btn.textContent = initial
  }, 1800)
}
function settings(card) {
  card.innerHTML = `<h3>General</h3><div></div><h3>Account</h3><div></div><small>Version 2.4.1 (8103)</small>`
  const sections = all('div', card)
  const names = [
    'Notifications',
    'Haptics',
    'Language',
    'Text size',
    'Family sharing',
    'Back up photos',
    'Sign out of all devices'
  ]
  const options = [
    true,
    false,
    ['English (UK)', 'Français', 'Português', 'Svenska'],
    ['Medium', 'Large', 'Small'],
    ['3 new', '4 people　❯'],
    true,
    null
  ]
  const icons = [
    '<path d="M3 12h10l-1-2V7a4 4 0 0 0-8 0v3zM7 14h2"/>',
    '<path d="M1 8h3l2-5 3 10 2-7 2 2h2"/>',
    '<circle cx="8" cy="8" r="6"/><ellipse cx="8" cy="8" rx="3" ry="6"/><path d="M2 8h12"/>',
    '<text x="1" y="12" fill="currentColor" stroke="none" font-size="11">Aa</text>',
    '<circle cx="6" cy="6" r="2.5"/><path d="M1 14c0-6 10-6 10 0M10 4q5 1 2 5M12 10l3 3"/>',
    '<path d="M4 12a3 3 0 0 1 0-6 4 4 0 0 1 8 0 3 3 0 1 1 0 6Z"/>',
    '<path d="M6 2H2v12h4M5 8h9m-4-4 4 4-4 4"/>'
  ]
  names.forEach((name, i) => {
    const option = options[i],
      button = document.createElement('button')
    button.innerHTML = `<i><svg viewBox="0 0 16 16">${icons[i]}</svg></i><b>${name}</b><span></span>`
    const value = $('span', button)
    if (typeof option === 'boolean') {
      button.setAttribute('role', 'switch')
      button.setAttribute('aria-checked', option)
      button.onclick = () => button.setAttribute('aria-checked', button.getAttribute('aria-checked') !== 'true')
    } else if (option) {
      let index = 0
      const draw = () => {
        value.textContent = option[index] + (i === 4 ? '' : '　❯')
      }
      draw()
      button.onclick = () => {
        index = (index + 1) % option.length
        draw()
      }
    } else {
      const label = $('b', button)
      let timer,
        step = 0
      button.onclick = () => {
        clearTimeout(timer)
        step = (step + 1) % 3
        label.textContent = [name, 'Tap again to sign out', 'Signed out ✓'][step]
        timer = setTimeout(
          () => {
            label.textContent = name
            step = 0
          },
          step === 1 ? 2400 : 1800
        )
      }
    }
    sections[i < 4 ? 0 : 1].append(button)
  })
}
function pricing(card) {
  const plans = [
    ['Free', 0, 0, 'One site and up to 10 people'],
    ['Team', 12, 10, 'Teams working across a few sites'],
    ['Business', 29, 24, 'Groups with HR and payroll']
  ]
  const features = [
    ['Locations', '1', '3', 'Unlimited'],
    ['Storage', '5 GB', '50 GB', 'Unlimited'],
    ['Rota drafts', '✓', '✓', '✓'],
    ['Swaps & cover', '–', '✓', '✓'],
    ['Payroll export', '–', '✓', '✓'],
    ['Single sign-on', '–', '–', '✓']
  ]
  card.innerHTML = `<div class="plans"><div>Billing<div class="seg"></div><small>Cancel any time</small></div>
    ${plans.map(([name, , , about], i) => `<div><b>${name}${i === 1 ? '<i>Most teams</i>' : ''}</b><p>€<strong></strong><small>/mo</small></p>${about}</div>`).join('')}</div>
    <div class="comparison">${features.map((row) => `<div>${row.map((t) => `<span>${t}</span>`).join('')}</div>`).join('')}
      <div><span>Euros, before VAT</span><button>Start free</button><button>Choose Team</button><button>Talk to us</button></div></div>`
  function render(year) {
    all('.plans strong', card).forEach((price, i) => {
      price.textContent = plans[i][year + 1]
    })
    $('.plans>div>small', card).textContent = year ? 'Pay once a year' : 'Cancel any time'
  }
  all('.comparison button', card).forEach((btn) => (btn.onclick = () => temporary(btn, 'Selected ✓')))
  tabs($('.seg', card), ['Monthly', 'Yearly'], render)
  render(0)
}
function profile(card) {
  card.innerHTML = `<div class="pfc-top"><img alt="" src="assets/profile-card-avatar-B-P9xyXf.jpg"><button data-auto>Follow</button></div>
    <div><h3>Zoë Åkesson-Müller</h3><small>@zoe.akesson</small><p>Illustrator in Malmö — maps, birds, coffee.<br><span>zoeakesson.studio</span></p></div>
    <div class="pfc-stats"><span>Followers<b>12,408</b></span><span>Following<b>947</b></span><span>Posts<b>386</b></span></div>`
  const btn = $('button', card)
  btn.onclick = () => {
    const following = btn.textContent === 'Follow'
    btn.textContent = following ? 'Following ⌄' : 'Follow'
    btn.setAttribute('aria-pressed', following)
    $('.pfc-stats b', card).textContent = following ? '12,409' : '12,408'
  }
}
function split(card) {
  card.innerHTML = `<div><small>Izakaya Komori · Fri</small><h3>Split ¥12,600<br><span></span> ways</h3></div><div class="spl-people"></div>
    <div class="spl-share"><div>Each pays<b></b></div><span></span></div><button class="action"></button>`
  const people = $('.spl-people', card),
    go = $('.action', card)
  function update() {
    const count = all('[aria-pressed=true]', people).length
    $('h3 span', card).textContent = ['', 'one', 'two', 'three', 'four', 'five', 'six'][count]
    $('.spl-share b', card).textContent = '¥' + (12600 / count).toLocaleString('en-US')
    $('.spl-share span', card).textContent = '1/' + count
    go.textContent = `Send ${count - 1} request${count === 2 ? '' : 's'}`
    go.disabled = count === 1
  }
  people.innerHTML = ['Me', 'HS', 'JD', 'TR', 'IØ', 'KŞ']
    .map((s, i) => (i ? `<button data-auto aria-pressed="${i < 4}">${s}</button>` : '<b aria-pressed="true">Me</b>'))
    .join('')
  all('button', people).forEach(
    (btn) =>
      (btn.onclick = () => {
        const on = btn.getAttribute('aria-pressed') === 'true'
        if (on && all('[aria-pressed=true]', people).length === 2) return
        btn.setAttribute('aria-pressed', !on)
        update()
      })
  )
  go.onclick = () => temporary(go, 'Sent ✓')
  update()
}
function poll(card) {
  card.innerHTML = `<p><b>T</b> Tomás asked Pizza Club</p><h3>Pineapple on pizza?</h3>
    <div>${['Yes, obviously!', 'Only with ham…', 'Absolutely not.'].map((t) => `<button data-auto><i></i>${t}<span></span></button>`).join('')}</div>
    <small>1,023 votes · 2h left</small>`
  const buttons = all('button', card)
  buttons.forEach(
    (btn) =>
      (btn.onclick = () => {
        const clear = btn.matches('.picked')
        buttons.forEach((el, i) => {
          el.classList.toggle('picked', !clear && el === btn)
          const percent = [62, 27, 11][i]
          el.style.setProperty('--value', clear ? '0%' : percent + '%')
          $('span', el).textContent = clear ? '' : percent + '%'
        })
        $('small', card).textContent = clear ? '1,023 votes · 2h left' : '1,024 votes · Tap again to undo'
      })
  )
}
function boarding(card) {
  const rows = [
    ['Flight', 'UA 1549'],
    ['Gate', 'B12'],
    ['Seat', '24F'],
    ['Boards', '6:05 PM'],
    ['Date', '12 Nov'],
    ['Zone', '2']
  ]
  card.innerHTML = `<button data-auto aria-label="Flip boarding pass"><span class="ticket">
    <span class="flight-head"><span>Your Boarding Pass <em>Economy</em></span>
    <span class="flight"><b>SFO<small>San Francisco</small></b><span>→<small>5 h 31 m</small></span><b>JFK<small>New York</small></b></span></span>
    <span class="flight-grid">${rows.map(([label, value]) => `<span>${label}<b>${value}</b></span>`).join('')}</span><span class="barcode"></span><span>Tap for QR</span></span>
    <span class="ticket back"><span>SCAN AT THE GATE<b>Gate B12 · Seat 24F</b></span><canvas width="116" height="116"></canvas><span>Inés Carvalho-Østergaard<small>PNR K7Q2LM</small></span></span></button>`
  const ctx = $('canvas', card).getContext('2d')
  let bit = 771
  for (let i = 0; i < 29; i++)
    for (let j = 0; j < 29; j++) {
      bit = (bit * 16807) % 2147483647
      if (bit % 2) ctx.fillRect(i * 4, j * 4, 4, 4)
    }
  for (const [x, y] of [
    [0, 0],
    [88, 0],
    [0, 88]
  ]) {
    ctx.clearRect(x - 4, y - 4, 36, 36)
    ctx.fillRect(x, y, 28, 28)
    ctx.clearRect(x + 4, y + 4, 20, 20)
    ctx.fillRect(x + 8, y + 8, 12, 12)
  }
  $('button', card).onclick = () => card.classList.toggle('flipped')
}
function pro(card) {
  card.innerHTML = `<div><h3>Go Pro.</h3><div class="seg"></div></div><div class="price"></div>
    <p>✓　No fees in 38 currencies†<br>✓　Shared pots for up to 12 friends&sect;<br>✓　A metal card that’s actually nice</p>
    <div><button class="action"></button><small class="legal"></small></div>`
  const action = $('.action', card)
  let timer
  function update(annual) {
    clearTimeout(timer)
    action.textContent = annual ? 'Start 7-day free trial' : 'Upgrade for $7.99/mo'
    $('.price', card).innerHTML =
      `<small>$</small>${annual ? '5.99' : '7.99'}<small>/mo*</small>${annual ? '<em>Save 25%</em>' : ''}`
    $('.legal', card).innerHTML =
      `*${annual ? 'Free for 7 days, then $71.88 a year.' : '$7.99 billed today, then monthly.'} † Fair use up to $5,000 a month. &sect; Friends need a free account. Pocketful® and Pocketful Pro™ © 2026 Pocketful Ltd.`
    action.onclick = () => {
      action.textContent = annual ? '✓ Trial started' : '✓ You’re on Pro'
      clearTimeout(timer)
      timer = setTimeout(() => update(annual), 2400)
    }
  }
  tabs($('.seg', card), ['Monthly', 'Yearly'], update, 1)
  update(1)
}
function departures(card) {
  const routes = [
    ['14:32', 'Malmö C', 'Kastrup, Hyllie', 'RE 4', '7A'],
    ['14:36', 'Århus H', 'Odense, Fredericia', 'IC 128', '5'],
    ['14:41', 'Göteborg', 'Malmö C, Halmstad', 'EC 382', '7B'],
    ['14:47', 'Hamburg Hbf', 'Odense, Padborg', 'ICE 73', '6'],
    ['14:52', 'Helsingør', 'Nørreport, Hellerup', 'RE 11', '2'],
    ['15:04', 'Zürich HB', 'Hamburg, Basel SBB', 'EN 471', '8'],
    ['15:10', 'Næstved', 'Køge, Haslev', 'RE 6', '3']
  ]
  card.innerHTML = `<header><div><small>Afgange · Departures</small>København H</div><time></time></header>
    <div class="dp-label"><span>Time</span><span>Destination</span><span>Train</span><span>Track</span><span>Status</span></div>
    ${routes.map(([at, city, via, train, platform]) => `<div><time>${at}</time><b>${city}<small>via ${via}</small></b><span class="train ${train.startsWith('RE') ? 'regional' : ''}">${train}</span><span>${platform}</span><em></em></div>`).join('')}`
  const start = performance.now(),
    cells = all('em', card)
  let second = -1
  motion(card, () => {
    const elapsed = Math.floor((performance.now() - start) / 1000)
    if (elapsed === second) return true
    second = elapsed
    $('header time', card).textContent = new Date((52187 + elapsed) * 1000).toISOString().slice(11, 19)
    const statuses = [
      elapsed % 60 > 16 ? 'Boarding' : 'On time',
      '+4 min',
      'On time',
      '+12 min',
      elapsed % 60 > 12 ? 'Cancelled' : 'On time',
      'On time',
      'On time'
    ]
    cells.forEach((el, i) => {
      const state = statuses[i]
      if (el.textContent === state) return
      el.textContent = state
      el.parentNode.classList.toggle('cancelled', state === 'Cancelled')
      el.style.color =
        state === 'Boarding'
          ? '#08dc9c'
          : state === 'Cancelled'
            ? '#ff694f'
            : state.startsWith('+')
              ? '#ffcf3c'
              : '#ddd'
      if (!reduced.matches)
        el.animate(
          [
            { opacity: 0, translate: '0 -4px' },
            { opacity: 1, translate: 'none' }
          ],
          240
        )
    })
    return !reduced.matches
  })
}
function shop(card) {
  const tones = [
    ['Rust', 48, '0deg', 1, 1, '#c4482c'],
    ['Moss', 54, '68deg', 0.6, 0.9, '#6f8a34'],
    ['Fjord', 64, '196deg', 0.9, 1, '#3d679f']
  ]
  let count = 1,
    current = 0,
    size = 'M',
    timer
  card.innerHTML = `<div class="si-art"><img src="assets/shop-item-crewneck-CV0X_hNg.jpg" alt="Patterned knit jumper, laid flat"><b></b><button aria-label="Save" aria-pressed="false">♥</button></div>
    <div class="si-meta"><header><b>Fjällbo Crewneck</b><span role="radiogroup" aria-label="Colour">${tones.map(([name, , , , , color]) => `<button data-auto role="radio" aria-label="${name}" style="background:${color}"></button>`).join('')}</span></header><small></small><p>★ 4.8 <span>(1,204)</span></p></div>
    <div class="seg"></div><div class="si-buy"><div><strong></strong> <s></s><span><button aria-label="One fewer">−</button><output>1</output><button aria-label="One more">+</button></span></div><button class="action">Add to bag</button></div>`
  const favorite = $('.si-art button', card),
    colors = all('.si-meta button', card),
    [less, more, add] = all('.si-buy button', card)
  function render() {
    const [name, price, hue, sat, val] = tones[current]
    $('.si-art img', card).style.filter = `hue-rotate(${hue}) saturate(${sat}) brightness(${val})`
    $('.si-art b', card).textContent = price === 64 ? 'New colour' : 'Save $' + (64 - price) * count
    $('.si-meta small', card).textContent = name + ' lambswool jacquard, a little roomy.'
    colors.forEach((btn, i) => btn.setAttribute('aria-checked', i === current))
    $('strong', card).textContent = '$' + price * count
    $('s', card).textContent = price === 64 ? '' : '$' + 64 * count
    $('output', card).textContent = count
    less.disabled = count === 1
    more.disabled = count === 9
  }
  favorite.onclick = () => favorite.setAttribute('aria-pressed', favorite.classList.toggle('negative'))
  colors.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        current = i
        render()
      })
  )
  tabs(
    $('.seg', card),
    ['XS', 'S', 'M', 'L', 'XL'],
    (i) => {
      size = ['XS', 'S', 'M', 'L', 'XL'][i]
    },
    2
  )
  less.onclick = () => {
    count--
    render()
  }
  more.onclick = () => {
    count++
    render()
  }
  add.onclick = () => {
    clearTimeout(timer)
    add.textContent = `✓ Added · ${tones[current][0]}, ${size}`
    timer = setTimeout(() => {
      add.textContent = 'Add to bag'
    }, 2000)
  }
  render()
}
function menu(card) {
  const actions = [
    'Cut',
    'Copy',
    'Copy properties',
    'Paste over selection',
    'Duplicate',
    'Group selection',
    'Show rulers',
    'Inspect element',
    'Move to page',
    'Delete'
  ]
  const keys = ['⌘X', '⌘C', '⌥⌘C', '⇧⌘V', '⌘D', '⌘G', '⇧R', '⌥⌘I', '❯', '⌫']
  const icons = ['✂', '❐', '▤', '↩', '⊞', '▣', '✓', '‹›', '⇥', '⌫']
  card.innerHTML = `<div>${actions.map((label, i) => `<button><i>${icons[i]}</i>${label}<span>${keys[i]}</span></button>`).join('')}</div><aside hidden></aside>`
  const note = $('aside', card),
    buttons = all('button', card)
  let timer,
    selected = 'Explorations'
  function submenu() {
    note.className = 'submenu'
    note.innerHTML = ['Cover', 'Explorations', 'Hand-off', 'Archive']
      .map((name) => `<button>${selected === name ? '✓ ' : ''}${name}</button>`)
      .join('')
    all('button', note).forEach(
      (btn) =>
        (btn.onclick = () => {
          selected = btn.textContent.replace('✓ ', '')
          note.hidden = true
        })
    )
  }
  buttons.forEach((button, i) => {
    function show() {
      clearTimeout(timer)
      note.style.top = Math.min(164, button.offsetTop) + 'px'
      note.className = ''
      if (i === 8) submenu()
      else note.textContent = i === 3 ? 'Nothing on the clipboard yet' : actions[i] + ' ✓'
      note.hidden = false
      timer = setTimeout(() => {
        note.hidden = true
      }, 2000)
    }
    if (i === 3 || i === 8) button.onpointerenter = show
    button.onclick = () => {
      if (i === 6) {
        $('i', button).textContent = $('i', button).textContent ? '' : '✓'
        return
      }
      show()
    }
  })
}
function watches(card) {
  const circles = ['#ed64dc', '#bbf347', '#76ceff']
    .map(
      (color, i) =>
        `<circle cx="110" cy="110" r="${94 - 17 * i}" stroke="${color}" pathLength="100" stroke-dasharray="${83 - i * 4} 100" />`
    )
    .join('')
  const rings = `<svg viewBox="0 0 220 220" fill="none" stroke-width="13" stroke-linecap="round">${circles}</svg>`
  const stats = '<p>18°　<span>6,204</span>　♥ 68</p>'
  const cities = [
    ['Lisboa', 'Europe/Lisbon'],
    ['New York', 'America/New_York'],
    ['Tōkyō', 'Asia/Tokyo']
  ]
  card.innerHTML = `<button><small></small><b></b>${stats}</button>
    <button class="digits">${'<span></span>'.repeat(4)}</button>
    <button class="rings">${rings}<b>480</b><small>KCAL</small></button>
    <button><small></small><b></b><span></span><small></small></button>
    <button class="compass">${rings}<small></small><b></b>${stats}</button>
    <button class="world"><small>WORLD</small>${cities.map(([city]) => `<span>${city}<b></b></span>`).join('')}</button>`
  const faces = all('button', card)
  faces.forEach((btn) => (btn.onclick = () => btn.classList.toggle('alt')))
  let minute = -1
  motion(card, (t) => {
    const d = new Date()
    if (minute !== d.getMinutes()) {
      minute = d.getMinutes()
      const clock = d.toTimeString().slice(0, 5)
      const day = d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }).replace(',', '')
      for (const i of [0, 3, 4]) $('small', faces[i]).textContent = day
      for (const i of [0, 4]) $('b', faces[i]).textContent = clock
      all('span', faces[1]).forEach((digit, i) => {
        digit.textContent = clock.replace(':', '')[i]
      })
      $('b', faces[3]).textContent = clock.slice(0, 2)
      $('span', faces[3]).textContent = clock.slice(3)
      all('b', faces[5]).forEach((time, i) => {
        time.textContent = d.toLocaleTimeString('en-GB', { timeZone: cities[i][1], hour: '2-digit', minute: '2-digit' })
      })
    }
    const weight = Math.round(500 + 400 * Math.sin(t * 1.5))
    $('b', faces[3]).style.fontWeight = weight
    $('span', faces[3]).style.fontWeight = 1000 - weight
    $('small:last-child', faces[3]).textContent = 'wght ' + weight
    return !reduced.matches
  })
}
export const extras = {
  'settings-list': settings,
  'pricing-table': pricing,
  'profile-card': profile,
  'split-bill': split,
  poll,
  'boarding-pass': boarding,
  'pricing-plan': pro,
  departures,
  'shop-item': shop,
  'context-menu': menu,
  'watch-faces': watches
}
