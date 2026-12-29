'use strict';

document.documentElement.classList.add('js');
const menu = document.querySelector('.menubtn');
menu.addEventListener('click', () => {
  const open = document.getElementById('nav').classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
});

const format = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
const rub = value => format.format(value) + ' ₽';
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
  let config = (params.get('config') || '').slice(0, 360);
  if(params.get('assessment')==='1'){try{const data=JSON.parse(sessionStorage.getItem('sova-assessment')||'null');if(data?.service===selected)config=String(data.config||'').slice(0,360);sessionStorage.removeItem('sova-assessment');}catch{}}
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
    for (const [k,v] of Object.entries(sovaCampaign())) payload.set(k,v);
    payload.set('service', service.selectedOptions[0].textContent);
    submit.disabled = true;
    status.textContent = 'Отправляем заявку…';
    try {
      const result = await fetch(request.action, { method: 'POST', headers: { Accept: 'application/json' },
        body: payload, signal: AbortSignal.timeout(15000) });
      if (!result.ok) throw new Error('Form request failed');
      window.sovaGoal?.("sova_request_sent");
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

const sovaCampaignKeys=["utm_source","utm_medium","utm_campaign"];
function sovaAnalyticsConsent(){try{return localStorage.getItem("sova-analytics")==="yes"}catch{return false}}
function sovaCampaign(){
 if(!sovaAnalyticsConsent())return {};
 try{
  const fresh={},p=new URLSearchParams(location.search);
  const knownSources=["vk","tenchat","partner","yandex","google","telegram","max","business","email"];
  const knownMedia=["organic","social","referral","content","partner","email"];
  const source=p.get("utm_source"),medium=p.get("utm_medium"),campaign=p.get("utm_campaign");
  if(knownSources.includes(source))fresh.utm_source=source;
  if(knownMedia.includes(medium))fresh.utm_medium=medium;
  if(campaign&&/^sova_[a-z0-9_]{1,48}$/.test(campaign))fresh.utm_campaign=campaign;
  if(fresh.utm_source){sessionStorage.setItem("sova-campaign",JSON.stringify(fresh));return fresh}
  const prior=JSON.parse(sessionStorage.getItem("sova-campaign")||"{}");const safe={};if(knownSources.includes(prior.utm_source))safe.utm_source=prior.utm_source;if(knownMedia.includes(prior.utm_medium))safe.utm_medium=prior.utm_medium;if(/^sova_[a-z0-9_]{1,48}$/.test(prior.utm_campaign||""))safe.utm_campaign=prior.utm_campaign;return safe;
 }catch{return {}}
}
window.sovaGoal=function(name){
 if(!sovaAnalyticsConsent()||typeof window.ym!=="function")return;
 if(!["sova_request_sent","sova_messenger_click","sova_tool_result","sova_assessment_completed","sova_recruitment_offer_print"].includes(name))return;
 window.ym(111595701,"reachGoal",name);
};
document.addEventListener("click",event=>{
 const a=event.target.closest?.("a[href]");if(!a)return;
 try{const u=new URL(a.href,location.href);if(["max.ru","vk.ru","vk.com","t.me"].includes(u.hostname))window.sovaGoal("sova_messenger_click")}catch{}
});

const analytics = document.getElementById('analytics');
function initAnalytics() {
  window.ym = window.ym || function () { (window.ym.a ||= []).push(arguments); };
  window.ym.l = Date.now();
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://mc.yandex.ru/metrika/tag.js?id=111595701';
  window.ym(111595701, 'init', { webvisor: false, clickmap: false, trackLinks: false,
    accurateTrackBounce: true, url: location.origin + location.pathname + (Object.keys(sovaCampaign()).length ? "?" + new URLSearchParams(sovaCampaign()) : "") });
  document.head.append(script);
}
try {
  const consent = localStorage.getItem('sova-analytics') === 'yes';
  if (consent) {
    if(analytics)analytics.textContent = 'Отключить аналитику';
    initAnalytics();
  }
  analytics?.addEventListener('click', () => {
    localStorage.setItem('sova-analytics', consent ? 'no' : 'yes');
    if (consent) {
      sessionStorage.removeItem('sova-campaign');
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
  if(analytics)analytics.hidden = true;
}


const roleExplorer = document.getElementById('role-explorer');
if (roleExplorer) {
  const links = [...roleExplorer.querySelectorAll('.role-nav a')];
  const cards = [...roleExplorer.querySelectorAll('.role-card')];
  function selectRole(hash) {
    const target = cards.find(card => '#' + card.id === hash) || cards[0];
    cards.forEach(card => { card.hidden = card !== target; });
    links.forEach(link => {
      if (link.hash === '#' + target.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
  roleExplorer.querySelector('.role-nav').addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    event.preventDefault();
    history.replaceState(null, '', link.hash);
    selectRole(link.hash);
  });
  window.addEventListener('hashchange', () => selectRole(location.hash));
  selectRole(location.hash);
}

const quickDemo=document.getElementById('quick-demo');
if(quickDemo){
  const choices=quickDemo.querySelectorAll('[data-quick]');
  choices.forEach(choice=>choice.addEventListener('click',()=>{
    const paid=choice.dataset.quick==='paid';
    choices.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===choice)));
    document.getElementById('quick-profit').textContent=paid?'1 514 000 ₽':'1 064 000 ₽';
    document.getElementById('quick-bar').style.setProperty('--w',paid?'100%':'70.3%');
    const delta=document.getElementById('quick-delta');
    delta.textContent=paid?'+114 000 ₽ к плану':'−336 000 ₽ к плану';
    delta.classList.toggle('quick-positive',paid);
    document.getElementById('quick-detail').textContent=paid?'При согласованной доплате 450 000 ₽ дополнительные затраты покрыты.':'Компания оплачивает дополнительный объём из своей прибыли.';
  }));
}

const industryExplorer=document.getElementById('industry-explorer');
if(industryExplorer){
  const links=[...industryExplorer.querySelectorAll('.industry-catalog a')];
  const details=[...document.querySelectorAll('.industry-detail')];
  function chooseIndustry(hash,scroll=false){
    const selected=details.find(el=>'#'+el.id===hash)||details[0];
    details.forEach(el=>el.hidden=el!==selected);
    links.forEach(a=>{if(a.hash==='#'+selected.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
    if(scroll)selected.scrollIntoView({behavior:'auto',block:'start'});
  }
  industryExplorer.addEventListener('click',event=>{
    const a=event.target.closest('.industry-catalog a');
    if(!a||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();history.replaceState(null,'',a.hash);chooseIndustry(a.hash,true);
  });
  window.addEventListener('hashchange',()=>chooseIndustry(location.hash,true));
  chooseIndustry(location.hash,!!location.hash);
}

// Preserve links shared before the home page was condensed.
if(location.pathname==='/'&&(/^#role-(owner|project|staffing|hr|sales|supply|warehouse|production|logistics|finance)$/.test(location.hash)||['#role-explorer','#start-products'].includes(location.hash))){
  location.replace('/systems/'+location.hash);
}
