'use strict';

(() => {
  const root = document.getElementById('business-simulator');
  if (!root) return;

  const initial = { revenue: 5000000, cost: 3600000, hours: 640, capacity: 720, wait: 0, paymentDays: 10, immediateShare: 0 };
  const advance = 2000000;
  const dailyCapacity = 36;
  const rate = 1300;
  const events = [
    {
      name: 'Дополнительные работы',
      source: 'Коммерческий запрос',
      title: 'Заказчик просит добавить ещё один участок работ',
      description: 'Потребуется 120 дополнительных часов и материалы на 180 000 ₽. Договор уже подписан. Клиент ждёт ответ.',
      data: [['Доп. трудозатраты', '120 ч'], ['Материалы', '180 000 ₽'], ['Стоимость доп. работ', '336 000 ₽']],
      choices: [
        { title: 'Согласовать допсоглашение', detail: 'Предложить цену 450 000 ₽. В сценарии заказчик принимает предложение.', effect: { revenue: 450000, cost: 120 * rate + 180000, hours: 120 }, feedback: 'Дополнительный объём добавлен в план и бюджет. Выручка увеличилась, но нужно проверить ресурс команды.' },
        { title: 'Выполнить за счёт действующего договора', detail: 'Включить весь дополнительный объём без изменения цены.', effect: { cost: 120 * rate + 180000, hours: 120 }, feedback: 'Клиент получает дополнительный объём, а его стоимость уменьшает прибыль проекта.' },
        { title: 'Сохранить первоначальный объём', detail: 'Согласовать, что новый участок будет отдельным заказом после сдачи.', effect: {}, feedback: 'Текущий проект остаётся в согласованных границах. Потенциальный отдельный заказ не включён в прогноз.' }
      ]
    },
    {
      name: 'Загрузка ресурсов',
      source: 'Календарь команды',
      title: 'Часть команды временно недоступна',
      description: 'Из календаря выпало 96 часов. Требуется решить, каким способом закрыть нехватку мощности до плановой даты сдачи.',
      data: [['Потерянная мощность', '96 ч'], ['Мощность после потери', '624 ч'], ['Рабочая мощность в день', '36 ч']],
      shock: { capacity: -96 },
      choices: [
        { title: 'Привлечь внешнего специалиста', detail: 'Восстановить 120 часов мощности, доплата подрядчику 120 000 ₽.', effect: { capacity: 120, cost: 120000 }, feedback: 'Мощность увеличилась. Подрядчик ускоряет выполнение, но требует дополнительного бюджета.' },
        { title: 'Организовать согласованную переработку', detail: 'Восстановить 96 часов мощности, дополнительные расходы 60 000 ₽.', effect: { capacity: 96, cost: 60000 }, feedback: 'Команда восстанавливает резерв времени. В расчёт включена доплата за переработку.' },
        { title: 'Пересогласовать срок', detail: 'Оставить текущую мощность. Срок увеличится при нехватке часов.', effect: {}, feedback: 'Дополнительных расходов на ресурс нет. Прогноз даты сдачи учитывает оставшийся дефицит мощности.' }
      ]
    },
    {
      name: 'Приёмка работ',
      source: 'Контрольная точка',
      title: 'Документация не проходит предварительную проверку',
      description: 'Выявлены несогласованные вводные и ошибки в комплекте документов. До сдачи нужно устранить замечания.',
      data: [['Риск', 'Возврат комплекта'], ['Ставка часа', '1 300 ₽'], ['Статус', 'Ждёт решения']],
      choices: [
        { title: 'Провести удалённую проверку и исправление', detail: 'Дополнительно 16 часов команды и 20 000 ₽ за экспертную проверку.', effect: { hours: 16, cost: 16 * rate + 20000 }, feedback: 'Замечания отработаны до сдачи. Расходы на исправление и проверку отражены в прогнозе.' },
        { title: 'Назначить повторный выезд', detail: '48 часов команды и 90 000 ₽ за дорогу и выезд.', effect: { hours: 48, cost: 48 * rate + 90000 }, feedback: 'Повторный выезд закрывает замечания. В прогноз добавлены трудозатраты и прямые расходы.' },
        { title: 'Дождаться уточнений заказчика', detail: 'Три рабочих дня ожидания и 24 часа на исправление.', effect: { hours: 24, cost: 24 * rate, wait: 3 }, feedback: 'Команда не выезжает повторно, но ожидание сдвигает сдачу.' }
      ]
    },
    {
      name: 'Оплата заказчиком',
      source: 'Финансовый контроль',
      title: 'Заказчик просит изменить условия оплаты',
      description: 'Аванс 2 000 000 ₽ уже получен. Остаток должен поступить после сдачи. Нужно выбрать вариант завершения расчётов.',
      data: [['Полученный аванс', '2 000 000 ₽'], ['Исходный срок оплаты', '10 дней после сдачи'], ['Статус', 'Переговоры']],
      choices: [
        { title: 'Разделить оставшийся платёж', detail: 'Половина остатка при приёмке, вторая половина через 15 дней.', effect: { paymentDays: 15, immediateShare: 0.5 }, feedback: 'Часть оставшихся денег поступит в день сдачи, окончательный расчёт — позже исходного срока.' },
        { title: 'Предоставить отсрочку', detail: 'Весь остаток через 30 дней после сдачи, цена не меняется.', effect: { paymentDays: 30, immediateShare: 0 }, feedback: 'Прибыль сохраняется, но окончательный расчёт откладывается на 30 дней после сдачи.' },
        { title: 'Предложить скидку за немедленную оплату', detail: 'Скидка 2% от остатка договора, оплата в день сдачи.', effect: state => ({ revenue: -Math.round((state.revenue - advance) * 0.02), paymentDays: 0, immediateShare: 1 }), feedback: 'Деньги поступают сразу после приёмки. Скидка уменьшает выручку и прибыль.' }
      ]
    }
  ];
  const money = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
  const decimals = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
  const fmt = n => money.format(n) + ' ₽';
  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n));
  const apply = (state, changes) => {
    const patch = typeof changes === 'function' ? changes(state) : changes;
    for (const [key, value] of Object.entries(patch || {})) {
      state[key] = key === 'paymentDays' || key === 'immediateShare' ? value : state[key] + value;
    }
  };
  const projects = [
    {id:'modern',name:'Модернизация участка',client:'Договор А',revenue:5000000,cost:3600000,hours:640,capacity:720,advance:2000000,days:20,paymentDays:10,stage:'Монтаж и приёмка'},
    {id:'service',name:'Сервис оборудования',client:'Договор Б',revenue:2400000,cost:1750000,hours:240,capacity:280,advance:1200000,days:15,paymentDays:10,stage:'Закрытие этапа'},
    {id:'design',name:'Проектирование линии',client:'Договор В',revenue:3200000,cost:2450000,hours:400,capacity:420,advance:1600000,days:25,paymentDays:15,stage:'Проектирование'}
  ];
  const initialDeals = [
    {id:'lead-a',name:'Комплект монтажных модулей',value:850000,stage:'КП отправлено',issue:'Ответа нет 8 рабочих дней',action:'Назначить повторный контакт'},
    {id:'lead-b',name:'Сервисный контракт',value:1200000,stage:'Обсуждение условий',issue:'Не выяснены сроки принятия решения',action:'Запланировать уточнение'}
  ];
  const sections = [
    ['owner','Кабинет собственника'],['projects','Проекты'],['people','Команда'],['staffing','Кадровый учёт'],['hr','HR и адаптация'],['sales','Продажи'],['supply','Снабжение'],['warehouse','Склад'],['production','Производство'],['logistics','Логистика'],['finance','Финансы'],['arnold','Арнольд'],['history','Журнал решений'],['integrations','Интеграции'],['security','Безопасность']
  ];
  const workspaces = ['projects','people','projects','finance'];
  const state = {view:'owner',project:'modern',decisions:{},pending:null,activeIssue:null,sales:{},serviceReady:false,designReady:false,history:[],imports:{},role:'owner',leave:null,employeeStage:0,orderStage:0,receivablePaid:false,supplierPaid:false,supplierDelay:0,supplierResolution:null,projectProgress:{modern:2,service:3,design:1,order:0},projectActual:{modern:{},service:{},design:{},order:{}}};
  const connectors = [
    {id:'accounting',name:'1С',type:'HTTP-сервисы / OData',scope:'Финансовые документы · чтение',sample:'Дополнительная подтверждённая затрата по договору Б: 85 000 ₽.'},
    {id:'crm',name:'Битрикс24',type:'REST API',scope:'CRM · чтение',sample:'Новое коммерческое предложение: профилактика оборудования · 650 000 ₽.'},
    {id:'other',name:'Другие системы',type:'REST API / CSV / XLSX',scope:'Доступность ресурсов · чтение',sample:'Дополнительное доступное время по договору А: 24 часа.'}
  ];
  const permissions = {
    owner: sections.map(([id])=>id),
    project: ['projects','people','arnold','security'],
    staffing: ['staffing','security'],
    hr: ['hr','security'],
    sales: ['sales','security'],
    supply: ['supply','security'],
    warehouse: ['warehouse','security'],
    production: ['production','security'],
    logistics: ['logistics','security'],
    finance: ['finance','security']
  };
  const allowed=view=>permissions[state.role].includes(view);
  const allDeals=()=>(state.imports.crm?[...initialDeals,{id:'lead-c',name:'Профилактика оборудования',value:650000,stage:'КП отправлено',issue:'Нужен следующий контакт',action:'Запланировать контакт'}]:initialDeals).filter(deal=>deal.id!=='lead-a'||state.orderStage===0);
  const employeeSteps=[
    {area:'hr',label:'Открыть заявку на подбор',done:'Заявка открыта',detail:'Вакансия инженера проекта согласована руководителем.'},
    {area:'hr',label:'Назначить интервью',done:'Интервью назначено',detail:'Кандидат А подтвердил участие.'},
    {area:'hr',label:'Зафиксировать согласованный оффер',done:'Оффер согласован',detail:'В учебном сценарии кандидат принял условия.'},
    {area:'hr',label:'Передать кандидата в кадры',done:'Передано в кадры',detail:'Кадровику поступают согласованные условия и дата выхода.'},
    {area:'staffing',label:'Оформить трудоустройство',done:'Трудоустройство оформлено',detail:'Учебный пакет документов проверен и оформлен.'},
    {area:'staffing',label:'Подтвердить выход на работу',done:'Сотрудник вышел',detail:'Факт выхода передан HR и руководителю.'},
    {area:'hr',label:'Передать план адаптации руководителю',done:'План адаптации передан',detail:'Наставник, доступы и первая задача подготовлены.'},
    {area:'people',label:'Подтвердить ввод в работу',done:'Сотрудник назначен на проект',detail:'Руководитель подтвердил доступность 40 часов в текущем периоде. Плановые расходы уже учтены.'}
  ];
  const orderSteps=[
    {area:'sales',label:'Зафиксировать подписанный договор',done:'Договор подписан',detail:'Комплект монтажных модулей · 12 шт. · 850 000 ₽.'},
    {area:'sales',label:'Передать спецификацию в исполнение',done:'Заказ передан',detail:'Согласованный объём и срок переданы руководителю проекта.'},
    {area:'projects',label:'Принять заказ и сформировать потребность',done:'Потребность сформирована',detail:'Заказ Д · требуется 12 заготовок.'},
    {area:'warehouse',label:'Зарезервировать остаток',done:'8 заготовок зарезервированы',detail:'Доступно 8 из 12. Сформирована потребность на 4 шт.'},
    {area:'supply',label:'Оформить закупку 4 заготовок',done:'Закупка оформлена',detail:'4 × 30 000 ₽ = 120 000 ₽. Затраты предусмотрены бюджетом заказа.'},
    {area:'warehouse',label:'Принять 4 заготовки на склад',done:'Комплект обеспечен',detail:'12 из 12 заготовок доступны и зарезервированы.'},
    {area:'warehouse',label:'Выдать 12 заготовок в производство',done:'Материалы выданы',detail:'Списание 12 заготовок со склада в незавершённое производство.'},
    {area:'production',label:'Запустить производственное задание',done:'Партия в работе',detail:'Производственный заказ на 12 модулей запущен.'},
    {area:'production',label:'Подтвердить выпуск и контроль качества',done:'12 модулей приняты качеством',detail:'Факт выпуска 12 шт. из 12 запланированных.'},
    {area:'warehouse',label:'Оприходовать готовую партию',done:'Готовая партия на складе',detail:'12 готовых модулей доступны для отгрузки.'},
    {area:'logistics',label:'Сформировать задание на перевозку',done:'Перевозка запланирована',detail:'Одна партия, 12 шт., адрес условного объекта.'},
    {area:'logistics',label:'Подтвердить доставку и передачу',done:'Заказ доставлен',detail:'Факт передачи 12 шт. подтверждён, документы поступили в финансы.'},
    {area:'finance',label:'Выставить счёт по принятому заказу',done:'Счёт выставлен',detail:'Договор Д · 850 000 ₽ к получению.'},
    {area:'finance',label:'Подтвердить поступление оплаты',done:'Оплата получена',detail:'Учебное поступление 850 000 ₽, задолженность по заказу закрыта.'}
  ];
  const areaLabel=area=>sections.find(section=>section[0]===area)?.[1]||area;
  function orderProgress(){
    const stage=state.orderStage;
    return stage>=14?5:stage>=12?4:stage>=9?3:stage>=7?2:stage>=3?1:0;
  }
  function effectiveSupplierDelay(){return state.supplierResolution==='expedite'?0:state.supplierDelay;}
  function orderProject(){
    const paid=state.orderStage===orderSteps.length,delay=effectiveSupplierDelay(),cost=620000+(state.supplierResolution==='expedite'?30000:0);
    return {id:'order',name:'Комплект монтажных модулей',client:'Договор Д',revenue:850000,cost,profit:850000-cost,margin:(850000-cost)/850000*100,hours:160,capacity:180,gap:0,advance:0,received:paid?850000:0,receipt:paid?0:850000,days:15+delay,paymentDays:0,settlement:15+delay,stage:orderProgress()===5?'Завершён':'Заказ в исполнении'};
  }
  function flowInfo(steps,stage,type){
    const blocked=type==='order'&&stage===5&&state.supplierDelay>0&&!state.supplierResolution;
    const current=blocked?{area:'supply',label:'Согласовать решение по просроченной поставке',detail:'Поставщик сообщил о задержке. Снабжение должно выбрать новый срок или ускорение.'}:steps[stage];
    const label=type==='order'?'Заказ Д · 12 модулей':'Кандидат А · инженер проекта';
    return {current,label,complete:!current,stage,total:steps.length,blocked};
  }
  const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const num = n => money.format(n);
  const percent = n => decimals.format(n)+'%';
  const signedDays = n => (n>0?'+':'')+n+' дн.';
  const short = n => decimals.format(n/1000000)+' млн ₽';
  const get = id => document.getElementById(id);

  function calculate(decisions) {
    const record={...initial};
    // Each open resource event is known from the start; its loss is included before a decision.
    events.forEach((event,index)=>{
      apply(record,event.shock);
      if (Object.hasOwn(decisions,index)) apply(record,event.choices[decisions[index]].effect);
    });
    if(state.imports.other) record.capacity+=24;
    if(state.leave==='approve') record.capacity-=24;
    if(state.employeeStage===employeeSteps.length) record.capacity+=40;
    const gap=Math.max(0,record.hours-record.capacity);
    const days=scheduleRows('modern',gap,record.wait).at(-1).forecastEnd;
    const balance=Math.max(0,record.revenue-advance);
    return {...record,days,gap,profit:record.revenue-record.cost,margin:(record.revenue-record.cost)/record.revenue*100,
      settlement:days+record.paymentDays,receipt:Math.round(balance*record.immediateShare)};
  }
  const baseline={revenue:initial.revenue,cost:initial.cost,profit:initial.revenue-initial.cost,margin:28,days:20,capacity:initial.capacity,hours:initial.hours,settlement:30};
  function company(decisions=state.decisions) {
    const modern={...projects[0],...calculate(decisions)};
    const rows=[modern,...projects.slice(1).map(source=>{const project={...source};if(project.id==='service'&&state.imports.accounting)project.cost+=85000;if(project.id==='service'&&state.receivablePaid)project.received=project.advance+600000;return {...project,profit:project.revenue-project.cost,margin:(project.revenue-project.cost)/project.revenue*100,gap:Math.max(0,project.hours-project.capacity),settlement:project.days+project.paymentDays,receipt:0};})];
    if(state.orderStage>0)rows.push(orderProject());
    const sum=key=>rows.reduce((total,project)=>total+project[key],0);
    return {rows,modern,revenue:sum('revenue'),cost:sum('cost'),profit:sum('profit'),hours:sum('hours'),capacity:sum('capacity'),advance:sum('advance'),received:rows.reduce((t,p)=>t+(p.received??p.advance),0),get margin(){return this.profit/this.revenue*100;}};
  }
  const planProfit=projects.reduce((t,p)=>t+p.revenue-p.cost,0);
  const planRevenue=projects.reduce((t,p)=>t+p.revenue,0);
  const planCost=projects.reduce((t,p)=>t+p.cost,0);
  function openIssues() {
    return events.map((event,i)=>({id:i,title:event.title,source:event.source,area:workspaces[i]})).filter(issue=>!Object.hasOwn(state.decisions,issue.id));
  }
  function status(text,tone='neutral') {return `<span class="vc-status ${tone}">${escape(text)}</span>`;}
  function bar(label,value,max,display,color='var(--vc-plum)'){
    return `<div class="vc-bar"><div><span>${escape(label)}</span><strong>${escape(display)}</strong></div><div class="vc-track"><i style="--size:${Math.max(0,Math.min(100,value/max*100))}%;--tone:${color}"></i></div></div>`;
  }
  function panel(title,content,cls='') {return `<section class="vc-panel ${cls}"><h3>${escape(title)}</h3>${content}</section>`;}
  function btn(label,attrs,kind='vc-button') {return `<button type="button" class="${kind}" ${attrs}>${escape(label)}</button>`;}
  function kpi(label,value,note,tone='') {return `<article class="vc-kpi"><span>${label}</span><strong>${value}</strong><small class="${tone}">${note}</small></article>`;}
  function renderNav() {
    get('vc-nav').innerHTML=sections.filter(([id])=>allowed(id)).map(([id,label])=>`<button type="button" data-view="${id}" class="${state.view===id?'active':''}" ${state.view===id?'aria-current="page"':''}>${label}${id==='arnold'?'<span class="vc-nav-count">'+openIssues().filter(issue=>allowed(issue.area)).length+'</span>':''}</button>`).join('');
  }
  function renderKpis(data) {
    const risks=openIssues().length+allDeals().filter(deal=>!state.sales[deal.id]&&deal.id!=='lead-a').length+(!state.serviceReady?1:0)+(!state.designReady?1:0)+(state.leave===null?1:0)+(state.employeeStage<employeeSteps.length?1:0)+(state.orderStage<orderSteps.length?1:0);
    get('vc-kpis').innerHTML=[
      kpi('Выручка по договорам',short(data.revenue),signed(data.revenue-planRevenue),data.revenue<planRevenue?'negative':'positive'),
      kpi('Валовая прибыль проектов',short(data.profit),signed(data.profit-planProfit),data.profit<planProfit?'negative':'positive'),
      kpi('Маржинальность',percent(data.margin),'План '+percent(planProfit/planRevenue*100),data.margin<planProfit/planRevenue*100?'negative':'positive'),
      kpi('Поступило денег',short(data.received),'Остаток '+short(data.revenue-data.received)),
      kpi('Риски сроков',num(data.rows.filter(p=>p.days>stagePlans[p.id].at(-1)[2]).length)+' / '+data.rows.length,'Договоров с прогнозом позже плана'),
      kpi('Требуют внимания',num(risks),risks?'Открытые ситуации':'Все решения приняты',risks?'negative':'positive')
    ].join('');
  }
  function issueRows(issues) {
    if(!issues.length) return '<div class="vc-empty">Все четыре решения по договору А приняты.</div>';
    return '<div class="vc-inbox">'+issues.map(issue=>`<article><div>${status(issue.source,'warn')}<h4>${escape(issue.title)}</h4><small>Договор А</small></div>${btn('К решению',`data-issue="${issue.id}"`,'vc-button compact')}</article>`).join('')+'</div>';
  }
  function projectTable(data) {
    return '<div class="vc-tablewrap"><table class="vc-table"><thead><tr><th>Проект</th><th>Выручка</th><th>Прибыль</th><th>Маржа</th><th>Сдача</th></tr></thead><tbody>'+data.rows.map(p=>`<tr><th>${btn(p.name,`data-project="${p.id}"`,'vc-link')}<small>${p.client}</small></th><td>${fmt(p.revenue)}</td><td>${fmt(p.profit)}</td><td><div class="vc-inlinebar"><span>${percent(p.margin)}</span><i style="--size:${p.margin}%;--tone:${p.margin<25?'#cb7165':'#65967f'}"></i></div></td><td>День ${p.days}</td></tr>`).join('')+'</tbody></table></div>';
  }
  function showOwner(data) {
    const max=Math.max(...data.rows.map(p=>p.profit));
    const graph=data.rows.map(p=>bar(p.name,p.profit,max,fmt(p.profit),p.margin<25?'#cb7165':'#65967f')).join('');
    const departments=[
      ['projects','Проекты',data.rows.length+' договора',openIssues().filter(i=>i.area==='projects').length+' открытых решения'],
      ['people','Команда',num(data.hours)+' ч работ',data.modern.gap?'Договор А: дефицит '+data.modern.gap+' ч':'Договор А: мощность достаточна'],
      ['sales','Продажи',allDeals().length+' предложения',allDeals().filter(d=>!state.sales[d.id]).length+' без следующего контакта'],
      ['finance','Финансы',fmt(data.received)+' получено',Object.hasOwn(state.decisions,3)?'Условия оплаты согласованы':'Условия договора А требуют решения'],
      ['staffing','Кадры',state.leave===null?'1 заявление':'Заявление обработано',state.leave===null?'Проверка планового отпуска':'Изменение отражено в ресурсе'],
      ['hr','HR',state.employeeStage===8?'Сотрудник назначен':'Подбор и выход',state.employeeStage+' / '+employeeSteps.length+' действий'],
      ['supply','Снабжение',orderInventory().received+' / 4 шт.','Покрытие дефицита заказа Д'],
      ['warehouse','Склад',orderInventory().raw+' шт.','Остаток заготовок'],
      ['production','Производство',orderInventory().produced+' / 12 шт.','План / факт выпуска'],
      ['logistics','Логистика',orderInventory().shipped+' / 12 шт.','Доставлено заказчику']
    ];
    return financialSummary(data)+deviations(data)+panel('Финансовая картина','<p>План, факт и прогноз P&L, EBITDA и платёжного календаря связаны с договорами и рабочими операциями.</p>'+btn('Открыть финансовую отчётность','data-view="finance"'))+`<div class="vc-two ent-owner-flows">${panel('Заказ → деньги',flowSummary(orderSteps,state.orderStage,'order'))}${panel('Подбор → ресурс',flowSummary(employeeSteps,state.employeeStage,'employee'))}</div><div class="vc-map">${departments.map(([id,title,metric,note])=>`<button class="vc-department" data-view="${id}"><span>${title}</span><strong>${metric}</strong><small>${note}</small></button>`).join('')}</div><div class="vc-two">${panel('Требуют решения по договору А',issueRows(openIssues())+'<div class="vc-other-alerts">'+(!state.serviceReady?btn('Договор Б · подготовить акт','data-project="service"','vc-link'):'')+(!state.designReady?btn('Договор В · назначить проверку','data-project="design"','vc-link'):'')+(allDeals().some(d=>!state.sales[d.id])?btn('Продажи · запланировать контакты','data-view="sales"','vc-link'):'')+(state.leave===null?btn('Кадры · проверить заявление','data-view="staffing"','vc-link'):'')+(state.employeeStage<employeeSteps.length?btn('HR · подбор и адаптация','data-view="hr"','vc-link'):'')+'</div>')}${'<div class="vc-overview-stack">'+panel('Прибыль по проектам',graph+'<p class="vc-muted">На основе согласованной выручки и прогноза затрат.</p>')+panel('Портфель договоров',projectTable(data))+'</div>'}</div>`;
  }
  function issueCard(index,data) {
    const event=events[index];
    const chosen=state.decisions[index];
    const current=state.activeIssue===index;
    const options=current?event.choices.map((choice,i)=>{
      const next=calculate({...state.decisions,[index]:i});
      return `<button type="button" class="vc-choice ${state.pending===i?'selected':''}" data-choice="${i}" aria-pressed="${state.pending===i}"><span><strong>${escape(choice.title)}</strong><small>${escape(choice.detail)}</small></span><span class="vc-choice-impact">${signed(next.profit-data.modern.profit)}<small>Сдача: день ${next.days}</small></span></button>`;
    }).join(''):'';
    return `<article class="vc-issue ${current?'expanded':''}"><div class="vc-issue-head"><div>${status(chosen===undefined?'Требует решения':'Решение принято',chosen===undefined?'warn':'good')}<h4>${escape(event.title)}</h4><p>${escape(chosen===undefined?event.description:event.choices[chosen].feedback)}</p></div>${btn(current?'Свернуть':chosen===undefined?'Рассмотреть':'Изменить',`data-issue-inline="${index}"`,'vc-button compact')}</div>${current?`<div class="vc-facts">${event.data.map(([label,value])=>`<div><small>${escape(label)}</small><strong>${escape(value)}</strong></div>`).join('')}</div><div class="vc-choices" role="group" aria-label="Варианты решения">${options}</div><div class="vc-apply">${btn('Применить решение','id="vc-confirm"'+(state.pending===null?' disabled':''))}</div>`:''}</article>`;
  }
  const stagePlans={
    modern:[
      ['Подготовка',1,3,'Руководитель проекта'],
      ['Проектные решения',4,7,'Инженер проекта'],
      ['Монтаж',8,14,'Руководитель работ'],
      ['Проверка документации',15,18,'Ответственный за качество'],
      ['Сдача и акт',19,20,'Руководитель проекта']
    ],
    service:[
      ['Приём заявки',1,2,'Руководитель проекта'],
      ['Подготовка выезда',3,5,'Координатор'],
      ['Сервисные работы',6,12,'Инженер'],
      ['Акт и отчёт',13,15,'Руководитель проекта']
    ],
    order:[
      ['Договор и запуск',1,2,'Продажи и проектный офис'],
      ['Обеспечение материалами',3,6,'Склад и снабжение'],
      ['Изготовление',7,12,'Производство'],
      ['Отгрузка и передача',13,14,'Склад и логистика'],
      ['Окончательный расчёт',15,15,'Финансы']
    ],
    design:[
      ['Исходные данные',1,5,'Руководитель проекта'],
      ['Проектирование',6,15,'Инженер проекта'],
      ['Внутренняя проверка',16,20,'Проверяющий'],
      ['Передача документации',21,25,'Руководитель проекта']
    ]
  };
  const initialWorkday={modern:12,service:14,design:10,order:1};
  function scheduleRows(id,gap=0,wait=0) {
    const delay=id==='modern'?Math.ceil(gap/dailyCapacity):0;
    let previousEnd=0;
    return stagePlans[id].map(([name,start,end,owner],i)=>{
      let forecastStart=start,forecastEnd=end;
      if(id==='modern'){
        if(i===2)forecastEnd+=delay;
        if(i===3){forecastStart+=delay;forecastEnd+=delay+wait;}
        if(i===4){forecastStart+=delay+wait;forecastEnd+=delay+wait;}
      }
      if(id==='order'&&i>=1){const supplierDelay=effectiveSupplierDelay();if(i===1)forecastEnd+=supplierDelay;else{forecastStart+=supplierDelay;forecastEnd+=supplierDelay;}}
      const actual=state.projectActual[id][i];
      if(actual){forecastStart=actual.start;forecastEnd=actual.end;}
      else{
        const duration=forecastEnd-forecastStart+1;
        forecastStart=Math.max(previousEnd+1,forecastStart);
        forecastEnd=forecastStart+duration-1;
      }
      previousEnd=forecastEnd;
      return {name,start,end,forecastStart,forecastEnd,owner,status:i<(id==='order'?orderProgress():state.projectProgress[id])?'done':i===(id==='order'?orderProgress():state.projectProgress[id])?'active':'future'};
    });
  }
  function projectSchedule(project) {
    const index=project.id==='order'?orderProgress():state.projectProgress[project.id];
    const rows=scheduleRows(project.id,project.gap,project.wait||0);
    const current=rows[index];
    const today=Math.max(initialWorkday[project.id],index>0?rows[index-1].forecastEnd+(current?1:0):1);
    return {rows,index,current,today,total:rows.length,progress:Math.round(index/rows.length*100)};
  }
  function projectStatus(project,schedule) {
    if(schedule.index===schedule.total)return status('Этапы завершены','good');
    if(project.days>stagePlans[project.id].at(-1)[2])return status('Риск срока','warn');
    return status('В работе');
  }
  function projectOverview(data) {
    return '<div class="po-portfolio">'+data.rows.map(p=>{
      const sch=projectSchedule(p),isSelected=state.project===p.id;
      return `<button type="button" class="po-project ${isSelected?'selected':''}" data-project="${p.id}" aria-pressed="${isSelected}"><span>${p.client} ${projectStatus(p,sch)}</span><strong>${p.name}</strong><small>${sch.current?sch.current.name:'Все этапы завершены'}</small><div class="po-progress"><i style="--size:${sch.progress}%"></i></div><div class="po-project-meta"><span>${sch.index} из ${sch.total} этапов</span><span>Сдача: день ${p.days}</span></div></button>`;
    }).join('')+'</div>';
  }
  function gantt(project,schedule) {
    const horizon=Math.max(project.days,...schedule.rows.map(x=>x.forecastEnd),schedule.today);
    const left=day=>(day-1)/horizon*100;
    const width=(start,end)=>(end-start+1)/horizon*100;
    const ticks=Array.from({length:Math.ceil(horizon/5)},(_,i)=>1+i*5);
    if(!ticks.includes(horizon))ticks.push(horizon);
    return `<div class="po-gantt-scroll"><div class="po-gantt"><div class="po-gantt-label">Этап</div><div class="po-gantt-axis">${ticks.map(day=>`<span style="left:${Math.min(96,left(day))}%">${day}</span>`).join('')}</div>
    ${schedule.rows.map(row=>`<div class="po-gantt-name"><strong>${row.name}</strong><small>${row.owner}</small></div><div class="po-gantt-track"><i class="po-today" style="left:${left(schedule.today)}%"></i><i class="po-plan" style="left:${left(row.start)}%;width:${width(row.start,row.end)}%" title="План: день ${row.start}–${row.end}"></i><i class="po-forecast ${row.status}" style="left:${left(row.forecastStart)}%;width:${width(row.forecastStart,row.forecastEnd)}%" title="Прогноз: день ${row.forecastStart}–${row.forecastEnd}"></i></div>`).join('')}</div></div><div class="po-legend"><span><i class="plan"></i>План</span><span><i class="done"></i>Выполнено</span><span><i class="active"></i>Текущий этап</span><span><i class="future"></i>Впереди</span><span><i class="today"></i>День ${schedule.today}</span></div>`;
  }
  function stageBlockers(project,schedule) {
    if(!schedule.current)return [];
    if(project.id==='modern'){
      const requirements=schedule.index===2?[0,1]:schedule.index===3?[2]:[];
      return requirements.filter(i=>!Object.hasOwn(state.decisions,i)).map(i=>events[i].name);
    }
    if(project.id==='service'&&schedule.index===3&&!state.serviceReady)return ['Подготовить акт'];
    if(project.id==='design'&&schedule.index===1&&!state.designReady)return ['Назначить внутреннюю проверку'];
    return [];
  }
  function stageList(project,schedule) {
    const blockers=stageBlockers(project,schedule);
    const milestones=schedule.rows.map((row,i)=>`<li class="${row.status}"><span class="po-stage-dot">${row.status==='done'?'✓':i+1}</span><div><strong>${row.name}</strong><small>${row.owner}</small></div><div><span>Дни ${row.forecastStart}–${row.forecastEnd}</span><small>${row.status==='done'?'Завершён':row.status==='active'?'В работе':'Запланирован'}</small></div></li>`).join('');
    return '<ol class="po-stages">'+milestones+'</ol>'+(schedule.current?`<div class="po-stage-action">${blockers.length?'<p class="vc-muted">Перед закрытием этапа: '+blockers.join(', ')+'.</p>':''}${btn('Отметить этап выполненным','data-complete-stage="'+project.id+'"'+(blockers.length?' disabled':''))}</div>`:'<p class="vc-muted">Все контрольные этапы выполнены.</p>');
  }
  function projectRisks(project,data) {
    const risks=[];
    if(project.id==='order')return flowPanel(orderSteps,state.orderStage,'order');
    if(project.id==='modern'){
      events.forEach((event,index)=>{
        const resolved=Object.hasOwn(state.decisions,index);
        risks.push({title:event.name,detail:resolved?event.choices[state.decisions[index]].title:event.title,tone:resolved?'good':'warn',tag:resolved?'Решение принято':'Открыт',action:btn(resolved?'Изменить':'Рассмотреть',`data-issue="${index}"`,'vc-button compact')});
      });
      if(project.gap)risks.push({title:'Дефицит ресурса',detail:project.gap+' ч · прогноз сдачи '+project.days+'-й день',tone:'warn',tag:'Влияние на срок',action:btn('К ресурсам','data-view="people"','vc-button compact')});
    }else if(project.id==='service'){
      risks.push({title:'Согласование акта',detail:state.serviceReady?'Акт подготовлен и ждёт согласования':'Акт необходимо подготовить',tone:state.serviceReady?'neutral':'warn',tag:state.serviceReady?'В работе':'Открыт',action:state.serviceReady?'':btn('Подготовить акт','data-task="service"','vc-button compact')});
      const plan=projects.find(p=>p.id===project.id).cost;
      if(project.cost>plan)risks.push({title:'Превышение бюджета',detail:'Прогноз +' +fmt(project.cost-plan)+' к плану',tone:'warn',tag:'Влияние на прибыль',action:allowed('finance')?btn('К финансам','data-view="finance"','vc-button compact'):''});
    }else{
      risks.push({title:'Внутренняя проверка комплекта',detail:state.designReady?'Проверка назначена':'Проверяющий ещё не назначен',tone:state.designReady?'good':'warn',tag:state.designReady?'Назначена':'Открыт',action:state.designReady?'':btn('Назначить проверку','data-task="design"','vc-button compact')});
    }
    return '<div class="po-risks">'+risks.map(r=>`<article><div>${status(r.tag,r.tone)}<h4>${escape(r.title)}</h4><p>${escape(r.detail)}</p></div>${r.action}</article>`).join('')+'</div>';
  }
  function showProjects(data) {
    const selected=data.rows.find(p=>p.id===state.project)||data.modern;
    const schedule=projectSchedule(selected);
    const base=projects.find(p=>p.id===selected.id)||{cost:620000,days:15};
    const variance=selected.cost-base.cost;
    const delay=selected.days-base.days;
    const max=Math.max(selected.revenue,selected.cost,base.cost);
    const current=schedule.current;
    const next=schedule.rows[schedule.index+1];
    const activeIssue=state.activeIssue!==null&&selected.id==='modern'&&[0,2].includes(state.activeIssue)?issueCard(state.activeIssue,data):'';
    const overview=`<div class="po-summary">${kpi('Договорная выручка',fmt(selected.revenue),selected.client)}${kpi('Валовая прибыль проектов',fmt(selected.profit),percent(selected.margin)+' маржа')}${kpi('Прогноз сдачи','День '+selected.days,delay?'+'+delay+' дн. к плану':'По плану',delay?'negative':'positive')}${kpi('Готовность по этапам',schedule.index+' / '+schedule.total,current?current.name:'Завершены')}</div>`;
    return projectOverview(data)+`<section class="vc-panel po-office"><div class="vc-panel-header"><div><small class="vc-muted">${selected.client}</small><h3>${escape(selected.name)}</h3></div>${projectStatus(selected,schedule)}</div>${overview}<div class="po-now"><div><span>Сейчас</span><strong>${current?current.name:'Все этапы завершены'}</strong><small>${current?current.owner:'Контроль оплаты в финансах'}</small></div><div><span>Следом</span><strong>${next?next.name:current?'Завершение работ':'—'}</strong><small>${next?'Начало: день '+next.forecastStart:''}</small></div><div><span>Контроль</span><strong>День ${schedule.today}</strong><small>Учебный календарь</small></div></div>${panel('Календарный план · рабочие дни',gantt(selected,schedule))}<div class="vc-two">${panel('Контрольные этапы',stageList(selected,schedule))}${panel('Риски и решения',projectRisks(selected,data))}</div>${activeIssue?panel('Управленческое решение',activeIssue):''}<div class="vc-two">${panel('План и прогноз экономики',bar('Выручка',selected.revenue,max,fmt(selected.revenue))+bar('Бюджет',base.cost,max,fmt(base.cost),'#b29ac5')+bar('Прогноз затрат',selected.cost,max,fmt(selected.cost),'#cb7165')+bar('Прибыль',selected.profit,max,fmt(selected.profit),'#65967f')+status(variance?'Изменение затрат '+signed(variance):'Бюджет без изменений',variance>0?'warn':'good'))}${panel('Ресурс и сроки',bar('Потребность',selected.hours,Math.max(selected.hours,selected.capacity),selected.hours+' ч')+bar('Доступно',selected.capacity,Math.max(selected.hours,selected.capacity),selected.capacity+' ч','#65967f')+status(selected.gap?'Дефицит '+selected.gap+' ч':'Резерв '+(selected.capacity-selected.hours)+' ч',selected.gap?'warn':'good'))}</div><p class="vc-muted">Этапы и рабочие дни условные. Принятые решения корректируют прогноз. Закрытие этапа фиксируется отдельно после выполнения и решения обязательных вопросов.</p></section>`;
  }
  function showPeople(data) {
    const max=Math.max(...data.rows.flatMap(p=>[p.hours,p.capacity]));
    const cards=data.rows.map(p=>`<div class="vc-load"><strong>${p.name}</strong>${bar('Потребность',p.hours,max,p.hours+' ч')}${bar('Доступно',p.capacity,max,p.capacity+' ч','#65967f')}${status(p.gap?'Дефицит '+p.gap+' ч':'Резерв '+(p.capacity-p.hours)+' ч',p.gap?'warn':'good')}</div>`).join('');
    return panel('Ввод сотрудника в работу',flowPanel(employeeSteps,state.employeeStage,'employee'))+`<div class="vc-two">${panel('Загрузка по договорам',cards)}${panel('Решение по мощности команды',issueCard(1,data))}</div>${panel('Календарь доступности','<div class="vc-calendar"><div></div>'+['Пн','Вт','Ср','Чт','Пт'].map(d=>'<strong>'+d+'</strong>').join('')+['Инженер А','Инженер Б','Инженер В','Инженер Г'].map((name,i)=>'<strong>'+name+'</strong>'+Array.from({length:5},(_,j)=>{const lost=(i===0&&j>1)||(i===1&&j>2);return '<span class="'+(lost?'absent':'busy')+'">'+(lost?'Недоступен':'Работа')+'</span>';}).join('')).join('')+'</div><p class="vc-muted">Иллюстрация известного ограничения: 96 часов мощности выпали из плана. Решение о резерве отражается в графике ресурса выше.</p>')}`;
  }
  function showStaffing(data) {
    const modern=data.modern;
    return panel('Новые сотрудники из HR',flowPanel(employeeSteps,state.employeeStage,'employee'))+`<div class="vc-two">${panel('Календарь кадровых событий','<div class="vc-calendar"><div></div>'+['Пн','Вт','Ср','Чт','Пт'].map(d=>'<strong>'+d+'</strong>').join('')+['Инженер А','Инженер Б','Инженер В','Инженер Г'].map((name,i)=>'<strong>'+name+'</strong>'+Array.from({length:5},(_,j)=>{const absent=(i===0&&j>1)||(i===1&&j>2)||(i===2&&state.leave==='approve'&&j>=2);const pending=i===2&&state.leave===null&&j>=2;return '<span class="'+(absent?'absent':pending?'pending':'busy')+'">'+(absent?'Отсутствие':pending?'Заявление':'Работа')+'</span>';}).join('')).join('')+'</div><p class="vc-muted">Обезличенный календарь условной недели.</p>')}${panel('Заявление на отпуск',`<div class="vc-note"><strong>Инженер В</strong><span>Среда — пятница. 24 часа рабочего времени.</span></div>${status(state.leave===null?'Ожидает согласования':state.leave==='approve'?'Отпуск внесён':'Согласовано на следующий период',state.leave===null?'warn':'good')}<p style="margin-top:12px">До согласования доступно ${modern.capacity} ч по договору А. ${state.leave===null?'Если оформить отпуск в текущем периоде, доступная мощность уменьшится на 24 ч.':''}</p>${state.leave===null?`<div class="vc-hr-actions">${btn('Оформить согласованный отпуск','data-leave="approve"')}${btn('Перенести по согласованию','data-leave="reschedule"','vc-button secondary-action')}</div>`:''}`)}${panel('Доступность для руководителя',bar('Потребность договора А',modern.hours,Math.max(modern.hours,modern.capacity),modern.hours+' ч')+bar('Доступно',modern.capacity,Math.max(modern.hours,modern.capacity),modern.capacity+' ч','#65967f')+status(modern.gap?'Дефицит '+modern.gap+' ч':'Резерв '+(modern.capacity-modern.hours)+' ч',modern.gap?'warn':'good'))}</div>`;
  }
  function flowMap(steps,stage){
    const groups=[];
    steps.forEach((step,index)=>{
      const last=groups.at(-1);
      if(last?.area===step.area)last.end=index;
      else groups.push({area:step.area,start:index,end:index});
    });
    return '<div class="ent-flow-map">'+groups.map(group=>{
      const tone=group.end<stage?'done':group.start<=stage&&stage<=group.end?'active':'future';
      const labels=steps===orderSteps?{3:'Склад · резерв',5:'Склад · выдача',9:'Склад · готовая партия'}:{0:'HR · подбор',6:'HR · адаптация'};
      return `<div class="${tone}"><span>${tone==='done'?'✓':tone==='active'?'•':'○'}</span><strong>${labels[group.start]||areaLabel(group.area)}</strong></div>`;
    }).join('')+'</div>';
  }
  function nextFlowAttrs(type,area){
    return type==='order'&&area==='projects'?'data-project="order"':`data-view="${area}"`;
  }
  function flowPanel(steps,stage,type){
    const info=flowInfo(steps,stage,type),current=info.current;
    return `<div class="ent-flow-card"><div class="ent-flow-title"><strong>${info.label}</strong>${status(info.complete?'Завершено':areaLabel(current.area),info.complete?'good':'warn')}</div><div class="ent-progress"><i style="--size:${stage/steps.length*100}%"></i></div><small>${stage} из ${steps.length} действий</small>${flowMap(steps,stage)}${current?`<div class="ent-next"><strong>Следующее действие: ${escape(current.label)}</strong><p>${escape(current.detail)}</p>${state.view===current.area&&allowed(current.area)&&!info.blocked?btn(current.label,`data-flow="${type}" data-step="${stage}"`):allowed(current.area)&&state.view!==current.area?btn('Перейти в '+areaLabel(current.area),nextFlowAttrs(type,current.area)):status('Ожидаем результат от '+areaLabel(current.area))}</div>`:'<p class="ent-success">Процесс завершён, данные переданы и отражены в учёте.</p>'}<details class="ent-history"><summary>Контрольные точки маршрута</summary><ol class="ent-flow-list">${steps.map((step,i)=>`<li class="${i<stage?'done':i===stage?'active':'future'}"><span>${i<stage?'✓':i+1}</span><div><strong>${escape(i<stage?step.done:step.label)}</strong><small>${areaLabel(step.area)}</small></div></li>`).join('')}</ol></details></div>`;
  }
  function flowSummary(steps,stage,type){
    const info=flowInfo(steps,stage,type);
    if(info.complete)return flowMap(steps,stage)+`<div class="ent-summary-good">${info.label} · завершено</div>`;
    return flowMap(steps,stage)+`<div class="ent-handoff"><span>${info.label}</span><strong>${info.current.label}</strong><small>Ответственный: ${areaLabel(info.current.area)}</small>${allowed(info.current.area)?btn('К рабочему шагу',nextFlowAttrs(type,info.current.area),'vc-button compact'):''}</div>`;
  }
  function showHR() {
    const stage=state.employeeStage;
    return `<div class="vc-kpis vc-project-kpis">${kpi('Открытая потребность',stage<8?'1':'0',stage===8?'Закрыта выходом':'Инженер проекта')}${kpi('Подбор → кадры',stage>=4?'Передано':'В работе',stage>=4?'Документы у кадровика':'Согласование условий')}${kpi('Выход и адаптация',stage>=8?'Готов к работе':stage>=6?'Вышел':'Ожидается',stage>=7?'План адаптации передан':'Контроль выхода')}</div><div class="vc-two">${panel('Сквозной маршрут сотрудника',flowPanel(employeeSteps,stage,'employee'))}${panel('Кадровый резерв и адаптация',`<h4>Кандидат А · инженер проекта</h4><p>Заявка согласована. Условие о выходе и план работы переданы по цепочке.</p><div class="vc-pipeline"><div><span>Подбор</span><strong>${stage>=3?'Оффер принят':'В работе'}</strong></div><div><span>Кадры</span><strong>${stage>=6?'Вышел':stage>=4?'Оформление':'Ожидается'}</strong></div><div><span>Адаптация</span><strong>${stage>=8?'Назначен':stage>=7?'План передан':'Ожидается'}</strong></div></div><ul class="vc-hr-checklist"><li>Рабочее место и доступы</li><li>Наставник и вводная программа</li><li>Первая проектная задача</li></ul><p class="vc-muted">Мощность проекта увеличивается после подтверждённого выхода и назначения руководителем.</p>`)} </div>`;
  }
  function showSales() {
    const deals=allDeals().filter(deal=>deal.id!=='lead-a'||state.orderStage===0),total=deals.reduce((sum,deal)=>sum+deal.value,0);
    const sent=deals.filter(d=>d.stage==='КП отправлено').reduce((sum,d)=>sum+d.value,0);
    const negotiating=total-sent;
    return panel('Передача заказа в исполнение',flowPanel(orderSteps,state.orderStage,'order'))+`<div class="vc-two">${panel('Воронка продаж',bar('КП отправлено',sent,total,fmt(sent))+bar('Обсуждение условий',negotiating,total,fmt(negotiating),'#b29ac5')+'<div class="vc-note"><strong>'+fmt(total)+'</strong><span>Потенциальная выручка. Пока сделки не подписаны, она не включается в выручку предприятия.</span></div>')}${panel('Следующие контакты',deals.map(deal=>`<div class="vc-deal"><h4>${deal.name}</h4><p>${fmt(deal.value)} · ${deal.stage}</p>${status(state.sales[deal.id]?'Контакт запланирован':deal.issue,state.sales[deal.id]?'good':'warn')}${state.sales[deal.id]?'':btn(deal.action,`data-lead="${deal.id}"`,'vc-button compact')}</div>`).join(''))}</div>`;
  }
  function orderInventory(){
    const stage=state.orderStage;
    const raw=8+(stage>=6?4:0)-(stage>=7?12:0);
    const reserved=stage>=4&&stage<7?Math.min(raw,12):0;
    return {raw,reserved,purchase:stage>=5?4:0,received:stage>=6?4:0,issued:stage>=7?12:0,produced:stage>=9?12:0,finished:stage>=10&&stage<12?12:0,shipped:stage>=12?12:0};
  }
  function showSupply(){
    const v=orderInventory();
    const delayControls=state.orderStage===5?panel('Риск поставки',state.supplierDelay===0?'<p>Поставщик может сообщить об изменении даты. Зафиксируйте учебное отклонение.</p>'+btn('Зафиксировать задержку на 3 дня','data-supply-event="delay"'):state.supplierResolution?status('Решение принято','good'):'<p>Задержка поставки сдвигает производство, отгрузку и поступление денег.</p><div class="vc-hr-actions">'+btn('Ускорить · +30 000 ₽','data-supply-event="expedite"')+btn('Согласовать +3 дня','data-supply-event="accept"','vc-button secondary-action')+'</div>'):'';

    return delayControls+`<div class="vc-kpis vc-project-kpis">${kpi('Потребность','12 шт.','Заказ Д')}${kpi('Закупка',v.purchase+' / 4 шт.',v.received?'Получено':'Ожидает поставки')}${kpi('План закупки','120 000 ₽','В бюджете заказа')}</div><div class="vc-two">${panel('Дефицит и обеспечение',bar('Потребность',12,12,'12 шт.')+bar('Исходный остаток',8,12,'8 шт.','#65967f')+bar('Получено по закупке',v.received,12,v.received+' шт.','#d18472')+status(v.received?'Потребность закрыта':'Дефицит '+(4-v.received)+' шт.',v.received?'good':'warn'))}${panel('Закупка в цепочке заказа',flowPanel(orderSteps,state.orderStage,'order'))}</div>`;
  }
  function showWarehouse(){
    const v=orderInventory();
    return `<div class="vc-kpis vc-project-kpis">${kpi('Заготовки',v.raw+' шт.','Физический остаток')}${kpi('Резерв',v.reserved+' шт.','Под заказ Д')}${kpi('Готовая продукция',v.finished+' шт.','На складе')}</div><div class="vc-two">${panel('Движение номенклатуры','<div class="vc-tablewrap"><table class="vc-table"><thead><tr><th>Операция</th><th>Количество</th><th>Состояние</th></tr></thead><tbody>'+[['Остаток заготовок',v.raw,'на складе'],['Закуплено',v.purchase,'заказано'],['Принято',v.received,'приход'],['Выдано',v.issued,'в производство'],['Готовая партия',v.finished,'на складе'],['Отгружено',v.shipped,'передано']].map(row=>'<tr>'+row.map((cell,i)=>i===0?'<th>'+cell+'</th>':'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p class="vc-muted">Резерв не уменьшает физический остаток. Остаток списывается только при фактической выдаче.</p>')}${panel('Передача материалов и готовой партии',flowPanel(orderSteps,state.orderStage,'order'))}</div>`;
  }
  function showProduction(){
    const v=orderInventory(),stage=state.orderStage;
    return `<div class="vc-kpis vc-project-kpis">${kpi('План выпуска','12 шт.','Заказ Д')}${kpi('Факт выпуска',v.produced+' шт.',stage>=9?'Контроль пройден':'Ожидает выпуска')}${kpi('Материал выдан',v.issued+' / 12 шт.',v.issued?'В производство':'Ожидаем склад')}</div><div class="vc-two">${panel('Производственное задание',bar('Материалы',v.issued,12,v.issued+' шт.','#65967f')+bar('Выпуск',v.produced,12,v.produced+' шт.')+status(stage>=9?'Контроль качества пройден':stage>=8?'Партия в работе':v.issued?'Готово к запуску':'Не обеспечено материалом',stage>=9?'good':'warn')+'<p class="vc-muted">Плановая себестоимость: материалы 360 000 ₽, производство 160 000 ₽, доставка 60 000 ₽, прочие 40 000 ₽. '+(state.supplierResolution==='expedite'?'Ускорение поставки 30 000 ₽.':'')+'</p>')}${panel('Передача результата на склад',flowPanel(orderSteps,state.orderStage,'order'))}</div>`;
  }
  function showLogistics(){
    const v=orderInventory(),stage=state.orderStage;
    return `<div class="vc-kpis vc-project-kpis">${kpi('К отгрузке','12 шт.','Заказ Д')}${kpi('Готово на складе',v.finished+' шт.',stage>=12?'Доставка завершена':'Проверка наличия')}${kpi('Доставлено',v.shipped+' шт.',stage>=12?'Передача подтверждена':'Ожидается')}</div><div class="vc-two">${panel('Маршрут поставки','<div class="vc-integration-flow"><div><strong>Склад</strong><span>'+v.finished+' шт. доступно</span></div><span>—</span><div><strong>Перевозка</strong><span>'+(stage>=11?'Задание оформлено':'Ждёт партии')+'</span></div><span>—</span><div><strong>Объект</strong><span>'+v.shipped+' шт. доставлено</span></div></div>'+status(stage>=12?'Передача подтверждена':stage>=10?'Партия готова к перевозке':'Ожидается производство',stage>=12?'good':'warn'))}${panel('Передача документов в финансы',flowPanel(orderSteps,state.orderStage,'order'))}</div>`;
  }
  function financial(data){
    const extra=state.orderStage>0?1:0;
    const seeded={modern:[1500000,1050000,1500000],service:[1800000,1300000,1000000],design:[800000,620000,750000],order:[0,0,state.supplierPaid?120000:0]};
    const actual=data.rows.map(p=>{const [r,c,paid]=seeded[p.id];const done=p.id==='order'?state.orderStage>=12:projectSchedule(p).index===projectSchedule(p).total;return {p,r:done?p.revenue:r,c:done?p.cost:c,paid};});
    const make=(r,c,admin,sell,da,interest)=>{const gross=r-c,ebitda=gross-admin-sell,ebit=ebitda-da,pbt=ebit-interest,tax=Math.max(0,Math.round(pbt*.25)),net=pbt-tax;return {r,c,admin,sell,da,interest,gross,ebitda,ebit,pbt,tax,net,margin:r?ebitda/r*100:0};};
    const plan=make(planRevenue+extra*850000,planCost+extra*620000,900000,150000,180000,90000);
    const fact=make(actual.reduce((s,a)=>s+a.r,0),actual.reduce((s,a)=>s+a.c,0),380000,80000,60000,30000);
    const forecast=make(data.revenue,data.cost,900000,150000,180000,90000);
    const opening=1200000,paid=actual.reduce((s,a)=>s+a.paid,0),cash=opening+data.received-paid-450000-30000;
    const cashEvents=[];
    const add=(day,label,amount)=>{if(amount)cashEvents.push({day:Math.max(1,day),label,amount});};
    const overdue=state.receivablePaid?0:600000;
    add(1,'Договор Б · просроченный счёт',overdue);
    actual.forEach(({p,paid})=>{
      const today=projectSchedule(p).today,remaining=Math.max(0,p.revenue-(p.received??p.advance)-(p.id==='service'?overdue:0)),atDelivery=Math.min(remaining,p.receipt||0);
      add(p.days-today,p.client+' · приёмка',atDelivery);
      add(p.settlement-today,p.client+' · окончательный расчёт',remaining-atDelivery);
      add(Math.max(1,p.days-today-2),p.client+' · оплата затрат',-Math.max(0,p.cost-paid));
    });
    add(7,'Общехозяйственные и коммерческие платежи',-600000);
    add(15,'Проценты',-60000);add(31,'Условный налог на прибыль',-forecast.tax);
    cashEvents.sort((a,b)=>a.day-b.day||a.amount-b.amount);
    let running=cash,min=cash;cashEvents.forEach(e=>{running+=e.amount;e.balance=running;min=Math.min(min,running);});
    return {plan,fact,forecast,cash,opening,paid,overdue,cashEvents,min,ending:running,actual};
  }
  function financialSummary(data){
    const f=financial(data),delta=f.forecast.ebitda-f.plan.ebitda;
    return '<div class="vc-kpis vc-fin-kpis">'+kpi('EBITDA · прогноз',fmt(f.forecast.ebitda),'План '+fmt(f.plan.ebitda)+' · '+signed(delta),delta<0?'negative':'positive')+kpi('Рентабельность EBITDA',percent(f.forecast.margin),'Факт '+percent(f.fact.margin))+kpi('Чистая прибыль · прогноз',fmt(f.forecast.net),'Факт '+fmt(f.fact.net))+kpi('Деньги на счетах',fmt(f.cash),'Минимум по прогнозу '+fmt(f.min),f.min<0?'negative':'positive')+'</div>';
  }
  function pnl(data){
    const f=financial(data),rows=[['r','Выручка'],['c','Прямые затраты',1],['gross','Валовая прибыль',0,1],['admin','Управленческие расходы',1],['sell','Коммерческие расходы',1],['ebitda','EBITDA',0,1],['margin','Рентабельность EBITDA, %',0,1],['da','Амортизация',1],['ebit','Операционная прибыль (EBIT)',0,1],['interest','Проценты',1],['pbt','Прибыль до налога',0,1],['tax','Условный налог',1],['net','Чистая прибыль',0,1]];
    return panel('P&L · отчёт о прибылях и убытках','<p class="vc-muted">Единый горизонт исполнения действующего портфеля. Факт — принятые этапы на текущую дату. Новый подписанный заказ включается в базовый план отдельным бюджетом.</p><div class="vc-tablewrap"><table class="vc-table vc-pnl"><thead><tr><th>Показатель</th><th>План</th><th>Факт на дату</th><th>Прогноз</th><th>Δ к плану</th></tr></thead><tbody>'+rows.map(([key,label,cost,total])=>{const format=key==='margin'?percent:fmt,delta=f.forecast[key]-f.plan[key],impact=cost?-delta:delta;return '<tr class="'+(total?'vc-fin-total':'')+'"><th>'+label+'</th>'+[f.plan,f.fact,f.forecast].map(v=>'<td>'+format(v[key])+'</td>').join('')+'<td class="'+(impact<0?'negative':impact>0?'positive':'')+'">'+(key==='margin'?(delta>0?'+':'')+decimals.format(delta)+' п.п.':signed(delta))+'</td></tr>';}).join('')+'</tbody></table></div><p class="vc-muted">EBITDA = выручка − прямые, управленческие и коммерческие расходы. EBIT учитывает амортизацию; чистая прибыль — проценты и условный налог 25% от положительной прибыли до налога. Учебная управленческая модель, не бухгалтерская отчётность.</p>');
  }
  function cashPanel(data){
    const f=financial(data),buckets=[[1,7],[8,14],[15,30],[31,Infinity]];
    let balance=f.cash;
    const rows=buckets.map(([a,b])=>{const es=f.cashEvents.filter(e=>e.day>=a&&e.day<=b),income=es.reduce((s,e)=>s+Math.max(0,e.amount),0),out=es.reduce((s,e)=>s+Math.max(0,-e.amount),0);balance+=income-out;return {label:b===Infinity?'31+ дней':a+'–'+b+' дней',income,out,balance};});
    const max=Math.max(1,...rows.flatMap(r=>[r.income,r.out]));
    return panel('ДДС · платёжный календарь','<div class="vc-cash-summary">'+kpi('Остаток сегодня',fmt(f.cash),'Начальный остаток '+fmt(f.opening))+kpi('Минимальный остаток',fmt(f.min),f.min<0?'Кассовый разрыв '+fmt(-f.min):'Разрыва нет',f.min<0?'negative':'positive')+kpi('Остаток на горизонте',fmt(f.ending),'После ожидаемых платежей')+'</div><div class="vc-cash-chart">'+rows.map(r=>'<div><h4>'+r.label+'</h4>'+bar('Поступления',r.income,max,fmt(r.income),'#65967f')+bar('Выплаты',r.out,max,fmt(r.out),'#cb7165')+'<strong>Остаток '+fmt(r.balance)+'</strong></div>').join('')+'</div><details><summary>Все ожидаемые платежи</summary><div class="vc-tablewrap"><table class="vc-table"><thead><tr><th>Через, дней</th><th>Операция</th><th>Сумма</th><th>Остаток</th></tr></thead><tbody>'+f.cashEvents.map(e=>'<tr><td>'+e.day+'</td><th>'+e.label+'</th><td>'+signed(e.amount)+'</td><td>'+fmt(e.balance)+'</td></tr>').join('')+'</tbody></table></div></details><p class="vc-muted">Ожидаемые платежи рассчитаны от текущего этапа каждого договора. В один день выплаты учитываются раньше поступлений. Принятие работ влияет на P&L, подтверждение оплаты — на ДДС.</p>');
  }
  function receivables(data){
    const f=financial(data);
    return panel('Расчёты и подтверждение операций','<div class="vc-inbox"><article><div>'+status(f.overdue?'Просрочено':'Оплачено',f.overdue?'warn':'good')+'<h4>Договор Б · счёт за принятый этап</h4><small>Дебиторская задолженность '+fmt(f.overdue)+'</small></div>'+(f.overdue?btn('Подтвердить поступление','data-collect="1"','vc-button compact'):'')+'</article><article><div>'+status(state.supplierPaid?'Оплачено':state.orderStage>=6?'К оплате':'Ожидает прихода',state.supplierPaid?'good':'neutral')+'<h4>Заказ Д · счёт поставщика</h4><small>120 000 ₽ · закупка в бюджете заказа</small></div>'+(state.orderStage>=6&&!state.supplierPaid?btn('Подтвердить оплату','data-pay-supplier="1"','vc-button compact'):'')+'</article></div>');
  }
  function deviations(data){
    const f=financial(data),list=[];
    if(f.overdue)list.push(['Просроченный счёт Б','600 000 ₽ не поступили · финансы','finance']);
    if(f.min<0)list.push(['Прогноз кассового разрыва',fmt(-f.min)+' · проверить календарь','finance']);
    if(f.forecast.ebitda<f.plan.ebitda)list.push(['EBITDA ниже плана',signed(f.forecast.ebitda-f.plan.ebitda)+' · проверить расходы','finance']);
    if(effectiveSupplierDelay())list.push(['Задержка поставки Д','+'+effectiveSupplierDelay()+' дня к поставке, производству и оплате','supply']);
    if(state.orderStage>=6&&!state.supplierPaid)list.push(['Счёт поставщика к оплате','120 000 ₽ · получено на склад','finance']);
    data.rows.filter(p=>p.days>stagePlans[p.id].at(-1)[2]).forEach(p=>list.push([p.client+' · риск срока','+'+(p.days-stagePlans[p.id].at(-1)[2])+' дн. · календарный план','projects']));
    return panel('Центр отклонений',list.length?'<div class="vc-inbox">'+list.map(([title,detail,view])=>'<article><div>'+status('Требует внимания','warn')+'<h4>'+title+'</h4><small>'+detail+'</small></div>'+btn('Открыть','data-view="'+view+'"','vc-button compact')+'</article>').join('')+'</div>':'<p>Финансовых отклонений по текущим данным нет.</p>');
  }
  function showFinance(data) {
    return financialSummary(data)+pnl(data)+cashPanel(data)+receivables(data)+panel('Расчёты по договорам','<div class="vc-tablewrap"><table class="vc-table"><thead><tr><th>Договор</th><th>Выручка</th><th>Получено</th><th>К получению</th></tr></thead><tbody>'+data.rows.map(p=>'<tr><th>'+p.client+'</th><td>'+fmt(p.revenue)+'</td><td>'+fmt(p.received??p.advance)+'</td><td>'+fmt(p.revenue-(p.received??p.advance))+'</td></tr>').join('')+'</tbody></table></div>')+panel('Входящие документы по заказу Д',flowPanel(orderSteps,state.orderStage,'order'))+panel('Условия оплаты договора А',issueCard(3,data));
  }
  const arnoldNotes=[
    ['Смета подписана, но в договоре появился дополнительный объём.','Отсутствует решение о цене и границах работ.','Согласуйте изменение объёма до начала выполнения.'],
    ['Потеряно 96 часов доступной мощности.','При дефиците срок сдачи увеличится.','Сравните доплату за ресурс со сдвигом срока.'],
    ['Обнаружены ошибки в комплекте документации.','Есть риск возврата на приёмке.','Выберите способ закрытия замечаний до сдачи.'],
    ['Аванс получен, заказчик просит изменить условия оплаты.','Дата полного расчёта может сдвинуться.','Сопоставьте скидку, отсрочку и поэтапный платёж.']
  ];
  function showArnold() {
    const issues=openIssues().filter(issue=>allowed(issue.area));
    return `<div class="vc-arnold-header"><img src="/assets/owl.webp" alt="" width="45" height="55"><div><h3>Арнольд</h3><p>Помощник по управленческим решениям. Анализирует известные факты модели и готовит действия для подтверждения руководителем.</p></div>${status('По правилам модели')}</div><div class="vc-two">${issues.map(issue=>{const note=arnoldNotes[issue.id];return panel(issue.title,`<dl class="vc-brief"><dt>Факт</dt><dd>${note[0]}</dd><dt>Риск</dt><dd>${note[1]}</dd><dt>Рекомендация</dt><dd>${note[2]}</dd></dl>${btn('Открыть решение',`data-issue="${issue.id}"`)}`)}).join('')||'<p class="vc-empty">Открытых решений по договору А больше нет. Посмотрите итог в кабинете собственника.</p>'}</div>`;
  }
  function showHistory(data) {
    const compare=company({0:1,1:2,2:2,3:1});
    const max=Math.max(data.profit,planProfit,compare.profit);
    return `<div class="vc-two">${panel('Ваши действия',state.history.length?'<ol class="vc-history">'+state.history.map(item=>`<li><strong>${escape(item.title)}</strong><span>${escape(item.detail)}</span></li>`).join('')+'</ol>':'<p class="vc-empty">Ни одного действия пока не зафиксировано.</p>')}${panel('Сравнение с исходным планом',bar('Ваш текущий результат',data.profit,max,fmt(data.profit),'#65967f')+bar('Исходный план',planProfit,max,fmt(planProfit),'#b29ac5')+bar('Альтернативный маршрут',compare.profit,max,fmt(compare.profit),'#cb7165')+'<p class="vc-muted">Альтернативный маршрут по договору А: допработы без доплаты, перенос срока, ожидание уточнений и отсрочка.</p>')}</div>`;
  }
  function showIntegrations() {
    return `<div class="vc-integration-flow"><div><strong>Внешние системы</strong><span>1С · Битрикс24 · API / файлы</span></div><span aria-hidden="true">—</span><div><strong>Слой обмена</strong><span>Сопоставление полей · проверка · аудит</span></div><span aria-hidden="true">—</span><div><strong>SOVA Systems</strong><span>Финансы · продажи · ресурсы</span></div></div><p class="vc-muted">Учебные операции выполняются в браузере. Реальные подключения проектируются после проверки конфигураций, API и полномочий клиента.</p><div class="vc-connector-grid">${connectors.map(connector=>panel(connector.name,`<p>${connector.type}</p><div class="vc-note"><span>${connector.scope}</span></div><p>${connector.sample}</p>${status(state.imports[connector.id]?'Учебные данные загружены':'Готов к учебному импорту',state.imports[connector.id]?'good':'neutral')}${state.imports[connector.id]?'':btn('Импортировать учебные данные',`data-import="${connector.id}"`)}`)).join('')}</div><div class="vc-two">${panel('Обмен при внедрении','<p>Согласуем источник и владельца каждого поля, частоту обмена и правила обработки расхождений. Отдельные серверные адаптеры позволяют подключать новые системы.</p>')}${panel('Защита обмена','<p>Отдельная учётная запись с минимальными правами. Ключи хранятся на сервере, обмен по защищённому каналу, повторные записи проверяются по идентификаторам. Ошибки и изменения регистрируются.</p>')}</div>`;
  }
  function showSecurity(){
    return `<div class="vc-two">${panel('Управление правами доступа','<div class="vc-tablewrap"><table class="vc-table"><thead><tr><th>Раздел</th><th>Собственник</th><th>Руководитель проектов</th><th>Кадры</th><th>HR</th><th>Продажи</th><th>Снабжение</th><th>Склад</th><th>Производство</th><th>Логистика</th><th>Финансы</th></tr></thead><tbody>'+sections.map(([id,label])=>'<tr><th>'+label+'</th>'+['owner','project','staffing','hr','sales','supply','warehouse','production','logistics','finance'].map(role=>'<td>'+ (permissions[role].includes(id)?'Доступ':'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p class="vc-muted">Переключите роль в меню, чтобы увидеть, какие разделы скрываются. Это учебная имитация доступа в браузере.</p>')}${panel('Защита при внедрении','<ul class="vc-security-list"><li><strong>Идентификация</strong><span>Именные аккаунты, MFA и завершение сессий.</span></li><li><strong>Доступ</strong><span>Серверная проверка разрешений и принцип минимальных прав.</span></li><li><strong>Хранение</strong><span>Шифрование при передаче, контроль ключей, хранение секретов на сервере.</span></li><li><strong>Изменения</strong><span>Журнал событий, подтверждение критических действий, резервное копирование и восстановление.</span></li></ul><p class="vc-muted">Выбор инфраструктуры и проверка мер защиты согласуются для конкретного предприятия.</p>')}</div>`;
  }
  function recordsForView(view){
    const docs=[['order',orderSteps,state.orderStage,['Договор','Спецификация','Заявка на материалы','Резерв','Заказ поставщику','Приходная накладная','Требование на выдачу','Производственное задание','Акт контроля качества','Приход готовой партии','Задание на перевозку','Подтверждение доставки','Счёт заказчику','Поступление оплаты']],['employee',employeeSteps,state.employeeStage,['Заявка на подбор','Интервью','Оффер','Передача в кадры','Приём на работу','Подтверждение выхода','План адаптации','Назначение на проект']]];
    const entries=docs.flatMap(([kind,steps,stage,names])=>steps.map((step,i)=>({kind,step,i,stage,name:names[i],next:steps[i+1]?.area})).filter(x=>x.step.area===view||(x.next===view&&x.i<x.stage)));
    if(!entries.length)return '';
    return panel('Рабочие документы','<div class="vc-tablewrap"><table class="vc-table"><thead><tr><th>Документ</th><th>Статус</th><th>Следующий получатель</th></tr></thead><tbody>'+entries.map(x=>'<tr><th><details><summary>'+(x.kind==='order'?'Д':'HR')+'-'+String(x.i+1).padStart(2,'0')+' · '+x.name+'</summary><p>'+escape(x.step.detail)+'</p></details></th><td>'+status(x.i<x.stage?'Оформлен':x.i===x.stage?'В работе':'Ожидается',x.i<x.stage?'good':'neutral')+'</td><td>'+(x.next?areaLabel(x.next):'Маршрут завершён')+'</td></tr>').join('')+'</tbody></table></div>');
  }
  const views={owner:showOwner,projects:showProjects,people:showPeople,staffing:showStaffing,hr:showHR,sales:showSales,supply:showSupply,warehouse:showWarehouse,production:showProduction,logistics:showLogistics,finance:showFinance,arnold:showArnold,history:showHistory,integrations:showIntegrations,security:showSecurity};
  function render(focus=false){
    const data=company();
    renderNav();
    const kpis=get('vc-kpis');
    kpis.hidden=state.role!=='owner';
    if(state.role==='owner')renderKpis(data);else kpis.replaceChildren();
    get('vc-view-title').textContent=sections.find(s=>s[0]===state.view)[1];
    get('vc-content').innerHTML=views[state.view](data)+recordsForView(state.view);
    if(focus)get('vc-view-title').focus({preventScroll:true});
  }
  function navigate(view){
    if(!views[view]||!allowed(view))return;
    state.view=view;state.activeIssue=null;state.pending=null;render(true);
  }
  function openIssue(index) {
    if(!events[index]||!allowed(workspaces[index]))return;
    state.view=workspaces[index];state.project='modern';state.activeIssue=index;state.pending=null;render();
    const card=root.querySelector('.vc-issue.expanded');
    if(card){card.scrollIntoView({behavior:'smooth',block:'nearest'});card.querySelector('button').focus({preventScroll:true});}
  }
  root.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button||!root.contains(button))return;
    const d=button.dataset;
    if(d.view){navigate(d.view);return;}
    if(d.project&&allowed('projects')){state.project=d.project;state.view='projects';state.activeIssue=null;state.pending=null;render(true);return;}
    if(d.issue!==undefined){openIssue(Number(d.issue));return;}
    if(d.issueInline!==undefined&&allowed(workspaces[Number(d.issueInline)])){
      const index=Number(d.issueInline);
      state.activeIssue=state.activeIssue===index?null:index;state.pending=null;render();return;
    }
    if(d.choice!==undefined){
      state.pending=Number(d.choice);
      const card=button.closest('.vc-issue');
      card.querySelectorAll('[data-choice]').forEach(choice=>{const selected=choice===button;choice.classList.toggle('selected',selected);choice.setAttribute('aria-pressed',String(selected));});
      card.querySelector('#vc-confirm').disabled=false;
      return;
    }
    if(button.id==='vc-confirm'){
      if(state.activeIssue===null||state.pending===null||!allowed(workspaces[state.activeIssue]))return;
      const index=state.activeIssue;
      const before=company();
      state.decisions[index]=state.pending;
      const after=company();
      const choice=events[index].choices[state.pending];
      state.history.unshift({title:choice.title,detail:'Договор А · изменение прибыли '+signed(after.profit-before.profit)+' · срок '+signedDays(after.modern.days-before.modern.days)});
      state.pending=null;state.activeIssue=null;render();
      get('vc-notice').textContent='Решение применено. Прогноз компании обновлён.';
      return;
    }
    if(d.lead&&allowed('sales')){
      const deal=allDeals().find(x=>x.id===d.lead);
      if(!deal||state.sales[deal.id])return;
      state.sales[deal.id]=true;state.history.unshift({title:deal.action,detail:deal.name+' · потенциальная выручка без изменений'});render();get('vc-notice').textContent='Следующий контакт запланирован.';return;
    }
    if(d.completeStage&&allowed('projects')){
      const project=company().rows.find(p=>p.id===d.completeStage);
      if(!project||project.id==='order')return;
      const schedule=projectSchedule(project);
      if(!schedule.current||stageBlockers(project,schedule).length)return;
      state.projectActual[project.id][schedule.index]={start:schedule.current.forecastStart,end:schedule.current.forecastEnd};
      state.projectProgress[project.id]++;
      state.history.unshift({title:'Этап завершён: '+schedule.current.name,detail:project.name+' · день '+schedule.current.forecastEnd});
      render();get('vc-notice').textContent='Этап отмечен выполненным. Календарный план обновлён.';return;
    }
    if(d.task&&allowed('projects')){
      if(d.task==='service'&&!state.serviceReady){state.serviceReady=true;state.history.unshift({title:'Акт подготовлен',detail:'Договор Б · ждёт согласования заказчика'});}
      if(d.task==='design'&&!state.designReady){state.designReady=true;state.history.unshift({title:'Проверка назначена',detail:'Договор В · внутренняя контрольная точка'});}
      render();get('vc-notice').textContent='Контрольная точка обновлена.';return;
    }
    if(d.leave&&allowed('staffing')&&state.leave===null&&['approve','reschedule'].includes(d.leave)){
      state.leave=d.leave;
      state.history.unshift({title:d.leave==='approve'?'Отпуск оформлен':'Отпуск перенесён по согласованию',detail:'Кадровый учёт · '+(d.leave==='approve'?'доступность договора А −24 ч':'текущий ресурс без изменений')});
      render();get('vc-notice').textContent='Кадровое событие зафиксировано, ресурс обновлён.';return;
    }
    if(d.flow){
      const kind=d.flow==='order'?'order':d.flow==='employee'?'employee':null;
      if(!kind)return;
      const steps=kind==='order'?orderSteps:employeeSteps;
      const key=kind==='order'?'orderStage':'employeeStage';
      const index=state[key];
      const step=steps[index];
      if(!step||Number(d.step)!==index||state.view!==step.area||!allowed(step.area)||flowInfo(steps,index,kind).blocked)return;
      state[key]++;
      state.history.unshift({title:step.done,detail:areaLabel(step.area)+' · '+step.detail});
      render();get('vc-notice').textContent=step.done+'. '+(steps[state[key]]?'Передано: '+areaLabel(steps[state[key]].area)+'.':'Маршрут завершён.');return;
    }
    if(d.collect&&allowed('finance')&&state.view==='finance'&&!state.receivablePaid){
      state.receivablePaid=true;
      state.history.unshift({title:'Поступила оплата просроченного счёта Б',detail:'600 000 ₽ · дебиторская задолженность уменьшена, остаток денег увеличен.'});
      render();get('vc-notice').textContent='Поступление отражено в денежном потоке.';return;
    }
    if(d.paySupplier&&allowed('finance')&&state.view==='finance'&&state.orderStage>=6&&!state.supplierPaid){
      state.supplierPaid=true;
      state.history.unshift({title:'Поставщику перечислена оплата',detail:'120 000 ₽ · уменьшение денежного остатка. Расход уже учтён в бюджете заказа.'});
      render();get('vc-notice').textContent='Оплата поставщику отражена в ДДС.';return;
    }
    if(d.supplyEvent&&allowed('supply')&&state.view==='supply'&&state.orderStage===5){
      if(d.supplyEvent==='delay'&&state.supplierDelay===0){
        state.supplierDelay=3;state.history.unshift({title:'Поставщик сообщил о задержке',detail:'Заказ Д · +3 рабочих дня к прогнозу исполнения и оплаты.'});
      }else if(['expedite','accept'].includes(d.supplyEvent)&&state.supplierDelay>0&&!state.supplierResolution){
        state.supplierResolution=d.supplyEvent;state.history.unshift({title:d.supplyEvent==='expedite'?'Ускоренная поставка согласована':'Новый срок поставки согласован',detail:d.supplyEvent==='expedite'?'Заказ Д · +30 000 ₽ к затратам, исходный срок восстановлен.':'Заказ Д · прогноз отгрузки сдвинут на три дня.'});
      }else return;
      render();get('vc-notice').textContent='План поставки, сроки и финансовый прогноз пересчитаны.';return;
    }
    if(d.import&&allowed('integrations')){
      const connector=connectors.find(c=>c.id===d.import);
      if(!connector||state.imports[connector.id])return;
      state.imports[connector.id]=true;state.history.unshift({title:'Импорт из '+connector.name,detail:connector.sample+' Учебная запись.'});
      render();get('vc-notice').textContent='Учебная запись импортирована. Связанные показатели обновлены.';return;
    }
    if(button.id==='vc-reset'){

      Object.assign(state,{view:'owner',project:'modern',decisions:{},pending:null,activeIssue:null,sales:{},serviceReady:false,designReady:false,history:[],imports:{},role:'owner',leave:null,employeeStage:0,orderStage:0,receivablePaid:false,supplierPaid:false,supplierDelay:0,supplierResolution:null,projectProgress:{modern:2,service:3,design:1,order:0},projectActual:{modern:{},service:{},design:{},order:{}}});
      get('vc-role').value='owner';
      render(true);get('vc-notice').textContent='Учебная компания возвращена к исходным данным.';
    }
  });
  get('vc-role').addEventListener('change',event=>{
    state.role=event.target.value;
    state.activeIssue=null;state.pending=null;
    if(!allowed(state.view))state.view=defaultViews[state.role];
    render(true);get('vc-notice').textContent='Представление изменено в соответствии с учебной ролью.';
  });
  const defaultViews={owner:'owner',project:'projects',staffing:'staffing',hr:'hr',sales:'sales',supply:'supply',warehouse:'warehouse',production:'production',logistics:'logistics',finance:'finance'};
  const anchorViews={dashboard:'owner',economics:'projects',people:'people',staffing:'staffing',hr:'hr',process:'projects',finance:'finance',sales:'sales',supply:'supply',warehouse:'warehouse',production:'production',logistics:'logistics',arnold:'arnold',integrations:'integrations',security:'security'};
  const requestedRole=new URLSearchParams(location.search).get('role');
  if(Object.hasOwn(permissions,requestedRole)){state.role=requestedRole;get('vc-role').value=requestedRole;state.view=defaultViews[requestedRole];}
  const initialView=anchorViews[location.hash.slice(1)];
  if(initialView&&allowed(initialView))state.view=initialView;
  window.addEventListener('hashchange',()=>{const next=anchorViews[location.hash.slice(1)];if(next)navigate(next);});
  render();
})();
