from pathlib import Path
from html import escape as e
from PIL import Image
import json
from hashlib import sha256

domain = 'https://zhiltsova.site'
nav = [('systems','Systems'),('digital','Digital'),('industries','Отрасли'),('projects','Портфолио'),('demo','Демо'),('pricing','Стоимость'),('insights','База знаний')]
pages = []
def asset_url(name):
    version = sha256(Path('assets', name).read_bytes()).hexdigest()[:12]
    return f'/assets/{name}?v={version}'
css_url = asset_url('site.css')
js_url = asset_url('site.js')
def link(path, label, cls=''):
    return f'<a class="{cls}" href="{path}">{label}</a>'
def button(path,label): return link(path,label,'button')
def band(body): return f'<section class="band"><div class="wrap">{body}</div></section>'
def rows(entries):
    return '<div class="rows">'+''.join(f'<article class="row"><h3>{title}</h3><p>{desc}</p>{link(url, action) if url else ""}</article>' for title,desc,url,action in entries)+'</div>'
def visual_bars(items, maximum, note=''):
    bars = ''.join(f'<div class="vbar"><span>{label}</span><div class="vtrack"><i style="--value:{value/maximum*100:.3f}%;--tone:{color}"></i></div><strong>{display}</strong></div>' for label,value,display,color in items)
    return f'<figure class="vfigure bars-figure"><div class="vbars">{bars}</div>{f"<figcaption>{note}</figcaption>" if note else ""}</figure>'
def visual_flow(steps, note=''):
    items=''.join(f'<li><span class="flow-index">{index+1:02}</span><strong>{label}</strong><span>{owner}</span></li>' for index,(label,owner) in enumerate(steps))
    return f'<figure class="vfigure flow-figure"><ol class="vflow">{items}</ol>{f"<figcaption>{note}</figcaption>" if note else ""}</figure>'
def visual_screen(name, alt, note=''):
    w,h=Image.open(Path('assets',name)).size
    return f'<figure class="vfigure screen-figure"><div class="screen-frame"><div class="screen-chrome" aria-hidden="true"><i></i><i></i><i></i></div><img src="{asset_url(name)}" width="{w}" height="{h}" loading="lazy" alt="{e(alt)}"></div>{f"<figcaption>{note}</figcaption>" if note else ""}</figure>'
project_visual=visual_bars([('Выручка',5,'5,00 млн ₽','#9b77a1'),('Бюджет',3.6,'3,60 млн ₽','#8d7196'),('Прогноз затрат',4.05,'4,05 млн ₽','#d37666')],5,'Учебные данные · перерасход 450 000 ₽')
process_visual=visual_flow([('Заявка','Продажи'),('Смета','Руководитель проекта'),('Исполнение','Команда'),('Закрытие','Финансы')])
staff_visual=visual_bars([('Продуктивное',72,'72%','#8d7196'),('Вспомогательное',16,'16%','#c0a3ba'),('Простои',12,'12%','#d37666')],100,'Учебное распределение рабочего времени')
search_visual=visual_bars([('Визиты',1200,'1 200','#8d7196'),('Целевые действия',120,'120','#b59ab8'),('Заявки',24,'24','#d37666')],1200,'Учебные данные · конверсия в заявку 2%')
web_visual=visual_screen('eurobalance.webp','Корпоративный сайт Евробаланс','Опубликованный сайт')
brand_visual=visual_screen('work3.webp','Концепция фирменного стиля Fleur','Пример визуальной концепции')
app_visual=visual_screen('case-screen-staffing.webp','График отпусков с проверкой пересечений','Условные данные')
service_visuals={'diagnostics':visual_flow([('Найти отклонение','Факт'),('Найти причину','Диагностика'),('Выбрать действие','Решение')]),'people':staff_visual,'project-economics':project_visual,'operations':process_visual,'automation':app_visual,'websites':web_visual,'search':search_visual,'brand':brand_visual}
def page(path,title,desc,eyebrow,body,extra='',action='',service=False,headline=None):
    url=domain+path
    name=title+' — SOVA'
    schema={'@context':'https://schema.org','@type':'Service' if service else 'WebPage','name':title,'description':desc,'url':url,'inLanguage':'ru-RU'}
    if service: schema.update(provider={'@type':'Organization','name':'SOVA Business & Digital Solutions','url':domain},areaServed='RU')
    menu=''.join(f'<a href="/{key}/"'+(' aria-current="page"' if path==f'/{key}/' else '')+f'>{label}</a>' for key,label in nav)
    hero=f'<div><p class="eyebrow">{eyebrow}</p><h1>{headline or title}</h1><p>{desc}</p>{action}</div>'
    file=Path(path.strip('/')+('/index.html' if path.endswith('/') else '')) if path!='/' else Path('index.html')
    file.parent.mkdir(parents=True,exist_ok=True)
    file.write_text(f'''<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(name)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{url}"><meta property="og:type" content="website"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="SOVA Business &amp; Digital Solutions"><meta property="og:title" content="{e(name)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{domain}/assets/share.png"><link rel="icon" href="/assets/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="{css_url}"><script type="application/ld+json">{json.dumps(schema,ensure_ascii=False)}</script><script defer src="{js_url}"></script></head><body><a class="skip" href="#main">К содержанию</a><header class="top"><div class="wrap bar"><a class="brand" href="/" aria-label="SOVA, главная"><img src="/assets/owl.webp" alt="" width="37" height="40">SOVA</a><button type="button" class="menubtn" aria-expanded="false" aria-controls="nav">Меню</button><nav class="nav" id="nav" aria-label="Основная навигация">{menu}<a href="/contact/">Контакты</a></nav></div></header><main id="main"><section class="hero {'home' if path=='/' else ''}"><div class="wrap {'hero-grid' if extra else ''}">{hero}{extra}</div></section>{body}</main><footer class="bottom"><div class="wrap"><a class="brand" href="/"><img src="/assets/owl.webp" alt="" width="37" height="40">SOVA</a><small>Business &amp; Digital Solutions</small><a href="/contact/">Контакты</a><a href="/policy.html">Политика конфиденциальности</a><button type="button" class="secondary" id="analytics">Подключить аналитику</button></div></footer></body></html>''')
    pages.append(url)
