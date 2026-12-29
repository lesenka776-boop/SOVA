'use strict';
(()=>{
 const root=document.getElementById('assessment-live');if(!root)return;
 const groups=[
  {name:'Финансы',icon:'₽',service:'project-economics',product:'Экономика заказов и финансовая панель',reason:'Начните с связи выручки, расходов и поступлений. Согласуйте план-факт и правила расчёта прибыли.',url:'/demo/#finance',questions:[
   ['Вы знаете прибыль каждого заказа или направления до конца месяца?',['Нет, вижу только выручку или общую прибыль','По некоторым заказам, вручную','Да, регулярно вижу план, факт и прогноз']],
   ['Видите заранее, хватит ли денег на зарплаты, закупки и обязательства?',['Нет, узнаю по факту','Есть таблица, но обновляется нерегулярно','Да, есть актуальный платёжный календарь']]]},
  {name:'Продажи',icon:'↗',service:'automation',product:'Рабочее место продаж и контроль заявок',reason:'Соберите обращения, ответственных и следующий контакт. Измеряйте конверсию и причины потери клиентов.',url:'/demo/?role=sales#sales',questions:[
   ['Все обращения клиентов попадают в одно место?',['Нет, часть остаётся в чатах и звонках','Часть фиксируется, часть ведётся вручную','Да, у каждого обращения есть статус и ответственный']],
   ['Вы знаете, почему клиенты не покупают и когда менеджеры возвращаются к ним?',['Нет, причины неизвестны','Иногда выясняем при обсуждении','Да, причины и следующие контакты фиксируются']]]},
  {name:'Люди и загрузка',icon:'◉',service:'people',product:'Экономика персонала и планирование ресурсов',reason:'Сопоставьте загрузку, доступность и стоимость работы. Начните с одного подразделения или команды.',url:'/demo/#people',questions:[
   ['Понятно, кто чем занят и есть ли свободные ресурсы?',['Нет, выясняю у сотрудников','Есть списки задач, но загрузка не видна','Да, вижу назначения, сроки и доступность']],
   ['Можете обосновать, нужен ли ещё один сотрудник или достаточно изменить процесс?',['Нет, решение принимается по ощущениям','Частично, на основании отдельных показателей','Да, оцениваем объём работы, время и стоимость']]]},
  {name:'Связь процессов',icon:'⇄',service:'diagnostics',product:'Диагностика процессов и ответственности',reason:'Разберите путь одного заказа от обращения до оплаты. Найдите задержки, точки передачи и владельцев решения.',url:'/demo/#economics',questions:[
   ['При передаче работы между людьми или отделами понятны срок и ожидаемый результат?',['Нет, приходится уточнять и напоминать','Часть этапов регламентирована','Да, у этапов есть результат, ответственный и срок']],
   ['Узнаёте о риске срыва срока до того, как он наступает?',['Обычно узнаю после срыва','Иногда предупреждают заранее','Да, вижу отклонения и могу принять решение']]]},
  {name:'Автоматизация',icon:'⌘',service:'automation',product:'Автоматизация одного процесса',reason:'Выберите повторяемую операцию, согласуйте данные и права доступа. Проверьте пилот до расширения.',url:'/demo/#integrations',questions:[
   ['Сколько ручного переноса данных между таблицами и программами?',['Много, одни данные вводятся несколько раз','Часть обмена автоматизирована','Минимум, источники связаны и сверяются']],
   ['У руководителя есть актуальная картина без ручного сбора отчётов?',['Нет, отчёты собирают по запросу','Часть показателей обновляется автоматически','Да, показатели доступны и понятно, откуда они берутся']]]}
 ];
 const questions=groups.flatMap((g,gi)=>g.questions.map(([title,options])=>({gi,title,options})));
 const answers=Array(questions.length).fill(null);let index=0;let pendingSummary=null;
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const focus=()=>root.querySelector('h2[tabindex]')?.focus({preventScroll:true});
 function render(){
  let q=questions[index],g=groups[q.gi];
  root.innerHTML='<div class="assessment-frame"><aside class="assessment-side"><img src="/assets/owl.webp" width="48" height="58" alt=""><p class="eyebrow">SOVA Systems</p><h2>Карта бизнеса</h2><p>Пять направлений. Десять вопросов.</p><ol>'+groups.map((x,i)=>'<li class="'+(i===q.gi?'active':'')+'"><span>'+x.icon+'</span>'+x.name+'</li>').join('')+'</ol><small>Ответы не отправляются автоматически.</small></aside><div class="assessment-main"><div class="assessment-progress"><span>Вопрос '+(index+1)+' из '+questions.length+'</span><span>'+Math.round(answers.filter(x=>x!==null).length/questions.length*100)+'% заполнено</span></div><div class="assessment-track"><i style="width:'+((index+1)/questions.length*100)+'%"></i></div><p class="eyebrow">'+g.name+'</p><h2 tabindex="-1">'+esc(q.title)+'</h2><div class="assessment-options" role="group" aria-label="Ответ">'+q.options.map((x,i)=>'<button type="button" data-answer="'+i+'" aria-pressed="'+(answers[index]===i)+'"><span>'+esc(x)+'</span><span class="assessment-radio" aria-hidden="true"></span></button>').join('')+'<button type="button" data-answer="-1" aria-pressed="'+(answers[index]===-1)+'"><span>Не относится к моему бизнесу / не знаю</span><span class="assessment-radio" aria-hidden="true"></span></button></div><div class="assessment-controls"><button type="button" data-prev '+(index===0?'disabled':'')+'>← Назад</button><button type="button" class="button" data-next '+(answers[index]===null?'disabled':'')+'>'+(index===questions.length-1?'Получить результат':'Далее →')+'</button></div></div></div>';
  focus();
 }
 function finish(){
  window.sovaGoal?.("sova_assessment_completed");
  const scores=groups.map((g,i)=>{const values=answers.slice(i*2,i*2+2).filter(x=>x>=0);return {...g,n:values.length,score:values.reduce((sum,x)=>sum+x,0),max:values.length*2};});
  const ranked=scores.filter(x=>x.n).sort((a,b)=>a.score/a.max-b.score/b.max),priority=ranked[0];
  const allGood=ranked.length>0&&ranked.every(x=>x.score===x.max);
  const label=x=>!x.n?'Нет оценки':x.score/x.max<.5?'Приоритет':x.score/x.max<1?'Развивать':'Сильная сторона';
  const equal=priority?ranked.filter(x=>x.score/x.max===priority.score/priority.max).map(x=>x.name):[];
  const summary=scores.map(x=>x.name+': '+(x.n?x.score+'/'+x.max:'нет оценки')).join('; ');
  const service=priority&&!allGood?priority.service:'diagnostics';
  const config='Самодиагностика SOVA. '+summary+'. '+(allGood?'Все оцененные направления устойчивы.':priority?'Приоритет: '+equal.join(', ')+'.':'Недостаточно ответов.');
  pendingSummary={service,config};const url='/contact/?'+new URLSearchParams({service,assessment:'1'});
  root.innerHTML='<div class="assessment-result"><div class="assessment-result-top"><div><p class="eyebrow">Ваш предварительный результат</p><h2 tabindex="-1">Карта управленческих процессов</h2><p>Баллы отражают ваши ответы, а не финансовый аудит. 0 — процесс не выстроен, 2 — выстроен, по каждому вопросу.</p></div><img src="/assets/owl.webp" width="64" height="78" alt=""></div><div class="assessment-result-grid"><div class="assessment-score-list">'+scores.map(x=>'<article><div><strong>'+x.name+'</strong><span>'+label(x)+'</span></div><div class="assessment-score-track"><i class="'+(!x.n?'unknown':x.score/x.max<.5?'risk':x.score/x.max<1?'mid':'good')+'" style="width:'+(x.n?x.score/x.max*100:0)+'%"></i></div><small>'+(x.n?x.score+' из '+x.max+' баллов':'Недостаточно данных')+'</small></article>').join('')+'</div><div class="assessment-recommendation"><p class="eyebrow">С чего начать</p><h3>'+esc(allGood?'Проверить устойчивость процессов':priority?priority.product:'Уточнить исходную ситуацию')+'</h3>'+(equal.length>1&&!allGood?'<small>Равный приоритет: '+esc(equal.join(', '))+'. Начать можно с предложенного направления.</small>':'')+'<p>'+esc(allGood?'По оценённым направлениям видимых слабых мест нет. Можно проверить показатели и выявить резервы на конкретном процессе.':priority?priority.reason:'Вы пропустили вопросы. Опишите задачу, чтобы определить подходящий формат.')+'</p>'+(priority&&!allGood?'<a class="button secondary" href="'+priority.url+'">Посмотреть пример решения</a>':'')+'<a class="button" href="'+esc(url)+'" data-assessment-contact>Обсудить результат с SOVA</a><small>Передача результатов — только при отправке заявки.</small></div></div><div class="assessment-controls"><button type="button" data-print>Сохранить / распечатать</button><button type="button" data-restart>Пройти заново</button><button type="button" data-review>Изменить ответы</button></div></div>';
  focus();
 }
 root.addEventListener('click',e=>{const a=e.target.closest('[data-assessment-contact]');if(a&&pendingSummary){try{sessionStorage.setItem('sova-assessment',JSON.stringify(pendingSummary));}catch{}return;}const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.hasAttribute('data-answer')){answers[index]=Number(b.dataset.answer);root.querySelectorAll('[data-answer]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));root.querySelector('[data-next]').disabled=false;root.querySelector('.assessment-progress span:last-child').textContent=Math.round(answers.filter(x=>x!==null).length/questions.length*100)+'% заполнено';}
  else if(b.hasAttribute('data-next')&&answers[index]!==null){if(index===questions.length-1)finish();else{index++;render();}}
  else if(b.hasAttribute('data-prev')&&index>0){index--;render();}
  else if(b.hasAttribute('data-print')){window.print();}
  else if(b.hasAttribute('data-restart')){answers.fill(null);index=0;render();}
  else if(b.hasAttribute('data-review')){index=0;render();}
 });
 render();
})();
