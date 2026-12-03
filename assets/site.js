'use strict';

document.documentElement.classList.add('js');
const menu = document.querySelector('.menubtn');
menu.addEventListener('click', () => {
  const open = document.getElementById('nav').classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
});

const format = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
const rub = value => format.format(value) + ' ₽';
const hours = value => format.format(value) + ' ч';
const percent = value => Number.isFinite(value) ? format.format(value) + '%' : '—';
const perHour = (cost, worked) => worked ? rub(cost / worked) : '—';

const scenes = {
  projects: ['Маржа снижается до закрытия проекта', 'План', '28%', 'Прогноз', '19%', 68, 'Проверьте перерасход часов и согласуйте дополнительные работы до следующего этапа.', '/demo/#economics', 'Открыть модель'],
  people: ['У команды есть резерв времени', 'Загрузка', '72%', 'Простой', '12%', 17, 'Уточните причину простоя, прежде чем расширять штат.', '/demo/#people', 'Открыть модель'],
  digital: ['Обращения теряются на этапе заявки', 'Визиты', '1 200', 'Заявки', '24', 2, 'Проверьте события формы и сравните доли обращений по источникам.', '/services/search/', 'Подробнее об аналитике']
};
const ownerBoard = document.getElementById('owner-board');
if (ownerBoard) {
  const buttons = ownerBoard.querySelectorAll('[data-scene]');
  for (const control of buttons) {
    control.addEventListener('click', () => {
      for (const item of buttons) item.setAttribute('aria-pressed', item === control);
      const [title, labelA, valueA, labelB, valueB, ratio, copy, url, action] = scenes[control.dataset.scene];
      document.getElementById('scene').innerHTML = `<h2>${title}</h2><div class="mini-chart" role="img" aria-label="${labelA} ${valueA}, ${labelB} ${valueB}"><div><span>${labelA}</span><i style="--bar:100%"></i><b>${valueA}</b></div><div><span>${labelB}</span><i style="--bar:${ratio}%"></i><b>${valueB}</b></div></div><p>${copy}</p>`;
      const follow = document.getElementById('scene-follow');
      follow.href = url;
      follow.textContent = action;
    });
  }
}

function people(input) {
  if (input.productive + input.idle > 100) return null;
  const cost = input.pay + input.overhead;
  const pool = input.team * input.hours;
  const productive = pool * input.productive / 100;
  const idle = pool * input.idle / 100;
  return { cost: rub(cost), pool: hours(pool), productiveHours: hours(productive),
    idleHours: hours(idle), supportHours: hours(pool - productive - idle),
    hourly: perHour(cost, productive), idleCost: pool ? rub(cost * input.idle / 100) : '—',
    payShare: percent(100 * input.pay / cost), chart: [productive, idle, pool - productive - idle] };
}

function economics(input) {
  const labor = input.hours * input.rate;
  const cost = labor + input.direct + input.indirect;
  const forecast = cost + input.remaining;
  const contribution = input.revenue - forecast;
  return { labor: rub(labor), cost: rub(cost), gross: rub(input.revenue - labor - input.direct), forecast: rub(forecast),
    deviation: rub(forecast - input.budget), contribution: rub(contribution),
    plannedMargin: percent(100 * (input.revenue - input.budget) / input.revenue),
    margin: percent(100 * contribution / input.revenue), chart: [input.budget, cost, forecast] };
}

for (const form of document.querySelectorAll('[data-model]')) {
  const staffing = form.dataset.model === 'people';
  const model = staffing ? people : economics;
  const chartFormat = staffing ? hours : rub;
  const bars = Array.from(form.querySelectorAll('.mini-chart div'));
  const update = () => {
    const valid = Array.from(form.elements).every(field => field.validity.valid);
    const input = Object.fromEntries(Array.from(new FormData(form), ([name, value]) => [name, Number(value)]));
    const data = valid ? model(input) : null;
    const chart = data?.chart ?? [0, 0, 0];
    const max = Math.max(1, ...chart);
    bars.forEach((bar, index) => {
      bar.querySelector('i').style.setProperty('--bar', (chart[index] * 100 / max) + '%');
      bar.querySelector('b').textContent = data ? chartFormat(chart[index]) : '—';
    });
    form.querySelector('.form-status').textContent = valid
      ? (data ? '' : 'Загрузка и простои в сумме должны составлять не более 100%.')
      : 'Введите целые числа в пределах, указанных для каждого поля.';
    for (const output of form.querySelectorAll('[data-output]')) {
      output.textContent = data ? data[output.dataset.output] : '—';
    }
  };
  form.addEventListener('input', update);
  form.addEventListener('submit', event => event.preventDefault());
  update();
}

for (const [selectId, rowsId, key] of [
  ['department', 'dashboard-rows', 'dept'], ['process-filter', 'process-rows', 'status']
]) {
  const select = document.getElementById(selectId);
  if (!select) continue;
  const filter = () => {
    for (const row of document.getElementById(rowsId).rows) {
      row.hidden = select.value !== 'all' && row.dataset[key] !== select.value;
    }
  };
  select.addEventListener('change', filter);
  filter();
}