def cta(service): return button('/contact/?service='+service,'Обсудить задачу')

systems=[
('diagnostics','Операционная диагностика','Решения возвращаются к собственнику, сроки сдвигаются, а причина теряется между отделами.','Для компаний, где рост объёма работы обострил проблемы с передачей задач и ответственностью.','Разбираем несколько завершённых и текущих заказов, сверяем сроки и проводим интервью с участниками.','Оргструктура, выборка заказов, журналы согласований и отчёты по срокам.','Карта процесса, причины отклонений и приоритеты изменений с ответственными.','Выбрать первые изменения, которые сократят ожидание и разгрузят руководителя.','Сверяем длительность этапов и долю возвратов до и после пилота.','Зависит от количества процессов, подразделений и глубины проверки.'),
('people','Экономика персонала','ФОТ растёт, а собственник не видит, где нужен ещё один человек и где время уходит на ожидание.','Для проектных, производственных и сервисных команд с разной загрузкой по ролям.','Выделяем продуктивные, вспомогательные и потерянные часы, привязываем расходы к ролям и моделируем загрузку.','Табели, начисления и взносы, задания, роли и данные об ожидании. На первом этапе подойдут агрегаты.','Модель полной стоимости часа, карта загрузки и сценарии найма или перераспределения.','Сравнить стоимость найма, переработок и перераспределения задач.','Сопоставляем часы, выпуск и стоимость часа по сопоставимым периодам.','Зависит от количества ролей, источников и периодов расчёта.'),
('project-economics','Экономика проектов','Выручка выполнена по плану, но маржа падает из-за дополнительных работ и перерасхода часов.','Для подрядчиков, проектных бюро и B2B-сервисов с договорными этапами.','Собираем базовый бюджет, связываем часы и расходы с заказами, считаем прогноз до завершения.','Договорные цены, сметы, табели, прямые расходы, правила распределения косвенных затрат.','План-факт по заказам, прогноз маржи и пороги для вмешательства.','Решить, когда согласовать допработы, пересчитать ставку или изменить состав команды.','Проверяем сверку затрат, своевременность прогноза и причины отклонений.','Зависит от структуры заказов и состояния учёта.'),
('operations','Операционная система','С ростом компании задачи переходят между отделами без понятного владельца и срока.','Для компаний с несколькими подразделениями, которым нужен общий порядок работы.','Описываем процессы, распределяем роли, настраиваем контрольные точки и управленческий ритм. Подбираем KPI, когда для них есть надёжные данные.','Описание ролей, текущие регламенты, примеры решений и фактические показатели работы.','Целевая оргструктура, матрица ответственности, правила эскалации, KPI и план внедрения.','Делегировать решения, определить владельцев процессов и согласовать работу подразделений.','На пилоте измеряем время согласования, соблюдение сроков и повторные эскалации.','По числу процессов и объёму сопровождения внедрения.'),
('automation','Управленческие приложения','Отчёт живёт в нескольких таблицах, а руководитель видит отклонения после закрытия месяца.','Для команд с повторяемыми операционными и кадровыми процессами, где данные уже можно связать.','Определяем источники и права доступа, прототипируем дашборд, автоматизируем сбор данных и тестируем на пилоте.','Примеры отчётов, структура источников, роли доступа и частота обновления.','Рабочее приложение или дашборд, правила сверки, инструкция и передача доступа.','Отслеживать загрузку, сроки, затраты и исключения в одном рабочем пространстве.','Проверяем сверку с источниками, обработку исключений и время выпуска отчёта.','По интеграциям, ролям и сложности правил.')]
digital=[
('websites','Корпоративные сайты и лендинги','Покупатель не может быстро понять, какие задачи компания берёт и как передать запрос.','Для B2B-компаний, которым нужен сайт для входящих обращений и работы отдела продаж.','Разбираем сценарии покупки, согласуем структуру и тексты, разрабатываем, проверяем и публикуем сайт.','Перечень услуг, примеры проектов, типовые вопросы клиентов, материалы бренда.','Адаптивный сайт, формы, базовое SEO, исходники и доступы.','Выбрать приоритетные услуги и измерять обращения по каждой.','Проверяем сценарии обращения, загрузку на смартфоне и события аналитики.','По типу сайта, количеству страниц и интеграциям.'),
('search','SEO, карты и аналитика','Сайт опубликован, но непонятно, по каким запросам его находят и какие каналы дают обращения.','Для компаний с действующим сайтом или новым запуском.','Проверяем индексацию и структуру, собираем запросы, настраиваем карты и цели аналитики.','Адрес сайта, доступы к панели вебмастера и аналитике, регионы и услуги.','План исправлений, настроенные цели, карточки организации и отчёт по источникам.','Определить, какие страницы развивать и какой канал проверять следующим.','Сверяем индексацию, видимость и регистрации целевых действий.','Разовый запуск или ежемесячное ведение по согласованному объёму.'),
('brand','Айдентика и коммерческие тексты','Предложение компании трудно объяснить, а сайт, презентации и соцсети выглядят разрозненно.','Для B2B-услуг и сервисных компаний, готовящих запуск или обновление бренда.','Разбираем аргументы клиентов, проектируем визуальные и текстовые решения, согласуем прототипы.','Описание бизнеса, аудитории, конкурентов, примеры текущих материалов.','Логотип и правила использования либо тексты под согласованные носители.','Согласовать единое предложение и использовать его в продажах и на сайте.','Проверяем читаемость, соответствие носителям и понятность предложения.','По числу носителей, текстов и раундов согласования.')]
def listing(group):
    return '<div class="visual-list">'+''.join(f'<article class="visual-item">{service_visuals[slug]}<div><h3>{title}</h3><p>{desc}</p>{link(f"/services/{slug}/", "Подробнее")}</div></article>' for slug,title,desc,*_ in group)+'</div>'
