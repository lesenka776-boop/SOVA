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
  function derive(choices, includeNext = true) {
    const state = { ...initial };
    choices.forEach((choice, index) => {
      apply(state, events[index].shock);
      apply(state, events[index].choices[choice].effect);
    });
    if (includeNext && choices.length < events.length) apply(state, events[choices.length].shock);
    const capacityGap = Math.max(0, state.hours - state.capacity);
    const days = 20 + state.wait + Math.ceil(capacityGap / dailyCapacity);
    const balance = Math.max(0, state.revenue - advance);
    return { ...state, days, capacityGap, profit: state.revenue - state.cost,
      margin: (state.revenue - state.cost) / state.revenue * 100,
      settlement: days + state.paymentDays, receipt: Math.round(balance * state.immediateShare) };
  }
  const baseline = derive([], false);
  let choices = [];
  let pending = null;
  let feedback = null;
  const get = id => document.getElementById(id);
  const show = (element, visible) => { element.hidden = !visible; };
  function bar(label, value, maximum, display, color) {
    return `<div class="sim-bar"><div><span>${label}</span><strong>${display}</strong></div><div class="sim-track"><i style="--size:${Math.max(0, Math.min(100, value / maximum * 100))}%;--bar-color:${color}"></i></div></div>`;
  }
  function renderDashboard(state) {
    const metrics = [
      ['Прогноз прибыли', fmt(state.profit), signed(state.profit - baseline.profit), state.profit < baseline.profit],
      ['Маржа', decimals.format(state.margin) + '%', 'План 28%', state.margin < baseline.margin],
      ['Срок сдачи', state.days + ' раб. дн.', state.days === 20 ? 'По плану' : '+' + (state.days - 20) + ' дн. к плану', state.days > 20],
      ['Полный расчёт', 'День ' + state.settlement, fmt(state.receipt) + ' в день сдачи', state.settlement > baseline.settlement]
    ];
    get('sim-metrics').innerHTML = metrics.map(([label,value,delta,risk]) => `<div class="sim-kpi"><span>${label}</span><strong>${value}</strong><small class="${risk ? 'negative' : 'positive'}">${delta}</small></div>`).join('');
    const maxMoney = Math.max(state.revenue, state.cost, baseline.cost);
    get('sim-money').innerHTML = bar('Выручка',state.revenue,maxMoney,fmt(state.revenue),'#8765a0') + bar('Бюджет по плану',baseline.cost,maxMoney,fmt(baseline.cost),'#bca6c2') + bar('Прогноз затрат',state.cost,maxMoney,fmt(state.cost),'#ca7366');
    const maxHours = Math.max(state.hours, state.capacity);
    get('sim-capacity').innerHTML = bar('Потребность',state.hours,maxHours,state.hours+' ч','#8765a0')+bar('Доступно',state.capacity,maxHours,state.capacity+' ч','#70a489');
    get('sim-resource-note').textContent = state.capacityGap ? 'Не хватает ' + state.capacityGap + ' ч · срок скорректирован' : 'Резерв ' + (state.capacity-state.hours) + ' ч';
    get('sim-resource-note').className = state.capacityGap ? 'negative' : 'positive';
    const span = Math.max(state.settlement,baseline.settlement,20);
    get('sim-schedule').innerHTML = bar('Плановая сдача',20,span,'день 20','#bca6c2')+bar('Прогноз сдачи',state.days,span,'день '+state.days,'#8765a0')+bar('Полный расчёт',state.settlement,span,'день '+state.settlement,'#ca7366');
  }
  function render() {
    const index = choices.length;
    const done = index === events.length;
    const state = derive(choices);
    renderDashboard(state);
    get('sim-progress').textContent = done ? 'Все решения приняты' : 'Этап ' + (index+1) + ' из ' + events.length;
    get('sim-steps').innerHTML = events.map((event,i) => `<li class="${i<index?'complete':i===index?'current':''}" ${i===index?'aria-current="step"':''}><span>${i<index?'✓':i+1}</span><strong>${event.name}</strong></li>`).join('');
    show(get('sim-event'),!done);
    show(get('sim-finish'),done);
    show(get('sim-feedback'),!!feedback);
    get('sim-back').disabled = !choices.length;
    if (feedback) {
      get('sim-feedback-title').textContent = feedback.title;
      get('sim-feedback-text').textContent = feedback.text;
    }
    get('sim-history').innerHTML = choices.map((decision,i) => `<li><strong>${events[i].name}</strong><span>${events[i].choices[decision].title}</span></li>`).join('') || '<li>Пока решений нет</li>';
    if (done) {
      const passive = derive([1,2,2,1], false);
      const maxProfit = Math.max(state.profit,passive.profit,baseline.profit);
      get('sim-result-chart').innerHTML = '<h3>Прогноз прибыли по трём маршрутам</h3>' +
        bar('Ваши решения',state.profit,maxProfit,fmt(state.profit),'#70a489')+
        bar('Альтернативный маршрут',passive.profit,maxProfit,fmt(passive.profit),'#ca7366')+
        bar('Изначальный план',baseline.profit,maxProfit,fmt(baseline.profit),'#bca6c2');
      const compare = [
        ['Прогноз прибыли',fmt(state.profit),fmt(passive.profit),fmt(baseline.profit)],
        ['Маржа',decimals.format(state.margin)+'%',decimals.format(passive.margin)+'%', '28%'],
        ['Сдача',state.days+' дн.',passive.days+' дн.','20 дн.'],
        ['Полное поступление денег', 'День '+state.settlement,'День '+passive.settlement,'День 30']
      ];
      get('sim-compare').innerHTML = '<table><thead><tr><th>Показатель</th><th>Ваши решения</th><th>Альтернативный маршрут*</th><th>Изначальный план</th></tr></thead><tbody>'+compare.map(row=>'<tr>'+row.map((cell,i)=>i===0?'<th>'+cell+'</th>':'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
      get('sim-finish-text').textContent = 'Вы завершили цикл управления. Прогноз прибыли '+fmt(state.profit)+', сдача на '+state.days+'-й рабочий день. Сравните результат с исходным планом и альтернативным маршрутом.';
      return;
    }
    const event = events[index];
    get('sim-source').textContent = event.source;
    get('sim-title').textContent = event.title;
    get('sim-description').textContent = event.description;
    get('sim-facts').innerHTML = event.data.map(([label,value])=>`<div><span>${label}</span><strong>${value}</strong></div>`).join('');
    get('sim-options').innerHTML = event.choices.map((choice,i) => `<button type="button" class="sim-choice" data-choice="${i}" aria-pressed="${pending===i}"><span class="choice-dot" aria-hidden="true"></span><span><strong>${choice.title}</strong><small>${choice.detail}</small></span></button>`).join('');
    get('sim-confirm').disabled = pending===null;
    show(get('sim-choice-preview'),false);
  }

  get('sim-options').addEventListener('click', event => {
    const button = event.target.closest('[data-choice]');
    if (!button) return;
    pending = Number(button.dataset.choice);
    for (const choice of get('sim-options').querySelectorAll('[data-choice]')) choice.setAttribute('aria-pressed', String(choice===button));
    get('sim-confirm').disabled = false;
    const base = derive(choices);
    const next = derive([...choices,pending], false);
    get('sim-choice-preview').textContent = 'Если применить: прибыль ' + signed(next.profit-base.profit) + ' · сдача на ' + next.days + '-й день.';
    show(get('sim-choice-preview'),true);
  });
  get('sim-confirm').addEventListener('click', () => {
    if (pending===null || choices.length>=events.length) return;
    const index = choices.length;
    const before = derive(choices);
    const choice = events[index].choices[pending];
    choices.push(pending);
    const after = derive(choices,false);
    feedback = { title: choice.title, text: choice.feedback + ' Изменение прибыли: '+signed(after.profit-before.profit)+'. Срок на этом шаге: '+after.days+' раб. дн.' };
    pending = null;
    render();
    get('sim-feedback').focus();
  });
  function back() {
    if (!choices.length) return;
    choices.pop(); pending=null; feedback=null; render(); get('sim-title').focus();
  }
  get('sim-back').addEventListener('click', back);
  get('sim-finish-back').addEventListener('click', back);
  function reset() { choices=[]; pending=null; feedback=null; render(); get('sim-title').focus(); }
  get('sim-reset').addEventListener('click', reset);
  get('sim-retry').addEventListener('click', reset);
  render();
})();