const calculator = document.getElementById('digital-calc');
if (calculator) {
  const plans = [[15000, 3], [30000, 5], [55000, 10]];
  const additions = [['seo', 25000, 5, 'SEO-запуск'], ['brand', 20000, 7, 'Логотип и стиль'], ['copy', 10000, 2, 'Тексты']];
  const update = () => {
    const fields = calculator.elements;
    const base = Number(fields.base.value);
    let [price, days] = plans[base];
    const options = [];
    const costs = [[fields.base.selectedOptions[0].textContent, price]];
    for (const [name, amount, duration, label] of additions) {
      if (!fields[name].checked) continue;
      price += amount;
      days += duration;
      options.push(label);
      costs.push([label, amount]);
    }
    if (base === 2 && fields.seo.checked) days -= 1;
    if (fields.urgent.checked) {
      const normalPrice = price;
      price = Math.round(price * 1.3 / 1000) * 1000;
      costs.push(['Доплата за срочность', price - normalPrice]);
      days = Math.max(2, Math.round(days * 0.6));
    }
    const chart = calculator.querySelector('#calc-breakdown');
    chart.replaceChildren(...costs.map(([label, cost]) => {
      const row = document.createElement('div');
      row.className = 'vbar';
      const name = document.createElement('span');
      name.textContent = label;
      const value = document.createElement('strong');
      value.textContent = rub(cost);
      const track = document.createElement('div');
      track.className = 'vtrack';
      const bar = document.createElement('i');
      bar.style.setProperty('--value', (cost / price * 100) + '%');
      bar.style.setProperty('--tone', '#9b77a1');
      track.append(bar);
      row.append(name, value, track);
      return row;
    }));
    const estimate = rub(price) + ' · ' + days + ' дн.';
    calculator.querySelector('[data-output=price]').textContent = rub(price);
    calculator.querySelector('[data-output=days]').textContent = '≈ ' + days + ' дн.';
    const plan = base === 2 && fields.seo.checked ? 3 : base;
    const type = plan === 3 ? 'Лендинг + трафик' : fields.base.selectedOptions[0].textContent;
    const config = [type, options.join(', '), fields.urgent.checked ? 'Срочно' : '', estimate].filter(Boolean).join(' · ');
    document.getElementById('calc-send').href = '/contact/?' + new URLSearchParams({ digital: plan, config });
  };
  calculator.addEventListener('change', update);
  calculator.addEventListener('submit', event => event.preventDefault());
  update();
}

const request = document.getElementById('request');
if (request) {
  const params = new URLSearchParams(location.search);
  const selected = params.has('digital') ? 'digital-' + params.get('digital') : params.get('service');
  const service = document.getElementById('service');
  if (Array.from(service.options).some(option => option.value === selected)) service.value = selected;
  const config = (params.get('config') || '').slice(0, 360);
  request.elements.configuration.value = config;
  document.getElementById('request-config').textContent = config;
  service.addEventListener('change', () => {
    request.elements.configuration.value = '';
    document.getElementById('request-config').textContent = '';
  });
  request.addEventListener('submit', async event => {
    event.preventDefault();
    const status = request.querySelector('.form-status');
    const submit = request.querySelector('button');
    const payload = new FormData(request);
    payload.set('service', service.selectedOptions[0].textContent);
    submit.disabled = true;
    status.textContent = 'Отправляем заявку…';
    try {
      const result = await fetch(request.action, { method: 'POST', headers: { Accept: 'application/json' },
        body: payload, signal: AbortSignal.timeout(15000) });
      if (!result.ok) throw new Error('Form request failed');
      request.reset();
      document.getElementById('request-config').textContent = '';
      status.textContent = 'Заявка отправлена. Ответим по указанному контакту.';
    } catch {
      status.textContent = 'Не удалось отправить заявку. Данные остались в форме. Повторите попытку или напишите в MAX либо ВКонтакте.';
    } finally {
      submit.disabled = false;
    }
  });
}

const analytics = document.getElementById('analytics');
function initAnalytics() {
  window.ym = window.ym || function () { (window.ym.a ||= []).push(arguments); };
  window.ym.l = Date.now();
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://mc.yandex.ru/metrika/tag.js?id=111595701';
  window.ym(111595701, 'init', { webvisor: false, clickmap: false, trackLinks: false,
    accurateTrackBounce: true, url: location.origin + location.pathname });
  document.head.append(script);
}
try {
  const consent = localStorage.getItem('sova-analytics') === 'yes';
  if (consent) {
    analytics.textContent = 'Отключить аналитику';
    initAnalytics();
  }
  analytics.addEventListener('click', () => {
    localStorage.setItem('sova-analytics', consent ? 'no' : 'yes');
    if (consent) {
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.trim().split('=')[0];
        if (name.startsWith('_ym')) {
          document.cookie = name + '=; Max-Age=0; Path=/';
          document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname;
        }
      }
    }
    location.reload();
  });
} catch {
  analytics.hidden = true;
}