for group,label in [(systems,'SOVA Systems'),(digital,'SOVA Digital')]:
    for slug,title,desc,*info in group:
        headings=['Для каких компаний','Решение SOVA','Какие данные понадобятся','Что получит заказчик','Какие решения станут возможны','Как проверяем результат','Как формируется стоимость']
        page(f'/services/{slug}/',title,desc,label,band(f'<div class="service-situation"><span class="stage-name">Ситуация</span><h2>{desc}</h2><span class="stage-name">Решение SOVA</span><p>{info[1]}</p></div><div class="result-feature">{service_visuals[slug]}<section class="surface outcome"><h2>Что вы получите</h2><p>{info[3]}</p><p>{info[4]}</p></section></div><div class="reading">'+''.join(f'<h2>{head}</h2><p>{para}</p>' for i,(head,para) in enumerate(zip(headings,info)) if i not in (1,3,4))+cta(slug)+'</div>'),action=cta(slug),service=True)
board='''<aside class="board" id="owner-board"><p class="eyebrow">Демо · учебные данные</p><div class="switch" aria-label="Управленческие сценарии"><button type="button" data-scene="projects" aria-pressed="true">Проекты</button><button type="button" data-scene="people" aria-pressed="false">Команда</button><button type="button" data-scene="digital" aria-pressed="false">Заявки</button></div><div id="scene" aria-live="polite"><h2>Маржа снижается до закрытия проекта</h2><div class="mini-chart" role="img" aria-label="Маржа по плану 28%, по прогнозу 19%"><div><span>План</span><i style="--bar:100%"></i><b>28%</b></div><div><span>Прогноз</span><i style="--bar:68%"></i><b>19%</b></div></div><p>Проверьте перерасход часов и согласуйте дополнительные работы до следующего этапа.</p></div><a id="scene-follow" href="/demo/#economics">Открыть модель</a></aside>'''
euro_url='https://eurobalance.lesenka776.chatgpt.site/'
owl='<figure class="owl-panel"><img src="/assets/owl.webp" alt="Фирменная сова SOVA" width="370" height="465" fetchpriority="high"><figcaption><span>SOVA Systems · SOVA Digital</span><a href="/demo/">Открыть демо</a></figcaption></figure>'
deliverables=f"""<h2>Что вы получите на руки</h2><div class="deliverables visual-deliverables">
<article class="deliverable"><p class="eyebrow">Экономика проектов</p><h3>Прогноз прибыли по каждому заказу</h3>{project_visual}<p>Таблица план-факта, прогноз затрат и заказы, требующие решения.</p><a href="/demo/#economics">Проверить расчёт</a></article>
<article class="deliverable"><p class="eyebrow">Управление</p><h3>Карта процессов и ответственности</h3>{process_visual}<p>Этапы, владельцы решений и правила передачи задач.</p><a href="/demo/#process">Посмотреть процесс</a></article>
<article class="deliverable"><p class="eyebrow">SOVA Digital</p><h3>Опубликованный сайт и доступы</h3>{web_visual}<p>Структура услуг, рабочая форма, исходники и доступы.</p><a href="/projects/#eurobalance">Посмотреть выполненный проект</a></article></div>"""

def euro_case():
    return f"""<div class="split" id="eurobalance"><div><p class="eyebrow">Опубликованный проект · бухгалтерские услуги</p><h2>Евробаланс</h2><dl class="case-notes"><div><dt>Задача</dt><dd>Дать предпринимателю возможность заранее разобраться в бухгалтерских услугах и записаться на консультацию.</dd></div><div><dt>Что сделала SOVA</dt><dd>Разработала и опубликовала сайт с услугами, ориентирами по стоимости и маршрутом обращения.</dd></div><div><dt>Что получил заказчик</dt><dd>Работающий корпоративный сайт, который можно отправить потенциальному клиенту. На нём есть состав услуг и способы связаться с бухгалтерской компанией.</dd></div></dl>{button(euro_url,'Открыть сайт Евробаланса')}</div><figure class="case-web"><a href="{euro_url}" aria-label="Открыть опубликованный сайт Евробаланс"><img src="/assets/eurobalance.webp" loading="lazy" width="1120" height="758" alt="Первый экран опубликованного сайта бухгалтерской компании Евробаланс"></a><figcaption>Скриншот опубликованного сайта</figcaption></figure></div>"""
internal_projects = [
 ('Рабочее приложение', 'Кадровое рабочее пространство',
  'Табель, отпуска и кадровые события нужно вести в одном месте, а изменения — проверять перед записью.',
  'Собрали приложение с табелем и графиком отпусков. Помощник разбирает запрос обычным языком, показывает конфликты и готовит запись на подтверждение.',
  'Кадровый специалист видит подготовленное изменение и может проверить его до внесения в учёт.',
  [('Запрос', 'Перенести отпуск'), ('Проверка', 'Проверить пересечения'), ('Решение', 'Подтвердить изменение')]),
 ('Пилотный сценарий', 'Арнольд · помощник для решений',
  'Руководителю нужно понять, готова ли заявка к передаче и какие вводные ещё нужно запросить.',
  'Подключили к пилоту карточку решения. Она показывает подтверждённые факты, недостающие данные, риск и рекомендуемый шаг.',
  'Перед передачей заявки руководитель видит основание рекомендации и сам подтверждает действие.',
  [('Факт', 'Техническое задание получено'), ('Риск', 'Исходных данных не хватает'), ('Решение', 'Запросить уточнение')]),
 ('Прототип', 'Рабочее место для продаж',
  'При возвращении к старой сделке менеджеру нужно восстановить контекст и наметить следующий контакт.',
  'Собрали интерфейс с коммерческими предложениями, причинами отказа, подсказками для повторного контакта и статусами.',
  'Менеджер получает карточку для подготовки разговора и может зафиксировать, когда вернуться к сделке.',
  [('Контекст', 'Открыть предложение'), ('Подготовка', 'Уточнить причину отказа'), ('Действие', 'Назначить повторный контакт')]),
 ('Внутренняя разработка', 'Планер выездов инженеров',
  'При планировании выезда нужно сопоставить занятость инженеров, время в дороге и работы на объектах.',
  'Собрали календарь выездов с раздельной разметкой дороги, работы на объекте и отсутствий.',
  'Руководитель видит занятость команды на одном экране и может проверить пересечения перед назначением нового выезда.',
  [('Заявка', 'Выбрать объект'), ('Планирование', 'Проверить занятость'), ('График', 'Зафиксировать выезд')]),
]
def internal_cases():
    parts = ['<div id="internal"><p class="eyebrow">Внутренние разработки</p><h2>Приложения для работы команды</h2><p>Данные на экранах обезличены.</p><div class="internal-grid">']
    covers = ('staffing', 'arnold', 'sales', 'validation')
    for cover,(status,title,task,solution,result,steps) in zip(covers,internal_projects):
        flow = ''.join(f'<li><span>{label}</span><b>{step}</b></li>' for label,step in steps)
        image = f'case-screen-{cover}.webp'
        with Image.open(Path('assets', image)) as screenshot:
            width, height = screenshot.size
        parts.append(f'''<article class="internal-case">
        <figure class="internal-cover"><a href="{asset_url(image)}" target="_blank" rel="noopener" aria-label="Открыть экран: {e(title)}"><img src="{asset_url(image)}" width="{width}" height="{height}" loading="lazy" decoding="async" alt="{e(title)} — обезличенный экран"></a></figure>
        <div class="internal-content"><h3>{title}</h3><p>{result}</p>
        <details class="case-details"><summary>Задача и решение</summary>
        <dl class="case-notes"><div><dt>Задача</dt><dd>{task}</dd></div><div><dt>Что сделали</dt><dd>{solution}</dd></div></dl>
        <figure class="workflow"><figcaption>Сценарий работы</figcaption><ol>{flow}</ol></figure>
        </details></div></article>''')
    return ''.join(parts)+'</div></div>'

page('/','Управление бизнесом и сайты, которые ведут к заявке','Помогаем собственникам понять, какие проекты приносят прибыль, где буксует работа и как клиент доходит до заявки. Проектируем систему управления и корпоративные сайты.','SOVA Business & Digital Solutions',band(deliverables)+band(internal_cases())+band(euro_case())+'<section class="band showcase"><div class="wrap split"><div><p class="eyebrow">Интерактивная модель</p><h2>Какое решение примете вы?</h2><p>Выберите сценарий. Сопоставьте цифры и посмотрите, на каком этапе стоит вмешаться.</p></div>'+board+'</div></section>',owl,'<div class="actions">'+cta('diagnostics')+link('/projects/','Смотреть кейсы','button secondary')+'</div>',headline='Увидеть, где бизнес <em>теряет деньги</em>')
page('/systems/','Управляйте экономикой работы','Разберитесь, сколько стоит работа команды, какие заказы теряют маржу и какие решения можно делегировать.','SOVA Systems',band('<h2>Решения для собственника</h2>'+listing(systems))+band(button('/demo/','Открыть демонстрации')),action=cta('diagnostics'))
page('/digital/','Сайт, который помогает продавать сложные услуги','Выстройте понятный маршрут от поиска подрядчика до заявки с предметом обращения. Измеряйте, какие услуги и источники приводят запросы.','SOVA Digital',band('<h2>Цифровые услуги</h2>'+listing(digital))+band('<div class="actions">'+button('/calculator/','Рассчитать стоимость')+link('/projects/','Портфолио','button secondary')+'</div>'),action=cta('websites'))
industry_scenarios = [
    ('engineering','Инжиниринг и подряд',
     'Контракт должен оставаться прибыльным до сдачи объекта. Руководитель видит отклонения по срокам, стоимости и ресурсам.',
     [
      ('Работы идут, но прибыль по договору тает',
       'Смета согласована, однако фактические часы и закупки растут. О перерасходе становится известно при закрытии заказа.',
       'Связываем договорную выручку, лимиты сметы, фактические трудозатраты и оценку оставшихся работ. Показываем прогноз прибыли и причину отклонения по каждому объекту.',
       'Собственник видит, где нужно пересогласовать дополнительные работы, состав команды или сроки до завершения заказа.',
       visual_bars([('Выручка',5,'5,00 млн ₽','#8d7196'),('Бюджет',3.6,'3,60 млн ₽','#b59ab8'),('Прогноз затрат',4.05,'4,05 млн ₽','#d37666')],5,'Учебный пример · прогноз прибыли 950 000 ₽ · перерасход 450 000 ₽'),
       '/services/project-economics/','Экономика проекта'),
      ('Два объекта претендуют на одного специалиста',
       'Проектировщики, инженеры и выездные специалисты распределяются по договорённостям. Пересечения выясняются слишком поздно.',
       'Создаём единый календарь работ, дороги и отсутствий с доступностью сотрудников. Сверяем плановые назначения с фактической загрузкой.',
       'Руководитель видит свободные окна, согласует замену или перенос и понимает, какие ресурсы нужны на следующем этапе.',
       visual_screen('case-screen-validation.webp','Календарь работы инженеров и выездов','Календарь на условных данных'),
       '/services/people/','Посмотреть решение для ресурсов'),
     ]),
    ('manufacturing','Производство',
     'Выпуск зависит от материалов, оборудования, людей и передачи смен. Управление должно показывать причины отклонений.',
     [
      ('Линия простаивает, план выпуска срывается',
       'В конце смены видно отставание, но неизвестно, сколько времени ушло на ожидание материала, наладку или ремонт.',
       'Фиксируем время производственной работы и потерь по причинам. Связываем журнал событий с планом выпуска, владельцем проблемы и сроком устранения.',
       'Начальник производства выбирает первоочередную причину для устранения и сравнивает время потерь после изменения.',
       visual_bars([('Работа',360,'360 мин','#8d7196'),('Ожидание материала',60,'60 мин','#d37666'),('Наладка',40,'40 мин','#b59ab8'),('Ремонт',20,'20 мин','#c09c9a')],480,'Учебный пример · смена 480 мин · потери 120 мин'),
       '/services/diagnostics/','Диагностика процессов'),
      ('Задание передано, но никто не отвечает за результат',
       'Согласование сырья, выпуск задания и контроль качества проходят через несколько ролей. При задержке руководитель вручную выясняет статус.',
       'Встраиваем контрольные точки и понятную ответственность. Каждый этап содержит владельца, результат, срок и условие передачи.',
       'Руководитель видит этап с задержкой, ответственную роль и действие, которое разблокирует выпуск.',
       visual_flow([('План выпуска','Руководитель производства'),('Материал готов','Снабжение'),('Изготовление','Мастер участка'),('Контроль и передача','Ответственный за качество')],'Пример маршрута производственного задания'),
       '/services/operations/','Операционная система'),
     ]),
    ('b2b','B2B-сервисы',
     'Услуги продаются и выполняются силами специалистов. Важно одновременно управлять стоимостью их времени и входящими обращениями.',
     [
      ('Команда занята, а новый заказ некому выполнять',
       'Руководитель видит общую занятость, но не различает оплачиваемую работу, внутренние задачи и ожидание клиента. Возникает вопрос о найме.',
       'Разделяем фонд времени по видам работ, рассчитываем полную стоимость продуктивного часа и моделируем загрузку по ролям.',
       'Можно сравнить найм с перераспределением задач, обоснованно оценить стоимость услуги и увидеть резерв времени.',
       visual_bars([('Работа по заказам',72,'72%','#8d7196'),('Внутренние задачи',16,'16%','#b59ab8'),('Ожидание',12,'12%','#d37666')],100,'Учебный пример · 28% времени вне оплачиваемой работы'),
       '/services/people/','Экономика персонала'),
      ('Клиент получил предложение и исчез',
       'Коммерческие предложения отправляются, но повторные контакты не планируются: старые сделки теряются в таблицах и чатах.',
       'Объединяем карточку сделки, причину отказа, историю контактов и следующий шаг. Помощник выделяет предложения, к которым стоит вернуться.',
       'Менеджер получает понятный список действий, руководитель видит сделки без следующего контакта и контролирует движение воронки.',
       visual_screen('case-screen-sales.webp','Помощник менеджера с показателями и сделками','Экран с условными данными'),
       '/services/automation/','Управленческие приложения'),
     ]),
]
def industry_content():
    navigation = '<nav class="industry-nav" aria-label="Выберите отрасль">'+''.join(link('#'+key,title) for key,title,_,_ in industry_scenarios)+'</nav>'
    content=['<section class="industry-jump"><div class="wrap">'+navigation+'</div></section>']
    for key,title,summary,scenarios in industry_scenarios:
        cards=[]
        for problem,situation,solution,result,visual,url,label in scenarios:
            cards.append(f'<article class="scenario"><div class="scenario-copy"><h3>{problem}</h3><div class="scenario-stage"><span class="stage-name">Ситуация</span><p>{situation}</p></div><div class="scenario-stage"><span class="stage-name">Решение SOVA</span><p>{solution}</p></div></div><div class="scenario-visual">{visual}<div class="scenario-result"><span class="stage-name">Что получает собственник</span><p>{result}</p>{link(url,label)}</div></div></article>')
        content.append(band(f'<header class="industry-heading" id="{key}"><h2>{title}</h2><p>{summary}</p></header>'+''.join(cards)))
    return ''.join(content)+band('<div class="result-feature"><h2>Столкнулись с похожей ситуацией?</h2><div><p>Опишите свой процесс, где возникает задержка и какое решение требуется руководителю.</p>'+cta('diagnostics')+'</div></div>')
page('/industries/','Решения для вашей отрасли','Выберите знакомую ситуацию. Посмотрите, как мы предлагаем её решить и какой управленческий результат вы сможете получить.','Отраслевые решения',industry_content())

tariffs=[('Экспресс-лендинг','15 000 ₽ · 3 дня','Короткая страница с ключевым предложением и способом связи.'),('Сайт-визитка','30 000 ₽ · 5 дней','Описание услуг, контакты, карта и базовое SEO.'),('Лендинг','55 000 ₽ · 7–10 дней','Структура, тексты, дизайн, формы и события аналитики.'),('Лендинг + трафик','80 000 ₽ · 10–14 дней','Лендинг, SEO-запуск, карты и настройка Директа. Рекламный бюджет обсуждается отдельно.'),('SEO-запуск','25 000 ₽ · 5–7 дней','Аудит, базовая семантика, разметка, карты и аналитика.'),('SEO-ведение','20 000 ₽ в месяц','Два материала в месяц, контроль позиций и отчётность.'),('Коммерческие тексты','от 10 000 ₽','Тексты для сайта, рекламы или писем.'),('Логотип + мини-стиль','20 000 ₽','Логотип, палитра, шрифты и пять шаблонов постов.')]
page('/pricing/','Стоимость и объём работ','Выберите формат Digital по действующим тарифам. Для Systems стоимость зависит от числа процессов, источников данных и масштаба внедрения.','Коммерческие условия',band('<h2>SOVA Systems</h2>'+visual_bars([('Диагностика',45,'от 45 000 ₽','#9b77a1'),('Пилот',120,'от 120 000 ₽','#b59ab8'),('Операционная система',280,'от 280 000 ₽','#d37666')],280,'Ориентиры стоимости')+rows([('Диагностика','Ориентир от 45 000 ₽ за разбор одного процесса и карту приоритетов.','/services/diagnostics/','Состав работ'),('Пилот','Ориентир от 120 000 ₽ за модель экономики или управления на одном участке.','/services/project-economics/','Пример модели'),('Операционная система','Ориентир от 280 000 ₽ за проектирование и поэтапное внедрение. Смету согласуем после диагностики.','/services/operations/','Состав работ')]))+band('<h2>SOVA Digital</h2>'+visual_bars([('Экспресс',15,'15 000 ₽','#9b77a1'),('Визитка',30,'30 000 ₽','#9b77a1'),('Лендинг',55,'55 000 ₽','#b59ab8'),('Лендинг + трафик',80,'80 000 ₽','#d37666')],80)+rows([(name,f'<strong>{cost}</strong><br>{desc}',f'/contact/?digital={i}','Запросить смету') for i,(name,cost,desc) in enumerate(tariffs)])+button('/calculator/','Открыть калькулятор')))
gallery=[(1,'AURA','Лендинг салона с маршрутом онлайн-записи.'),(2,'Coffee Bloom','Мобильное меню и оформление кофейни.'),(3,'Fleur','Логотип и визуальная система бутика.'),(7,'Кондитерская','Сайт-визитка с каталогом и ценами.')]
page('/projects/','Кейсы и концепции SOVA','Откройте выполненный проект, посмотрите, что было сделано и какой результат получил заказчик.','Портфолио',band(internal_cases())+band(euro_case())+band('<h2>Дизайн-концепции</h2><p>Визуальные разработки для разных отраслей.</p><div class="gallery">'+''.join(f'<figure><img src="/assets/work{i}.webp" width="{Image.open(f"assets/work{i}.webp").width}" height="{Image.open(f"assets/work{i}.webp").height}" loading="lazy" alt="{name}"><figcaption><h3>{name}</h3>{desc}</figcaption></figure>' for i,name,desc in gallery)+'</div>'))

articles=[
('people-hour','Сколько на самом деле стоит час команды','Разделите полные расходы месяца на фактические продуктивные часы. В расходы включите начисления и взносы работодателя и согласуйте, какие дополнительные расходы относите на персонал.','Пересчитайте модель при снижении простоев и при найме. Сопоставьте выпуск и стоимость часа: увеличение занятости само по себе не подтверждает рост результата.','/demo/#people'),
('margin','Почему прибыль проекта падает до закрытия','Прогноз результата равен договорной выручке за вычетом фактических затрат и оценки оставшихся работ. Пересматривайте оценку после изменения объёма или производительности.','Отдельно фиксируйте неподтверждённые допработы. Выручку учитывайте после согласования заказчиком, а ожидаемые затраты показывайте в прогнозе.','/demo/#economics'),
('handoffs','Как найти узкое место между отделами','Измерьте отдельно время исполнения и время ожидания. Начните с нескольких заказов, которые прошли один и тот же маршрут.','Фиксируйте момент передачи, ответственного и причину возврата. Правило передачи проверяйте на реальных заказах и сравнивайте время ожидания до и после.','/demo/#process')]
article_visuals={'people-hour':staff_visual,'margin':project_visual,'handoffs':process_visual}
for slug,title,intro,detail,url in articles:
    page(f'/insights/{slug}/',title,intro,'База знаний',band(f'<div class="result-feature">{article_visuals[slug]}<div class="reading"><h2>Как применить</h2><p>{detail}</p>{button(url,"Открыть модель")}</div></div>'))
page('/insights/','База знаний собственника','Практические способы рассчитать стоимость часа, обновить прогноз по заказу и найти узкие места между подразделениями.','SOVA Systems',band('<div class="visual-list">'+''.join(f'<article class="visual-item">{article_visuals[slug]}<div><h3>{title}</h3><p>{intro}</p>{link(f"/insights/{slug}/", "Читать")}</div></article>' for slug,title,intro,_,_ in articles)+'</div>'))
def number(name,label,value,maximum=10000000000):
    return f'<label>{label}<input type="number" required min="0" max="{maximum}" step="1" name="{name}" value="{value}"></label>'
def results(*items):
    return '<dl class="results" aria-live="polite">'+''.join(f'<div><dt>{label}</dt><dd data-output="{name}">—</dd></div>' for name,label in items)+'</dl>'
def model_chart(chart_id):
    labels = ('Продуктивные', 'Простои', 'Вспомогательные') if chart_id == 'people' else ('Бюджет', 'Факт', 'Прогноз')
    title = 'Распределение рабочего времени' if chart_id == 'people' else 'Бюджет и прогноз затрат'
    bars = ''.join(f'<div><span>{label}</span><i></i><b>—</b></div>' for label in labels)
    return f'<figure class="model-chart"><figcaption>{title}</figcaption><div class="mini-chart">{bars}</div></figure>'
def model(id,title,desc,fields,outputs):
    return band(f'<h2 id="{id}">{title}</h2><p>{desc}</p><form class="tool" data-model="{id}"><div>{fields}</div><div class="surface">{model_chart(id)}{outputs}<p class="form-status" role="status"></p></div></form>')
demo=model('people','Экономика персонала','Измените загрузку или расходы и сравните стоимость часа. Проценты полезной работы и простоя не должны в сумме превышать 100%. Остаток — вспомогательная работа.',number('team','Численность команды',12,100000)+number('pay','ФОТ, ₽ за месяц',1080000)+number('overhead','Взносы и прочие расходы, ₽',320000)+number('hours','Фонд часов на человека',160,744)+number('productive','Продуктивная загрузка, %',72,100)+number('idle','Простои, %',12,100),results(('cost','Полная стоимость'),('pool','Фонд времени'),('productiveHours','Продуктивные часы'),('idleHours','Часы простоя'),('supportHours','Вспомогательные часы'),('hourly','Стоимость продуктивного часа'),('idleCost','Стоимость времени простоя'),('payShare','Доля ФОТ в расходах')))
demo+=model('economics','Экономика проекта','Вычислите прогноз до завершения. Прогнозные затраты включают факт и оценку остатка работ. Валовая прибыль здесь сопоставляет договорную выручку с прямыми затратами на текущий момент.',number('revenue','Договорная выручка, ₽',5000000)+number('budget','Плановая себестоимость, ₽',3600000)+number('hours','Фактические трудозатраты, ч',1300)+number('rate','Ставка часа, ₽',1300)+number('direct','Прочие прямые расходы, ₽',900000)+number('indirect','Косвенные расходы, ₽',360000)+number('remaining','Остаток затрат до завершения, ₽',1100000),results(('labor','Стоимость труда'),('cost','Фактические затраты'),('gross','Валовая прибыль на текущих прямых расходах'),('forecast','Прогноз затрат'),('deviation','Отклонение от бюджета'),('contribution','Прогноз прибыли по проекту'),('plannedMargin','Плановая маржинальность'),('margin','Прогнозная маржинальность')))
demo+=band('''<h2 id="dashboard">Управленческий дашборд</h2><label>Подразделение<select id="department"><option value="all">Все подразделения</option><option value="engineering">Проектирование</option><option value="site">Монтаж</option><option value="service">Сервис</option></select></label><div class="tablewrap"><table><thead><tr><th>Проект</th><th>Загрузка</th><th>План / факт, этапы</th><th>Риск и действие</th></tr></thead><tbody id="dashboard-rows"><tr data-dept="engineering"><th>Модернизация линии</th><td><div class="load-cell"><strong>92%</strong><i style="--value:92%"></i></div></td><td>4 / 3</td><td><details><summary>Отставание</summary><p>Один комплект документации ждёт утверждения. Согласовать срок и владельца решения.</p></details></td></tr><tr data-dept="site"><th>Монтаж участка</th><td><div class="load-cell"><strong>86%</strong><i style="--value:86%"></i></div></td><td>5 / 4</td><td><details><summary>Поставка</summary><p>Поставка на два дня позже плана. Проверить, какие работы можно вести параллельно.</p></details></td></tr><tr data-dept="service"><th>Сервисный контракт</th><td><div class="load-cell"><strong>67%</strong><i style="--value:67%"></i></div></td><td>3 / 3</td><td><details><summary>Резерв</summary><p>У бригады есть свободные часы в конце недели. Сверить окно для дополнительного выезда.</p></details></td></tr></tbody></table></div>''')
demo+=band('''<h2 id="process">Управление процессом</h2><p>Маршрут заказа от заявки до закрытия. Выберите статус, чтобы найти этап, который требует решения.</p><label>Показать этапы<select id="process-filter"><option value="all">Все этапы</option><option value="blocked">Ждёт решения</option><option value="active">В работе</option><option value="done">Завершён</option></select></label><div class="tablewrap"><table><thead><tr><th>Этап</th><th>Ответственный</th><th>Срок</th><th>Контрольная точка</th></tr></thead><tbody id="process-rows"><tr data-status="done"><th>Приём заявки <span class="state done">Завершён</span></th><td>Продажи</td><td>1 день</td><td>Передача вводных в расчёт</td></tr><tr data-status="blocked"><th>Согласование сметы <span class="state blocked">Ждёт решения</span></th><td>Руководитель проекта</td><td>3 дня</td><td>Утвердить границы работ до передачи в производство</td></tr><tr data-status="active"><th>Подготовка ресурсов <span class="state active">В работе</span></th><td>Операционный отдел</td><td>5 дней</td><td>Подтвердить доступность команды и оборудования</td></tr><tr data-status="active"><th>Закрытие этапа <span class="state active">В работе</span></th><td>Проектный офис</td><td>2 дня после сдачи</td><td>Передать подписанные документы в финансы</td></tr></tbody></table></div>''')
page('/demo/','Посмотрите, как меняется решение','Все данные в демонстрациях учебные. Меняйте параметры, чтобы оценить стоимость ресурса, прогноз прибыли и причины отставания.','Демонстрационный центр',band('<nav class="actions" aria-label="Демонстрации">'+''.join(link('#'+id,label,'button secondary') for id,label in [('people','Персонал'),('economics','Проекты'),('dashboard','Дашборд'),('process','Процессы')])+'</nav>')+demo)
calc='''<form class="tool" id="digital-calc"><div><label>Формат<select name="base"><option value="0">Экспресс-лендинг</option><option value="1">Сайт-визитка</option><option value="2" selected>Лендинг</option></select></label><fieldset><legend>Дополнительные работы</legend><label><input type="checkbox" name="seo"> SEO-запуск · 25 000 ₽</label><label><input type="checkbox" name="brand"> Логотип и стиль · 20 000 ₽</label><label><input type="checkbox" name="copy"> Тексты для рекламы · 10 000 ₽</label></fieldset><label class="check"><input type="checkbox" name="urgent"> Срочно · коэффициент 1,3</label></div><div class="surface"><figure class="vfigure"><figcaption>Состав стоимости</figcaption><div class="vbars" id="calc-breakdown"></div></figure>'''+results(('price','Предварительная стоимость'),('days','Ориентировочный срок'))+'''<p>Для срочной работы цена округляется до ближайшей тысячи рублей, расчётный срок составляет 60% обычного и минимум 2 дня.</p><a id="calc-send" class="button" href="/contact/">Запросить точную смету</a></div></form>'''
page('/calculator/','Рассчитайте стоимость Digital','Выберите формат сайта и состав работ. Передайте конфигурацию в заявку для уточнения сметы.','Калькулятор',band(calc))
opts=''.join(f'<option value="{slug}">{name}</option>' for slug,name,*_ in systems+digital)+''.join(f'<option value="digital-{i}">{name}</option>' for i,(name,_,_) in enumerate(tariffs))
contact=f'''<div class="tool"><div><h2>Каналы связи</h2><p>Расскажите о задаче, желаемом результате и сроках. Для первого разговора достаточно описания без внутренних документов.</p><div class="actions"><a class="button" href="https://max.ru/u/f9LHodD0cOJxaHjP7euO9rHNKsdUFfqWjvkFNKgqDM4CbcKD-4OMJVWttP4">Написать в MAX</a><a class="button secondary" href="https://vk.ru/olesyazhiltsova48">Написать ВКонтакте</a></div></div><form id="request" class="surface" action="https://formspree.io/f/myegpdqn" method="POST"><h2>Заявка на проект</h2><label>Имя<input name="name" autocomplete="name" required maxlength="110"></label><label>Телефон, почта или мессенджер<input name="contact" required minlength="5" maxlength="160"></label><label>Услуга<select name="service" id="service"><option value="">Не выбрана</option>{opts}</select></label><label>Описание задачи<textarea name="message" rows="5" required maxlength="3000"></textarea></label><input type="hidden" name="configuration"><div id="request-config"></div><label class="check"><input type="checkbox" required name="consent" value="yes"><span>Соглашаюсь на обработку данных для ответа на заявку. <a href="/policy.html">Политика конфиденциальности</a></span></label><button type="submit">Отправить заявку</button><p class="form-status" role="status"></p></form></div>'''
page('/contact/','Обсудим вашу задачу','Опишите, где теряется время, деньги или входящие заявки. Уточним исходные данные и формат работы.','Контакты',band(contact),extra=visual_flow([('Заявка','Описание задачи'),('Уточнение','Вводные и объём'),('Смета','Согласование работ')]))
privacy='''<div class="reading legal-links"><h2>Оператор и контакт</h2><p>Оператор сайта SOVA — Жильцова Олеся. Запросы об обработке данных направляйте на <a href="mailto:izbirkom-pk@mail.ru">izbirkom-pk@mail.ru</a>.</p><h2>Заявки и цель обработки</h2><p>Для ответа на заявку сайт принимает имя, указанный вами контакт, выбранную услугу и описание задачи. Отправка происходит через Formspree. Данные используются для обработки обращения и обсуждения договора. Согласие предоставляется в форме.</p><h2>Хранение и отзыв согласия</h2><p>Данные хранятся на срок, необходимый для обработки обращения. Чтобы отозвать согласие или запросить исправление и удаление данных, напишите оператору.</p><h2>Яндекс Метрика</h2><p>Яндекс Метрика подключается по выбору пользователя и используется для статистики посещений. Запись сессий отключена. Измените выбор в нижней части страницы. Браузер позволяет удалить сохранённые cookies.</p></div>'''
page('/policy.html','Политика конфиденциальности','Как SOVA обрабатывает данные заявок и настраивает аналитику посещений.','SOVA',band(privacy))
Path('sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{url}</loc></url>\n' for url in pages)+'</urlset>\n')
