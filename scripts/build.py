from pathlib import Path
from html import escape as e
from PIL import Image
import json
from hashlib import sha256

domain = 'https://zhiltsova.site'
nav = [('systems','Управление бизнесом'),('digital','Сайты и Digital'),('industries','Отрасли'),('projects','Портфолио'),('demo','Виртуальная компания'),('pricing','Стоимость')]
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
web_visual=visual_flow([('Услуги','Структура предложения'),('Доверие','Кейсы и ответы'),('Обращение','Форма или контакт')])
brand_visual=visual_screen('prototype-fleur.webp','Фирменный стиль Fleur','Дизайн-концепция')
app_visual=visual_screen('case-screen-staffing.webp','График отпусков с проверкой пересечений','Условные данные')
service_visuals={'diagnostics':visual_flow([('Найти отклонение','Факт'),('Найти причину','Диагностика'),('Выбрать действие','Решение')]),'people':staff_visual,'project-economics':project_visual,'operations':process_visual,'automation':app_visual,'websites':web_visual,'search':search_visual,'brand':brand_visual}
def page(path,title,desc,eyebrow,body,extra='',action='',service=False,headline=None):
    url=domain+path
    name=title+' — SOVA'
    schema={'@context':'https://schema.org','@type':'Service' if service else 'WebPage','name':title,'description':desc,'url':url,'inLanguage':'ru-RU'}
    if service: schema.update(provider={'@type':'Organization','name':'SOVA Business & Digital Solutions','url':domain},areaServed='RU')
    menu=''.join(f'<a href="/{key}/"'+(' aria-current="page"' if path==f'/{key}/' else '')+f'>{label}</a>' for key,label in nav)
    extra_js = f'<script defer src="{asset_url('simulator.js')}"></script>' if path=='/demo/' else f'<script defer src="{asset_url('assessment.js')}"></script>' if path=='/assessment/' else ''
    home_assets = f'<link rel="stylesheet" href="{asset_url('home.css')}"><script defer src="{asset_url('home.js')}"></script>' if path=='/' else ''
    portfolio_assets = f'<link rel="stylesheet" href="{asset_url('portfolio.css')}"><script defer src="{asset_url('portfolio.js')}"></script>' if path=='/projects/' else ''
    hero=f'<div><p class="eyebrow">{eyebrow}</p><h1>{headline or title}</h1><p>{desc}</p>{action}</div>'
    file=Path(path.strip('/')+('/index.html' if path.endswith('/') else '')) if path!='/' else Path('index.html')
    file.parent.mkdir(parents=True,exist_ok=True)
    file.write_text(f'''<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(name)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{url}"><meta property="og:type" content="website"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="SOVA Business &amp; Digital Solutions"><meta property="og:title" content="{e(name)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{domain}/assets/share.png"><link rel="icon" href="/assets/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="{css_url}"><script type="application/ld+json">{json.dumps(schema,ensure_ascii=False)}</script><script defer src="{js_url}"></script>{extra_js}{home_assets}{portfolio_assets}</head><body><a class="skip" href="#main">К содержанию</a><header class="top"><div class="wrap bar"><a class="brand" href="/" aria-label="SOVA, главная"><img src="/assets/owl.webp" alt="" width="37" height="40">SOVA</a><button type="button" class="menubtn" aria-expanded="false" aria-controls="nav">Меню</button><nav class="nav" id="nav" aria-label="Основная навигация">{menu}<a class="nav-contact" href="/contact/">Обсудить проект</a></nav></div></header><main id="main"><section class="hero {'home' if path=='/' else 'sim-hero' if path=='/demo/' else ''}"><div class="wrap {'hero-grid' if extra else ''}">{hero}{extra}</div></section>{body}</main><footer class="bottom"><div class="wrap"><a class="brand" href="/"><img src="/assets/owl.webp" alt="" width="37" height="40">SOVA</a><small>Business &amp; Digital Solutions</small><a href="/assessment/">Диагностика</a><a href="/insights/">База знаний</a><a href="/contact/">Контакты</a><a href="/policy.html">Политика конфиденциальности</a><button type="button" class="secondary" id="analytics">Подключить аналитику</button></div></footer></body></html>''')
    pages.append(url)
def cta(service): return button('/contact/?service='+service,'Обсудить задачу')

systems=[
('diagnostics','Операционная диагностика','Решения возвращаются к собственнику, сроки сдвигаются, а причина теряется между отделами.','Для компаний, где рост объёма работы обострил проблемы с передачей задач и ответственностью.','Разбираем несколько завершённых и текущих заказов, сверяем сроки и проводим интервью с участниками.','Оргструктура, выборка заказов, журналы согласований и отчёты по срокам.','Карта процесса, причины отклонений и приоритеты изменений с ответственными.','Выбрать первые изменения, которые сократят ожидание и разгрузят руководителя.','Сверяем длительность этапов и долю возвратов до и после пилота.','Зависит от количества процессов, подразделений и глубины проверки.'),
('people','Экономика персонала','ФОТ растёт, а собственник не видит, где нужен ещё один человек и где время уходит на ожидание.','Для проектных, производственных и сервисных команд с разной загрузкой по ролям.','Выделяем продуктивные, вспомогательные и потерянные часы, привязываем расходы к ролям и моделируем загрузку.','Табели, начисления и взносы, задания, роли и данные об ожидании. На первом этапе подойдут агрегаты.','Модель полной стоимости часа, карта загрузки и сценарии найма или перераспределения.','Сравнить стоимость найма, переработок и перераспределения задач.','Сопоставляем часы, выпуск и стоимость часа по сопоставимым периодам.','Зависит от количества ролей, источников и периодов расчёта.'),
('project-economics','Экономика проектов','Выручка выполнена по плану, но маржа падает из-за дополнительных работ и перерасхода часов.','Для подрядчиков, проектных бюро и B2B-сервисов с договорными этапами.','Собираем базовый бюджет, связываем часы и расходы с заказами, считаем прогноз до завершения.','Договорные цены, сметы, табели, прямые расходы, правила распределения косвенных затрат.','План-факт по заказам, прогноз маржи и пороги для вмешательства.','Решить, когда согласовать допработы, пересчитать ставку или изменить состав команды.','Проверяем сверку затрат, своевременность прогноза и причины отклонений.','Зависит от структуры заказов и состояния учёта.'),
('operations','Операционная система','С ростом компании задачи переходят между отделами без понятного владельца и срока.','Для компаний с несколькими подразделениями, которым нужен общий порядок работы.','Описываем процессы, распределяем роли, настраиваем контрольные точки и управленческий ритм. Подбираем KPI, когда для них есть надёжные данные.','Описание ролей, текущие регламенты, примеры решений и фактические показатели работы.','Целевая оргструктура, матрица ответственности, правила эскалации, KPI и план внедрения.','Делегировать решения, определить владельцев процессов и согласовать работу подразделений.','На пилоте измеряем время согласования, соблюдение сроков и повторные эскалации.','По числу процессов и объёму сопровождения внедрения.'),
('automation','Управленческие приложения','Отчёт живёт в нескольких таблицах, а руководитель видит отклонения после закрытия месяца.','Для команд с повторяемыми операционными и кадровыми процессами, где данные уже можно связать.','Определяем источники и права доступа, прототипируем дашборд, автоматизируем сбор данных и тестируем на пилоте.','Примеры отчётов, структура источников, роли доступа и частота обновления.','Рабочее приложение или дашборд, правила сверки, инструкция и передача доступа.','Отслеживать загрузку, сроки, затраты и исключения в одном рабочем пространстве.','Проверяем сверку с источниками, обработку исключений и время выпуска отчёта.','По интеграциям, ролям и сложности правил.')]
digital=[
('websites','Корпоративные сайты и лендинги','Покупатель не может быстро понять, какие задачи компания берёт и как передать запрос.','Для компаний любого масштаба, которым нужен сайт для входящих обращений, записи или продаж.','Разбираем сценарии покупки, согласуем структуру и тексты, разрабатываем, проверяем и публикуем сайт.','Перечень услуг, примеры проектов, типовые вопросы клиентов, материалы бренда.','Адаптивный сайт, формы, базовое SEO, исходники и доступы.','Выбрать приоритетные услуги и измерять обращения по каждой.','Проверяем сценарии обращения, загрузку на смартфоне и события аналитики.','По типу сайта, количеству страниц и интеграциям.'),
('search','SEO, карты и аналитика','Сайт опубликован, но непонятно, по каким запросам его находят и какие каналы дают обращения.','Для компаний с действующим сайтом или новым запуском.','Проверяем индексацию и структуру, собираем запросы, настраиваем карты и цели аналитики.','Адрес сайта, доступы к панели вебмастера и аналитике, регионы и услуги.','План исправлений, настроенные цели, карточки организации и отчёт по источникам.','Определить, какие страницы развивать и какой канал проверять следующим.','Сверяем индексацию, видимость и регистрации целевых действий.','Разовый запуск или ежемесячное ведение по согласованному объёму.'),
('brand','Айдентика и коммерческие тексты','Предложение компании трудно объяснить, а сайт, презентации и соцсети выглядят разрозненно.','Для компаний и предпринимателей, готовящих запуск или обновление бренда.','Разбираем аргументы клиентов, проектируем визуальные и текстовые решения, согласуем прототипы.','Описание бизнеса, аудитории, конкурентов, примеры текущих материалов.','Логотип и правила использования либо тексты под согласованные носители.','Согласовать единое предложение и использовать его в продажах и на сайте.','Проверяем читаемость, соответствие носителям и понятность предложения.','По числу носителей, текстов и раундов согласования.')]
def listing(group):
    return '<div class="visual-list">'+''.join(f'<article class="visual-item">{service_visuals[slug]}<div><h3>{title}</h3><p>{desc}</p>{link(f"/services/{slug}/", "Подробнее")}</div></article>' for slug,title,desc,*_ in group)+'</div>'
for group,label in [(systems,'SOVA Systems'),(digital,'SOVA Digital')]:
    for slug,title,desc,*info in group:
        headings=['Для каких компаний','Решение SOVA','Какие данные понадобятся','Что получит заказчик','Какие решения станут возможны','Как проверяем результат','Как формируется стоимость']
        page(f'/services/{slug}/',title,desc,label,band(f'<div class="service-situation"><span class="stage-name">Ситуация</span><h2>{desc}</h2><span class="stage-name">Решение SOVA</span><p>{info[1]}</p></div><div class="result-feature">{service_visuals[slug]}<section class="surface outcome"><h2>Что вы получите</h2><p>{info[3]}</p><p>{info[4]}</p></section></div><div class="reading">'+''.join(f'<h2>{head}</h2><p>{para}</p>' for i,(head,para) in enumerate(zip(headings,info)) if i not in (1,3,4))+cta(slug)+'</div>'),action=cta(slug),service=True)
euro_url='https://eurobalance.lesenka776.chatgpt.site/'
home_preview="""<aside class="home-sim-preview" id="quick-demo" aria-labelledby="quick-demo-title"><div class="preview-top"><img src="/assets/owl.webp" width="44" height="54" alt=""><div><strong>SOVA · попробуйте сами</strong><small>Управленческое решение за минуту</small></div></div><div class="quick-situation"><span>01 / Ситуация</span><h2 id="quick-demo-title">Клиент просит допработы. Кто за них заплатит?</h2><p>Договор на 5 млн ₽. Дополнительные затраты — 336 000 ₽.</p></div><div class="quick-choices" role="group" aria-label="Выберите решение"><button type="button" data-quick="free" aria-pressed="true">Выполнить бесплатно</button><button type="button" data-quick="paid" aria-pressed="false">Согласовать доплату</button></div><div class="quick-result" aria-live="polite"><span>02 / Прогноз прибыли проекта</span><div class="quick-bar"><small>Первоначальный план</small><strong>1 400 000 ₽</strong><i style="--w:92.5%"></i></div><div class="quick-bar"><small>После решения</small><strong id="quick-profit">1 064 000 ₽</strong><i id="quick-bar" style="--w:70.3%"></i></div><strong id="quick-delta">−336 000 ₽ к плану</strong><p id="quick-detail">Компания оплачивает дополнительный объём из своей прибыли.</p></div><div class="quick-foot"><small class="quick-caption">Условный пример</small><a href="/demo/">Все возможности демо →</a></div></aside>"""
pain_items=[
 ('01','Заказы есть. А где прибыль?','Видите прибыль по каждому заказу, расходы и будущие поступления.','role-finance.webp','/demo/#finance','Посмотреть деньги'),
 ('02','Сроки срываются, узнаю последним','Видите этапы, причины задержек и ответственных до срыва срока.','role-project.webp','/demo/#economics','Посмотреть проекты'),
 ('03','Все вопросы идут через меня','Передавайте решения руководителям с понятными правилами и контрольными точками.','role-owner.webp','/demo/#dashboard','Посмотреть управление'),
 ('04','Менеджеры теряют клиентов','Видите сделки без следующего контакта и доводите договор до исполнения.','role-sales.webp','/demo/?role=sales#sales','Посмотреть продажи'),
 ('05','Не понимаю, чем занята команда','Планируйте загрузку, выход сотрудников, отсутствие и доступность ресурсов.','role-staffing.webp','/demo/#people','Посмотреть команду'),
 ('06','Отделы работают каждый сам по себе','Свяжите закупку, склад, выпуск, доставку и оплату одним заказом.','role-production.webp','/demo/#production','Посмотреть исполнение')]
def pain_section():
    return '<div id="business-pains"><p class="eyebrow">Начните с вашей проблемы</p><h2>Узнаёте свой бизнес?</h2><div class="pain-grid">'+''.join(f'<article class="pain-card"><div class="pain-image"><img src="{asset_url(img)}" loading="lazy" alt="Рабочий экран SOVA"><span>{n}</span></div><div class="pain-copy"><h3>{title}</h3><p>{desc}</p>{link(url,action+" →")}</div></article>' for n,title,desc,img,url,action in pain_items)+'</div></div>'
def buying_section():
    return """<div class="buying-section"><p class="eyebrow">Что вы покупаете</p><h2>Рабочую систему под ваш бизнес.</h2><div class="buying-grid"><article><b>01</b><h3>Разбираем вашу ситуацию</h3><p>Находим потери, узкие места и выбираем первый процесс.</p><strong>На выходе: карта проблем и план работ</strong></article><article><b>02</b><h3>Показываем решение в работе</h3><p>Собираем пилот на согласованных данных и проверяем его с вашей командой.</p><strong>На выходе: работающий прототип</strong></article><article><b>03</b><h3>Внедряем поэтапно</h3><p>Согласуем интеграции, права доступа, обучение, документацию и поддержку.</p><strong>На выходе: система в согласованном объёме</strong></article></div><div class="buying-bottom"><div><h3>Не обязательно менять 1С или Битрикс24.</h3><p>Проверим возможности обмена с вашими программами. Начать можно с одного отдела. Сроки, стоимость, размещение данных и поддержку согласуем до внедрения.</p></div><div class="actions">"""+button('/contact/?service=diagnostics','Разобрать мою ситуацию')+link('/pricing/','Стоимость и этапы','button secondary')+"""</div></div></div>"""
home_roles = [
 ('owner','Собственник и генеральный директор','Видеть полную картину бизнеса','Отчёты приходят из разных отделов, а решения приходится принимать по отдельным таблицам.','Один кабинет: P&L, EBITDA, чистая прибыль, денежный поток, загрузка и центр отклонений.','Снижается прогноз прибыли по договору — руководитель открывает причину, выбирает действие и видит пересчёт всей компании.','dashboard'),
 ('project','Руководитель подразделения','Управлять работой команды','Сроки сдвигаются, задачи пересекаются, загрузка специалистов неизвестна.','План работ и ресурсов, контрольные точки, открытые решения и рекомендации Арнольда.','Не хватает инженера на объекте — руководитель сравнивает варианты восстановления мощности и прогноз срока.','economics'),
 ('staffing','Кадровый специалист','Вести кадровый учёт без разрозненных таблиц','Отпуска, отсутствие и изменения рабочего времени нужно проверять и согласовывать.','Трудоустройство от HR, кадровые события, заявления и подтверждение фактического выхода.','Кадровик оформляет сотрудника и подтверждает выход. Согласованные отсутствия отражаются в ресурсах проекта.','staffing'),
 ('hr','HR-специалист','Управлять подбором и адаптацией','Потребность в новом сотруднике, интервью и выход разнесены по переписке и спискам.','Заявка, интервью, согласованный оффер, передача кадровику, выход и ввод в работу.','HR передаёт согласованного кандидата кадровику, получает подтверждение выхода и передаёт план адаптации руководителю.','hr'),
 ('sales','Менеджер по продажам','Не терять сделки между контактами','Предложения отправлены, а следующая коммуникация не запланирована.','Воронка, следующий контакт, подписанный договор и передача спецификации в исполнение.','После подписания договор попадает в портфель, а спецификация передаётся руководителю.','sales'),
 ('supply','Специалист по снабжению','Обеспечить потребность заказа','Заказ запущен, но остатка материалов не хватает.','Потребность по заказу, дефицит, закупка, плановый бюджет и поступление.','Склад подтвердил дефицит четырёх заготовок. Снабжение оформляет закупку на 120 000 ₽.','supply'),
 ('warehouse','Руководитель склада','Видеть остаток, резерв и движение','Материалы числятся на складе, но часть уже зарезервирована.','Физический остаток, резерв, приёмка, выдача в производство и готовая партия.','Из 12 необходимых заготовок зарезервировано 8. После приёмки ещё 4 весь комплект выдаётся.','warehouse'),
 ('production','Руководитель производства','Управлять выпуском по заказу','Задание нельзя выполнить, пока не подтверждена выдача материала.','Обеспеченность материальными ресурсами, план и факт выпуска, контроль качества.','Производство получает комплект, запускает задание и передаёт 12 принятых изделий на склад.','production'),
 ('logistics','Специалист по логистике','Согласовать и подтвердить доставку','Отгрузка запланирована без подтверждённой готовности партии.','Готовность на складе, задание на перевозку, объём и подтверждённая передача заказчику.','Готовая партия появляется на складе. Логистика оформляет перевозку и подтверждает доставку.','logistics'),
 ('finance','Финансовый специалист','Контролировать деньги по договорам','Работы выполнены, а счёт и поступление денег остаются вне общего учёта.','P&L, EBITDA, план-факт-прогноз, платёжный календарь и дебиторская задолженность.','После подтверждения доставки финансы выставляют счёт и фиксируют оплату 850 000 ₽.','finance'),

]
def role_sections():
    cards=[]
    for key,role,title,situation,solution,example,view in home_roles:
        name=f'role-{key}.webp'
        with Image.open(Path('assets',name)) as screenshot:
            width,height=screenshot.size
        cards.append(f"""<article class="role-card role-selected-layout" id="role-{key}">
        <div class="role-visual"><a href="/demo/?role={key}#{view}" aria-label="Открыть рабочее место: {role}"><img src="{asset_url(name)}" width="{width}" height="{height}" loading="lazy" alt="Интерфейс рабочего места: {role}"></a></div>
        <div class="role-copy"><p class="eyebrow">{role}</p><h3>{title}</h3><div class="role-stage"><span class="stage-name">Ситуация</span><p>{situation}</p></div><div class="role-stage"><span class="stage-name">Решение SOVA</span><p>{solution}</p></div><div class="role-example"><strong>Пример в действии</strong><p>{example}</p></div>{button(f'/demo/?role={key}#{view}',f'Открыть рабочее место')}</div></article>""")
    navigation='<nav class="role-nav" aria-label="Выберите должность">'+''.join(link('#role-'+key,role) for key,role,*_ in home_roles)+'</nav>'
    return '<div id="role-explorer"><h2>Что увидит каждый сотрудник</h2>'+navigation+'<div class="role-grid">'+''.join(cards)+'</div></div>'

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

def proof_section():
    items=[
     ('Кадровое приложение','Графики, табель, проверка пересечений','case-screen-staffing.webp','/projects/#internal'),
     ('Арнольд','Контекст решения и контроль передачи','case-screen-arnold.webp','/projects/#internal'),
     ('Продажи','Работа с предложениями и следующими контактами','case-screen-sales.webp','/projects/#internal')]
    return '<div class="proof-section"><div class="section-intro"><div><p class="eyebrow">Практика SOVA</p><h2>Посмотрите, как устроены решения</h2></div>'+link('/projects/','Все проекты →','text-link')+'</div><div class="proof-grid">'+''.join(f'<article><a href="{url}"><img src="{asset_url(img)}" loading="lazy" alt="{title}"></a><div><span class="proof-type">Внутренняя разработка</span><h3>{title}</h3><p>{desc}</p></div></article>' for title,desc,img,url in items)+'</div><p class="proof-note">Экраны обезличены. Возможности и статус каждого проекта описаны в портфолио.</p></div>'

def entry_products(compact=False):
    products=[
      ('01','Разобрать один процесс','Диагностика','от 45 000 ₽','Карта проблем, причины потерь, приоритеты и план изменений.','diagnostics','/services/diagnostics/'),
      ('02','Видеть цифры в одном месте','Панель руководителя','По объёму данных','Источники, показатели, визуальный отчёт и правила обновления.','automation','/demo/#dashboard'),
      ('03','Упростить работу отдела','Автоматизация процесса','По объёму работ','Рабочее приложение, права, инструкция и проверка сценария.','automation','/demo/'),
      ('04','Получать рекомендации по ситуации','Цифровой помощник','По объёму работ','Карточка решения, правила проверки фактов, рекомендации и подтверждение действия.','automation','/demo/#arnold'),
      ('05','Проверить решение на данных','Пилот','от 120 000 ₽','Согласованная модель на одном участке, тестирование и оценка результата.','project-economics','/services/project-economics/'),
      ('06','Связать бизнес целиком','Операционная система','от 280 000 ₽','Процессы, роли, управленческие показатели и поэтапное внедрение.','operations','/services/operations/')]
    return '<div id="start-products"><p class="eyebrow">Форматы сотрудничества</p><h2>С чего начать</h2><p>Выберите масштаб задачи. Для небольшого бизнеса достаточно одного процесса или кабинета руководителя.</p><div class="entry-grid">'+''.join(f'<article class="entry-card"><span class="entry-number">{n}</span><p class="entry-goal">{goal}</p><h3>{name}</h3><strong class="entry-price">{price}</strong><p>{result}</p><div class="entry-links">{link(url,"Посмотреть решение →")}{button("/contact/?service="+service+"&config="+e(name),"Обсудить")}</div></article>' for n,goal,name,price,result,service,url in (products[:3] if compact else products))+'</div>'+('<div class="actions">'+link("/systems/#start-products","Все форматы работы →","button secondary")+'</div>' if compact else "")+'<p class="proof-note">Ориентиры взяты из действующих тарифов. Точная смета зависит от источников данных, состава работ и интеграций.</p></div>'

def delivery_assurance():
    return '<section class="delivery-assurance"><div><p class="eyebrow">Условия работы</p><h2>Что остаётся у вас после проекта</h2><p>Согласовываем состав результата и критерии приёмки до начала работ.</p></div><div class="assurance-grid">'+''.join(f'<article><span>{n}</span><h3>{title}</h3><p>{desc}</p></article>' for n,title,desc in [
      ('01','Доступы и материалы','Передаём согласованные исходники, инструкции и доступы. Права на результат и сторонние лицензии фиксируем в договоре.'),
      ('02','Проверка и обучение','Проверяем сценарии на согласованных данных, показываем сотрудникам порядок работы.'),
      ('03','Безопасность','Согласуем размещение, права доступа, резервное копирование и правила обработки данных.'),
      ('04','Сопровождение','Определяем период поддержки, порядок исправлений и условия развития системы.')])+'</div></section>'

def digital_journey():
    steps=[
     ('01','Стратегия','Кто ваш клиент, почему он выбирает вас и какие услуги востребованы.','brand'),
     ('02','Фирменный стиль','Логотип, цвета, типографика, аргументы и коммерческие материалы.','brand'),
     ('03','Сайт или магазин','Структура, каталог, формы, запись, адаптивная версия.','websites'),
     ('04','Привлечение','Поисковое продвижение, карты, рекламные кампании по согласованному бюджету.','search'),
     ('05','Обработка заявок','Формы, передача в CRM, ответственные, статусы и источники обращений.','websites'),
     ('06','Развитие','Аналитика обращений, проверка гипотез, обновление страниц и сопровождение.','search')]
    return '<div class="digital-journey"><p class="eyebrow">Путь клиента</p><h2>От первого знакомства до заявки</h2><p>Собираем цифровую систему привлечения: можно заказать отдельный этап или комплекс работ.</p><div class="journey-grid">'+''.join(f'<article><span>{n}</span><h3>{title}</h3><p>{desc}</p>{link("/services/"+slug+"/","Состав работ →")}</article>' for n,title,desc,slug in steps)+'</div></div>'

def digital_showcase():
    items=[('aura','Онлайн-запись','Салон красоты'),('coffee','Каталог и корзина','Кофейня'),('fleur','Бренд и коллекции','Цветочная студия'),('bakery','Заказ десертов','Кондитерская')]
    return '<div class="section-intro"><div><p class="eyebrow">Дизайн-концепции</p><h2>Цифровые решения для разных бизнесов</h2></div>'+link('/projects/#design-prototypes','Портфолио →','text-link')+'</div><div class="digital-showcase">'+''.join(f'<article><a href="/prototypes/{slug}/"><img src="{asset_url("prototype-"+slug+".webp")}" loading="lazy" alt="{title}"><div><small>{sector}</small><h3>{title}</h3><span>Открыть проект →</span></div></a></article>' for slug,title,sector in items)+'</div>'

def assessment_teaser():
    return '<div class="assessment-teaser"><div class="assessment-teaser-copy"><p class="eyebrow">SOVA · самодиагностика</p><h2>Что тормозит именно ваш бизнес?</h2><p>10 вопросов о деньгах, продажах, людях и процессах. Получите предварительную карту слабых мест и рекомендации, с чего начать.</p>'+button('/assessment/','Пройти диагностику')+'<small>Без регистрации · ответы остаются в браузере до отправки заявки</small></div><div class="assessment-mini" aria-hidden="true"><div class="assessment-mini-header"><img src="/assets/owl.webp" width="40" height="48" alt=""><div><strong>Карта управленческих процессов</strong><small>Пример результата</small></div></div>'+''.join(f'<div class="assessment-mini-row"><span>{label}</span><div><i style="--w:{value}%"></i></div><b>{status}</b></div>' for label,value,status in [('Финансы',50,'Развивать'),('Продажи',75,'Укреплять'),('Люди',75,'Укреплять'),('Процессы',25,'Приоритет'),('Автоматизация',50,'Развивать')])+'</div></div>'

def home_directions():
    return '<div class="home-directions"><p class="eyebrow">Отдельное направление · SOVA Digital</p><h2>Нужен сайт, который приводит обращения?</h2><p>Разрабатываем сайты и настраиваем продвижение. Это отдельная услуга: её можно заказать без внедрения системы управления.</p><div class="actions">'+button('/digital/','Посмотреть сайты и продвижение')+link('/digital/#eurobalance','Посмотреть действующий сайт →','text-link')+'</div></div>'

def home_problem_selector():
    scenarios = [
        ('01', 'Деньги', 'Клиент опять говорит «в понедельник». Зарплата в пятницу',
         'На счёте 260 000 ₽, к пятнице нужно выплатить 420 000 ₽. Крупный клиент перенёс 300 000 ₽ на понедельник. Другой готов оплатить 180 000 ₽ раньше, если сегодня получит исправленный счёт.',
         [
          ('Снова напомнить крупному клиенту', 'Пока нет подтверждения новой даты, к пятнице всё ещё не хватает 160 000 ₽. Одно обещание не закрывает кассовый разрыв.'),
          ('Сегодня исправить второй счёт', 'Если клиент подтвердит оплату до пятницы, после выплат останется 20 000 ₽. Пока деньги не поступили, календарь отдельно покажет возможный остаток и текущий разрыв.'),
         ],
         'Не просто показываем минус: видно, какой платёж реалистично сдвинуть и что для этого нужно сделать сегодня.',
         'Открыть платёжный календарь', '/demo/#finance'),
        ('02', 'Прибыль', 'Постоянный клиент просит скидку на тот же объём',
         'Цена заказа 1,2 млн ₽, прямые затраты 900 000 ₽. Вам нужно оставить не меньше 240 000 ₽ валовой прибыли. Клиент просит 15%, иначе пойдёт к конкуренту.',
         [
          ('Дать 15% за прежний объём', 'Цена снизится до 1 020 000 ₽. Валовая прибыль составит 120 000 ₽: вдвое ниже вашего минимума. На прежний объём предельная скидка в этом примере — 5%.'),
          ('Предложить 10%, но изменить состав работ', 'Если клиент согласует новый объём и прямые затраты уменьшатся на 60 000 ₽, заказ оставит 240 000 ₽. До согласования объёма этот вариант не считается подтверждённым.'),
         ],
         'Перед ответом клиенту видны три вещи: минимальная цена, допустимая скидка и сколько затрат надо убрать для встречного предложения.',
         'Открыть экономику проекта', '/demo/#economics'),
        ('03', 'Управление', 'Собственник на встречах, семь решений ждут в чате',
         'Пять запросов укладываются в обычные условия: согласованные цены, проверенные поставщики, утверждённые лимиты. Два выходят за рамки: закупка без предоплаты клиента и перенос обещанного ему срока.',
         [
          ('Оставить все согласования у собственника', 'Все семь запросов ждут до вечера. Два важных легко потерять среди типовых, а команда не знает, за что браться дальше.'),
          ('Разделить обычные решения и исключения', 'Пять запросов руководители закрывают в согласованных пределах. Собственнику остаются два: что под угрозой, к какому сроку ответить и какой вариант предлагает команда.'),
         ],
         'Собственник получает не ещё один чат, а короткий список решений, которые действительно требуют его участия.',
         'Открыть панель собственника', '/demo/#dashboard'),
    ]
    cards = []
    tabs = []
    hooks = [('cash', 'Не хватает на выплаты'), ('margin','Клиент просит скидку'), ('team','Всё ждёт моего решения')]
    for (n, category, title, situation, options, payoff, action, url), (slug, hook) in zip(scenarios, hooks):
        case_id = f'scenario-{slug}'
        tabs.append(f'<a href="#{case_id}"><small>{n} / {category}</small><strong>{hook}</strong><span aria-hidden="true">→</span></a>')
        choices = ''.join(f'<details class="case-details" name="choice-{n}"><summary>{choice}</summary><p>{result}</p></details>' for choice, result in options)
        cards.append(f"""<article id="{case_id}" class="scenario-card" aria-labelledby="{case_id}-title">
          <div class="scenario-situation"><p class="eyebrow">{n} / {category}</p>
          <h3 id="{case_id}-title">{title}</h3><p>{situation}</p></div>
          <div class="scenario-control"><p class="scenario-prompt">Что вы сделаете?</p>{choices}</div>
          <div class="scenario-result"><div><strong>Что покажет система</strong><p>{payoff}</p></div>
          {link(url, action + ' →', 'button secondary')}</div>
        </article>""")
    return '<div id="business-pains"><p class="eyebrow">Интерактивные сценарии · условные данные</p><h2>Что делать, когда решение нужно сегодня?</h2><p class="scenario-intro">Выберите знакомую ситуацию и проверьте, к чему приведёт ваше решение.</p><div class="scenario-desk"><div class="scenario-nav" role="group" aria-label="Выбрать ситуацию">'+''.join(tabs)+'</div><div class="scenario-panels">'+''.join(cards)+'</div></div><div class="problem-more">'+link('/industries/','Найти свою отрасль →')+link('/systems/#role-explorer','Посмотреть решения по ролям →')+'</div></div>'

def home_method():
    return """<div class="home-method" id="how-we-work">
      <div><p class="eyebrow">Что вы получите</p>
        <h2>Не ещё один отчёт. Следующий шаг.</h2>
        <p>Берём один проблемный процесс, сверяем цифры и определяем, где нужно вмешаться. Если у вас уже есть 1С, CRM или таблицы, сначала работаем с тем, что есть.</p>
        <p>Результат разбора: где теряются деньги или время, что изменить первым и как проверить, что стало лучше.</p>
        <a href="/projects/" class="text-link">Посмотреть работы SOVA →</a>
      </div>
      <figure class="decision-slip">
        <figcaption><span>ОБРАЗЕЦ · УСЛОВНЫЕ ДАННЫЕ</span><strong>Решение на сегодня</strong></figcaption>
        <dl><div><dt>Что под угрозой</dt><dd>Не хватает <b>160 000 ₽</b> на выплаты к пятнице</dd></div>
        <div><dt>Что сделать</dt><dd>Выставить исправленный счёт на 180 000 ₽</dd></div>
        <div><dt>Кто и когда</dt><dd>Финансы · сегодня, до 15:00</dd></div>
        <div><dt>Как проверить</dt><dd>Получить подтверждение даты оплаты и проверить поступление</dd></div></dl>
      </figure>
    </div>"""

def home_final():
    return '<div class="assessment-teaser"><div class="assessment-teaser-copy"><p class="eyebrow">С чего начать</p><h2>Не нужно менять всё сразу.</h2><p>Начните с одного процесса: проверьте, где слабое место, или расскажите нам о конкретной задаче.</p>'+button('/assessment/','Проверить бизнес за 10 вопросов')+'<small>Самотест без регистрации. Результат сразу на экране.</small></div><div class="assessment-mini"><div><strong>Разбор одного процесса с SOVA</strong><p>Вместе разбираем, где теряются деньги или время. На выходе: карта узких мест и план изменений.</p></div><div class="actions">'+button('/contact/?service=diagnostics','Обсудить один процесс')+link('/pricing/','Стоимость работ →','secondary')+'</div><p>Операционная диагностика · от 45 000 ₽</p></div></div>'

page('/','Управляйте бизнесом, не тушите пожары','Настраиваем управленческий учёт и процессы, чтобы вы заранее видели, где заканчивается запас денег, какие заказы теряют прибыль и что застряло без решения.','SOVA Systems · для собственников бизнеса',band(home_problem_selector())+band(home_method())+band(home_final())+band(home_directions()),home_preview,'<div class="actions">'+button('#business-pains','Попробовать на примере')+link('/contact/?service=diagnostics','Обсудить свою задачу','button secondary')+'</div><p class="home-digital-link">'+link('/digital/','Ищете сайт или продвижение? →')+'</p>',headline='Управляйте бизнесом. <em>Не тушите пожары.</em>')

page('/systems/','Управляйте экономикой работы','Разберитесь, сколько стоит работа команды, какие заказы теряют маржу и какие решения можно делегировать.','SOVA Systems',band(entry_products())+band(role_sections())+band('<h2>Решения для собственника</h2>'+listing(systems))+band('<div class="result-feature">'+visual_flow([('1С','Затраты и документы'),('Битрикс24','Сделки и контакты'),('API / файлы','Ресурсы и другие данные')])+'<div><h2>Интеграции и безопасность</h2><p>Проектируем обмен с действующими системами с учётом доступных API, ролей, прав доступа и журнала изменений.</p><div class="actions">'+button('/demo/#integrations','Посмотреть обмен')+link('/demo/#security','Посмотреть роли','button secondary')+'</div></div></div>')+band(buying_section())+band(delivery_assurance())+band(assessment_teaser()),action=cta('diagnostics'))
page('/digital/','Цифровое развитие бизнеса','Создаём сайты, фирменный стиль и систему привлечения клиентов. От первого знакомства с компанией до обращения и измеримого результата.','SOVA Digital',band(digital_journey())+band(digital_showcase())+band('<h2>Услуги и состав работ</h2>'+listing(digital))+band(euro_case())+band(delivery_assurance())+band('<div class="actions">'+button('/calculator/','Рассчитать стоимость сайта')+link('/contact/?service=websites','Обсудить цифровой запуск','button secondary')+'</div>'),action=cta('websites'),extra=visual_screen('prototype-aura.webp','Пример сайта с онлайн-записью','Дизайн-концепция AURA'))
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
    ('b2b','Услуги для бизнеса',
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
# Each industry uses a concrete business situation, a measurable operating view and a relevant next step.
industry_extra = [
 ('retail','Розничная и оптовая торговля','Магазины, торговые сети, оптовики, дистрибьюторы.',
 'Выручка растёт, а прибыль не видна','Остатки, скидки и закупочные цены расходятся между торговыми точками. Товар замораживает деньги.',
 'Объединяем продажи, себестоимость, остатки и оборачиваемость. Показываем маржу по товару и точке, предупреждаем о дефиците и неликвиде.',
 'Видно, какие товары пополнять, какие распродавать и сколько денег связано в запасах.',
 [('Ходовые товары',620,'620 тыс. ₽','#8d7196'),('Медленный остаток',240,'240 тыс. ₽','#d37666'),('Неликвид',140,'140 тыс. ₽','#b59ab8')],1000,'Стоимость запасов · условный пример','/demo/#finance','Финансовый контроль'),
 ('ecommerce','Интернет-магазины и маркетплейсы','Продавцы на площадках, собственные интернет-магазины и бренды прямых продаж.',
 'Продажи есть, а после комиссий почти ничего не остаётся','Комиссии, логистика, возвраты и продвижение учитываются в разных отчётах.',
 'Сводим данные по SKU и каналу, считаем прибыль на единицу после всех переменных затрат, контролируем остатки и возвраты.',
 'Можно сравнить каналы продаж и решить, какие товары продвигать, а какие снять с продажи.',
 [('Цена продажи',2500,'2 500 ₽','#8d7196'),('Себестоимость',1200,'1 200 ₽','#b59ab8'),('Комиссии и доставка',750,'750 ₽','#d37666'),('Остаток до накладных',550,'550 ₽','#65967f')],2500,'Экономика одной продажи · условный пример','/services/project-economics/','Экономика заказов'),
 ('transport','Транспорт, логистика и склады','Грузоперевозчики, экспедиторы, курьерские службы, складские операторы.',
 'Машина ездит, но рейсы убыточны','Топливо, пробег без груза, ожидание погрузки и оплата заказчика не связаны.',
 'Показываем экономику рейса, загрузку транспорта, маршрут, отклонения по доставке и расчёт с клиентом.',
 'Диспетчер видит проблемные рейсы, а собственник — их доходность и причины простоев.',
 [('Выручка рейса',85000,'85 000 ₽','#8d7196'),('Топливо',32000,'32 000 ₽','#b59ab8'),('Водитель и расходы',37000,'37 000 ₽','#d37666'),('Вклад рейса',16000,'16 000 ₽','#65967f')],85000,'Экономика рейса · условный пример','/demo/#logistics','Рабочее место логиста'),
 ('construction','Строительство и ремонт','Застройщики, генподрядчики, ремонтные бригады и монтажные организации.',
 'Объект стоит, а деньги уже потрачены','Материалы закуплены, бригада свободна, но предыдущий этап не принят.',
 'Связываем смету, закупки, календарь работ и приёмку. Показываем отклонения и зависимые этапы.',
 'Руководитель понимает, что блокирует объект, кто отвечает и когда поступит следующий платёж.',
 [('Смета и договор','Согласовано'),('Материалы','На объекте'),('Подготовка','Приёмка задержана'),('Монтаж','Ожидает допуска')],0,'Контрольные точки объекта','/demo/#economics','Календарь проекта'),
 ('hospitality','Кафе, рестораны и гостиницы','Общепит, отели, мини-гостиницы, пекарни, кейтеринг.',
 'В зале много гостей, но расходы съедают выручку','Списания, закупки, загрузка смен и продажи по блюдам анализируются по отдельности.',
 'Сводим выручку, себестоимость блюд, списания, часы персонала и загрузку по дням. Для гостиниц — спрос и бронь.',
 'Владелец видит прибыльные позиции, слабые смены и причины потерь.',
 [('Выручка',420,'420 тыс. ₽','#8d7196'),('Продукты',147,'147 тыс. ₽','#b59ab8'),('Персонал',126,'126 тыс. ₽','#d37666'),('Прочие расходы',105,'105 тыс. ₽','#c09c9a')],420,'Экономика недели · условный пример','/prototypes/coffee/','Пример цифрового меню'),
 ('beauty','Красота, здоровье и фитнес','Салоны, SPA, барбершопы и фитнес-студии.',
 'Мастера простаивают, клиенты не возвращаются','Записи поступают из разных каналов, отмены и свободные окна не анализируются.',
 'Создаём удобную запись, календарь специалистов, контроль отмен и повторных визитов, отчёты по услугам.',
 'Администратор видит свободные слоты, собственник — загрузку и выручку по услугам.',
 [('Записано',28,'28 ч','#8d7196'),('Свободно',9,'9 ч','#b59ab8'),('Отменено',3,'3 ч','#d37666')],40,'Загрузка мастера за неделю · условный пример','/prototypes/aura/','Пример онлайн-записи'),
 ('auto','Автосервисы и ремонтная сфера','СТО, шиномонтаж, ремонт техники, сервисные центры.',
 'Клиент ждёт, запчасти не пришли, пост занят','Заказ-наряды, поставки деталей и трудозатраты не связаны.',
 'Организуем карточку ремонта, согласование стоимости, резерв запчастей и контроль готовности.',
 'Мастер видит очередь и блокировки, руководитель — загрузку постов, стоимость и прибыль заказов.',
 [('Диагностика','Выполнено'),('Запчасти','Ожидается поставка'),('Ремонт','Заблокирован'),('Выдача','После проверки')],0,'Маршрут заказ-наряда','/services/operations/','Управление процессом'),
 ('realestate','Недвижимость и управление объектами','Агентства, арендодатели, управляющие и обслуживающие компании.',
 'Объекты есть, но заявки и оплаты теряются','Обращения, показы, договоры аренды и обслуживание ведутся в разрозненных списках.',
 'Связываем карточку объекта, обращения, график показов, договоры и платежи. Для УК — заявки на обслуживание и сроки.',
 'Руководитель видит загрузку объектов, просрочки и ближайшие действия.',
 [('Свободные объекты',8,'8','#b59ab8'),('В работе',17,'17','#8d7196'),('Сданы',25,'25','#65967f')],50,'Состояние портфеля · условный пример','/services/automation/','Управленческое приложение'),
 ('healthcare','Частная медицина и стоматология','Клиники, стоматологии, лаборатории и диагностические центры.',
 'Расписание заполнено неравномерно','Отменённые визиты и свободные окна теряются, администраторы вручную сводят записи.',
 'Организуем управление записью, загрузкой кабинетов и сервисными задачами с разграничением доступа; клинические данные остаются в профильной системе.',
 'Администратор видит свободные окна, руководитель — загрузку, отмены и коммерческие показатели без лишних персональных данных.',
 [('Запланировано',30,'30 ч','#8d7196'),('Свободно',7,'7 ч','#b59ab8'),('Отменено',3,'3 ч','#d37666')],40,'Загрузка кабинета · условный пример','/services/automation/','Автоматизация записи'),
 ('education','Образование и развивающие центры','Учебные центры, онлайн-школы, детские клубы, курсы.',
 'Группы недоукомплектованы, расписание меняется вручную','Заявки, посещения и оплаты находятся в разных таблицах.',
 'Объединяем набор, группы, расписание, посещаемость и оплату. Сайт помогает записаться на программу.',
 'Администратор видит свободные места, директор — наполняемость, задолженность и экономику группы.',
 [('Места',12,'12','#b59ab8'),('Занято',9,'9','#8d7196'),('Свободно',3,'3','#d37666')],12,'Наполняемость группы · условный пример','/services/websites/','Сайт и запись'),
 ('it','IT, digital и креативные агентства','Разработка, дизайн, маркетинг, техническая поддержка.',
 'Команда перегружена, проекты уходят за бюджет','Часы специалистов и дополнительные задачи не связаны с условиями договора.',
 'Связываем проектные задачи, оценку часов, фактическую загрузку и финансовый результат по клиентам.',
 'Руководитель видит перерасход и может согласовать изменение объёма до потери прибыли.',
 [('План часов',160,'160 ч','#b59ab8'),('Факт и прогноз',205,'205 ч','#d37666')],205,'Трудозатраты проекта · условный пример','/demo/#economics','Управление проектами'),
 ('agro','Агробизнес и переработка','Фермерские хозяйства, поставщики, небольшие перерабатывающие предприятия.',
 'Сезонные работы и закупки не совпадают по срокам','Материалы, техника, персонал и отгрузки планируются отдельно.',
 'Связываем сезонный план работ, потребность, технику, запасы и реализацию продукции.',
 'Руководитель видит дефицит ресурсов и риск срыва поставки до начала работ.',
 [('План работ','Утверждён'),('Материалы','Проверка наличия'),('Техника','План загрузки'),('Отгрузка','Срок и оплата')],0,'Цепочка сезонных работ','/services/operations/','Управление процессами'),
]
for key,title,summary,problem,situation,solution,result,items,maximum,note,url,label in industry_extra:
    visual=visual_bars(items,maximum,note) if maximum else visual_flow(items,note)
    industry_scenarios.append((key,title,summary,[(problem,situation,solution,result,visual,url,label)]))
# Keep high-volume market segments first, preserving specialist offerings.
industry_order=['retail','ecommerce','transport','construction','engineering','manufacturing','b2b','hospitality','beauty','auto','realestate','healthcare','education','it','agro']
industry_scenarios.sort(key=lambda item:industry_order.index(item[0]))
def industry_content():
    navigation = '<nav class="industry-nav industry-catalog" aria-label="Выберите отрасль">'+''.join(f'<a href="#{key}"><strong>{title}</strong><small>{summary if key not in ('engineering','manufacturing','b2b') else {'engineering':'Проектирование, монтаж, инженерные услуги','manufacturing':'Цеха, заводы, небольшие производства','b2b':'Бухгалтерия, консалтинг, юридические услуги'}[key]}</small></a>' for key,title,summary,_ in industry_scenarios)+'</nav>'
    content=['<section class="industry-jump" id="industry-explorer"><div class="wrap"><h2>Выберите свой бизнес</h2>'+navigation+'</div></section>']
    for key,title,summary,scenarios in industry_scenarios:
        cards=[]
        for problem,situation,solution,result,visual,url,label in scenarios:
            cards.append(f'<article class="scenario"><div class="scenario-copy"><h3>{problem}</h3><div class="scenario-stage"><span class="stage-name">Ситуация</span><p>{situation}</p></div><div class="scenario-stage"><span class="stage-name">Решение SOVA</span><p>{solution}</p></div></div><div class="scenario-visual">{visual}<div class="scenario-result"><span class="stage-name">Что получает собственник</span><p>{result}</p>{link(url,label)}</div></div></article>')
        content.append(f'<section class="band industry-detail" id="{key}"><div class="wrap"><header class="industry-heading"><h2>{title}</h2><p>{summary}</p></header>'+''.join(cards)+'<div class="actions">'+button('/contact/?service=diagnostics','Обсудить задачу')+link('/digital/','Сайт и продвижение','button secondary')+'</div></div></section>')
    return ''.join(content)+band('<div class="result-feature"><h2>Столкнулись с похожей ситуацией?</h2><div><p>Опишите свой процесс, где возникает задержка и какое решение требуется руководителю.</p>'+cta('diagnostics')+'</div></div>')
page('/industries/','Решения для вашего бизнеса','От интернет-магазина до производства. Выберите отрасль и посмотрите, как SOVA помогает управлять заказами, людьми, деньгами и продажами.','Отраслевые решения',industry_content())

tariffs=[('Экспресс-лендинг','15 000 ₽ · 3 дня','Короткая страница с ключевым предложением и способом связи.'),('Сайт-визитка','30 000 ₽ · 5 дней','Описание услуг, контакты, карта и базовое SEO.'),('Лендинг','55 000 ₽ · 7–10 дней','Структура, тексты, дизайн, формы и события аналитики.'),('Лендинг + трафик','80 000 ₽ · 10–14 дней','Лендинг, SEO-запуск, карты и настройка Директа. Рекламный бюджет обсуждается отдельно.'),('SEO-запуск','25 000 ₽ · 5–7 дней','Аудит, базовая семантика, разметка, карты и аналитика.'),('SEO-ведение','20 000 ₽ в месяц','Два материала в месяц, контроль позиций и отчётность.'),('Коммерческие тексты','от 10 000 ₽','Тексты для сайта, рекламы или писем.'),('Логотип + мини-стиль','20 000 ₽','Логотип, палитра, шрифты и пять шаблонов постов.')]
page('/pricing/','Стоимость и объём работ','Выберите формат Digital по действующим тарифам. Для Systems стоимость зависит от числа процессов, источников данных и масштаба внедрения.','Коммерческие условия',band('<h2>SOVA Systems</h2>'+visual_bars([('Диагностика',45,'от 45 000 ₽','#9b77a1'),('Пилот',120,'от 120 000 ₽','#b59ab8'),('Операционная система',280,'от 280 000 ₽','#d37666')],280,'Ориентиры стоимости')+rows([('Диагностика','Ориентир от 45 000 ₽ за разбор одного процесса и карту приоритетов.','/services/diagnostics/','Состав работ'),('Пилот','Ориентир от 120 000 ₽ за модель экономики или управления на одном участке.','/services/project-economics/','Пример модели'),('Операционная система','Ориентир от 280 000 ₽ за проектирование и поэтапное внедрение. Смету согласуем после диагностики.','/services/operations/','Состав работ')]))+band('<h2>SOVA Digital</h2>'+visual_bars([('Экспресс',15,'15 000 ₽','#9b77a1'),('Визитка',30,'30 000 ₽','#9b77a1'),('Лендинг',55,'55 000 ₽','#b59ab8'),('Лендинг + трафик',80,'80 000 ₽','#d37666')],80)+rows([(name,f'<strong>{cost}</strong><br>{desc}',f'/contact/?digital={i}','Запросить смету') for i,(name,cost,desc) in enumerate(tariffs)])+button('/calculator/','Открыть калькулятор')))
gallery=[('aura','AURA studio','Онлайн-запись','Сайт студии красоты: услуги, галерея образов и онлайн-запись.'),('coffee','Coffee Bloom','Меню и заказ','Меню кофейни с предметной съёмкой, категориями и корзиной.'),('fleur','Fleur','Фирменная идентичность','Сайт флористической студии, коллекции и фирменная идентичность.'),('bakery','Sweet Hearth','Каталог кондитерской','Каталог тортов и десертов с выбором заказа и способа получения.')]
def prototype_gallery():
    return '<div id="design-prototypes"><p class="eyebrow">SOVA Digital · портфолио</p><h2>Дизайн-концепции</h2><p>Концепции сайтов и фирменного стиля для салона красоты, кофейни, цветочной студии и кондитерской.</p><div class="gallery prototype-gallery">'+''.join(f'<article class="prototype-card"><a href="/prototypes/{slug}/" aria-label="Открыть прототип {name}"><img src="{asset_url("prototype-"+slug+".webp")}" width="1104" height="690" loading="lazy" alt="Скриншот работающего прототипа {name}"></a><div class="prototype-copy"><p class="eyebrow">{category}</p><h3>{name}</h3><p>{desc}</p>{button(f"/prototypes/{slug}/","Посмотреть проект →")}</div></article>' for slug,name,category,desc in gallery)+'</div></div>'
def financial_apps():
    tax_screen="""<div class="finapp-screen tax-screen" aria-label="Пример календаря налоговых платежей"><div class="finapp-top"><span>Налоги</span><span class="finapp-pill">На 4 декабря 2026</span></div><div class="finapp-summary"><small>Осталось зарезервировать</small><strong>24 800 ₽</strong><span>3 обязательства · пример расчётного периода</span></div><div class="finapp-list"><div><div><b>Фиксированные взносы</b><small>28 декабря 2026</small></div><div class="finapp-due"><b>12 000 ₽</b><span class="finapp-tag">Через 24 дня</span></div></div><div><div><b>УСН за год</b><small>28 апреля 2027</small></div><div class="finapp-due"><b>9 800 ₽</b><span class="finapp-tag">Следующий платёж</span></div></div><div><div><b>Дополнительный взнос</b><small>1 июля 2027</small></div><div class="finapp-due"><b>3 000 ₽</b><span class="finapp-tag good">Запланировано</span></div></div></div><div class="finapp-bottom"><span>Платежи</span><span>Календарь</span><span>Напоминания</span></div></div>"""
    money_screen="""<div class="finapp-screen money-screen" aria-label="Пример прогноза личного бюджета на три месяца"><div class="finapp-top"><span>Мои деньги</span><span class="finapp-pill">Прогноз · 3 месяца</span></div><div class="finapp-summary"><small>Предстоящие расходы</small><strong>192 000 ₽</strong><div class="finapp-totals"><span>Остаток сегодня <b>24 000 ₽</b></span><span>Прогноз дефицита <b>18 000 ₽</b></span></div></div><div class="money-forecast"><div><span>Январь · 48 000 ₽</span><small>Доход 50 000 · жильё 25 000 · быт 23 000</small><b>Остаток 26 000 ₽</b></div><div><span>Февраль · 61 000 ₽</span><small>Доход 50 000 · жильё 25 000 · быт 23 000 · страховка 13 000</small><b>Остаток 15 000 ₽</b></div><div class="forecast-risk"><span>Март · 83 000 ₽</span><small>Доход 50 000 · жильё 25 000 · быт 23 000 · ремонт 35 000</small><b>Дефицит 18 000 ₽</b></div></div><div class="finapp-bottom"><span>Прогноз</span><span>Операции</span><span>Цели</span></div></div>"""
    cards=[
      ('Налоги — помощник предпринимателя','Для индивидуальных предпринимателей','Главный риск — забыть срок платежа или не отложить нужную сумму заранее.','Календарь предстоящих платежей с суммами и сроками, резервирование средств и напоминания. Подготовка платёжных документов запланирована.',tax_screen),
      ('Мои деньги','Для управления личным бюджетом','Важно понимать заранее, когда понадобятся деньги и хватит ли их на будущие обязательства.','Прогноз бюджета на три месяца: будущие доходы, обязательные и разовые расходы, остаток и предупреждение о дефиците.',money_screen)]
    return '<div id="financial-apps"><p class="eyebrow">Прикладные решения</p><h2>Финансовые приложения</h2><div class="finapp-grid">'+''.join(f'<article class="finapp-card"><div class="finapp-visual">{screen}</div><div class="finapp-copy"><h3>{title}</h3><p class="finapp-audience">{audience}</p><h4>Ситуация</h4><p>{problem}</p><h4>Функциональность</h4><p>{solution}</p></div></article>' for title,audience,problem,solution,screen in cards)+'</div><p class="proof-note">Суммы и финансовый прогноз условные. Сроки налоговых платежей зависят от режима, периода и обстоятельств предпринимателя.</p></div>'


page('/projects/','Кейсы и концепции SOVA','Работающие решения, пилоты и дизайн-концепции. У каждого проекта свой статус.','Портфолио',Path('scripts/portfolio.html').read_text(),action='<div class="actions"><a class="button" href="#operations-portal">Посмотреть экраны</a><a class="button secondary" href="#shipped">Работающие проекты</a></div>')

articles=[
('people-hour','Сколько на самом деле стоит час команды','Разделите полные расходы месяца на фактические продуктивные часы. В расходы включите начисления и взносы работодателя и согласуйте, какие дополнительные расходы относите на персонал.','Пересчитайте модель при снижении простоев и при найме. Сопоставьте выпуск и стоимость часа: увеличение занятости само по себе не подтверждает рост результата.','/demo/#people'),
('margin','Почему прибыль проекта падает до закрытия','Прогноз результата равен договорной выручке за вычетом фактических затрат и оценки оставшихся работ. Пересматривайте оценку после изменения объёма или производительности.','Отдельно фиксируйте неподтверждённые допработы. Выручку учитывайте после согласования заказчиком, а ожидаемые затраты показывайте в прогнозе.','/demo/#economics'),
('handoffs','Как найти узкое место между отделами','Измерьте отдельно время исполнения и время ожидания. Начните с нескольких заказов, которые прошли один и тот же маршрут.','Фиксируйте момент передачи, ответственного и причину возврата. Правило передачи проверяйте на реальных заказах и сравнивайте время ожидания до и после.','/demo/#process')]
article_visuals={'people-hour':staff_visual,'margin':project_visual,'handoffs':process_visual}
for slug,title,intro,detail,url in articles:
    page(f'/insights/{slug}/',title,intro,'База знаний',band(f'<div class="result-feature">{article_visuals[slug]}<div class="reading"><h2>Как применить</h2><p>{detail}</p>{button(url,"Открыть модель")}</div></div>'))
page('/insights/','База знаний собственника','Практические способы рассчитать стоимость часа, обновить прогноз по заказу и найти узкие места между подразделениями.','SOVA Systems',band('<div class="visual-list">'+''.join(f'<article class="visual-item">{article_visuals[slug]}<div><h3>{title}</h3><p>{intro}</p>{link(f"/insights/{slug}/", "Читать")}</div></article>' for slug,title,intro,_,_ in articles)+'</div>'))
def results(*items):
    return '<dl class="results" aria-live="polite">'+''.join(f'<div><dt>{label}</dt><dd data-output="{name}">—</dd></div>' for name,label in items)+'</dl>'
simulator="""<section class="vc-shell" id="business-simulator"><div class="wrap vc-layout">
<aside class="vc-sidebar"><div class="vc-sidebar-brand"><img src="/assets/owl.webp" width="36" height="44" alt=""><div><strong>SOVA</strong><span>Управление компанией</span></div></div><p class="vc-scenario-label">Учебное предприятие</p><label class="vc-role-label">Роль<select id="vc-role"><option value="owner">Собственник</option><option value="project">Руководитель проектов</option><option value="staffing">Кадровый специалист</option><option value="hr">HR</option><option value="sales">Продажи</option><option value="supply">Снабжение</option><option value="warehouse">Склад</option><option value="production">Производство</option><option value="logistics">Логистика</option><option value="finance">Финансы</option></select></label><nav id="vc-nav" aria-label="Рабочие разделы компании"></nav><button type="button" id="vc-reset" class="vc-reset">Сбросить изменения</button></aside>
<div class="vc-main"><header class="vc-top"><div><p class="vc-overline">Кабинет руководителя · Инженерная компания</p><h2 id="vc-view-title" tabindex="-1">Кабинет собственника</h2></div><span class="vc-demo-tag">Условные данные</span></header>
<div id="vc-kpis" class="vc-kpis" aria-live="polite"></div><p id="vc-notice" class="vc-notice" role="status"></p><div id="vc-content"></div>
<details class="vc-method"><summary>Логика расчётов</summary><p>Три исходных договора, выручка 10,6 млн ₽ и бюджет 7,8 млн ₽. Подписанный в учебном сценарии новый заказ добавляется в портфель. Закупка, выпуск, отгрузка и платежи отражаются по факту подтверждения в модели. Подбор, трудоустройство, выход и назначение сотрудника связаны последовательными контрольными точками. Учитываются только согласованные договоры. Мощность по договору А изначально уменьшена на 96 часов. Каждый выбранный вариант изменяет выручку, расходы, потребность или доступность часов и сроки. При дефиците мощность последующих рабочих дней составляет 36 часов в день. Время ожидания добавляется отдельно. После отметки выполнения даты этапа фиксируются, а прогноз оставшихся этапов пересчитывается. Оплата прогнозируется по согласованным условиям, аванс уже получен. Все данные и сценарии условные. Прогнозы не являются фактическими показателями предприятия.</p><p>Помощник использует заданные правила и факты модели. Действия выполняются только в учебном сценарии после подтверждения.</p></details>
<noscript>Для работы виртуальной компании требуется JavaScript.</noscript></div></div></section>"""
page('/demo/','Виртуальная компания SOVA','Откройте кабинет руководителя, перейдите к проблемному договору и примите решение. Продажи, снабжение, склад, производство, логистика, финансы и персонал связаны общими заказами и передачей результатов.','SOVA Systems',simulator)
calc='''<form class="tool" id="digital-calc"><div><label>Формат<select name="base"><option value="0">Экспресс-лендинг</option><option value="1">Сайт-визитка</option><option value="2" selected>Лендинг</option></select></label><fieldset><legend>Дополнительные работы</legend><label><input type="checkbox" name="seo"> SEO-запуск · 25 000 ₽</label><label><input type="checkbox" name="brand"> Логотип и стиль · 20 000 ₽</label><label><input type="checkbox" name="copy"> Тексты для рекламы · 10 000 ₽</label></fieldset><label class="check"><input type="checkbox" name="urgent"> Срочно · коэффициент 1,3</label></div><div class="surface"><figure class="vfigure"><figcaption>Состав стоимости</figcaption><div class="vbars" id="calc-breakdown"></div></figure>'''+results(('price','Предварительная стоимость'),('days','Ориентировочный срок'))+'''<p>Для срочной работы цена округляется до ближайшей тысячи рублей, расчётный срок составляет 60% обычного и минимум 2 дня.</p><a id="calc-send" class="button" href="/contact/">Запросить точную смету</a></div></form>'''
page('/calculator/','Рассчитайте стоимость Digital','Выберите формат сайта и состав работ. Передайте конфигурацию в заявку для уточнения сметы.','Калькулятор',band(calc))
opts=''.join(f'<option value="{slug}">{name}</option>' for slug,name,*_ in systems+digital)+''.join(f'<option value="digital-{i}">{name}</option>' for i,(name,_,_) in enumerate(tariffs))
contact=f'''<div class="tool"><div><h2>Каналы связи</h2><p>Расскажите о задаче, желаемом результате и сроках. Для первого разговора достаточно описания без внутренних документов.</p><div class="actions"><a class="button" href="https://max.ru/u/f9LHodD0cOJxaHjP7euO9rHNKsdUFfqWjvkFNKgqDM4CbcKD-4OMJVWttP4">Написать в MAX</a><a class="button secondary" href="https://vk.ru/olesyazhiltsova48">Написать ВКонтакте</a></div></div><form id="request" class="surface" action="https://formspree.io/f/myegpdqn" method="POST"><h2>Заявка на проект</h2><label>Имя<input name="name" autocomplete="name" required maxlength="110"></label><label>Телефон, почта или мессенджер<input name="contact" required minlength="5" maxlength="160"></label><label>Услуга<select name="service" id="service"><option value="">Не выбрана</option>{opts}</select></label><label>Описание задачи<textarea name="message" rows="5" required maxlength="3000"></textarea></label><input type="hidden" name="configuration"><div id="request-config"></div><label class="check"><input type="checkbox" required name="consent" value="yes"><span>Соглашаюсь на обработку данных для ответа на заявку. <a href="/policy.html">Политика конфиденциальности</a></span></label><button type="submit">Отправить заявку</button><p class="form-status" role="status"></p></form></div>'''
page('/contact/','Обсудим вашу задачу','Опишите, где теряется время, деньги или входящие заявки. Уточним исходные данные и формат работы.','Контакты',band(contact),extra=visual_flow([('Заявка','Описание задачи'),('Уточнение','Вводные и объём'),('Смета','Согласование работ')]))
privacy='''<div class="reading legal-links"><h2>Оператор и контакт</h2><p>Оператор сайта SOVA — Жильцова Олеся. Запросы об обработке данных направляйте на <a href="mailto:izbirkom-pk@mail.ru">izbirkom-pk@mail.ru</a>.</p><h2>Заявки и цель обработки</h2><p>Для ответа на заявку сайт принимает имя, указанный вами контакт, выбранную услугу и описание задачи. Отправка происходит через Formspree. Данные используются для обработки обращения и обсуждения договора. Согласие предоставляется в форме.</p><h2>Хранение и отзыв согласия</h2><p>Данные хранятся на срок, необходимый для обработки обращения. Чтобы отозвать согласие или запросить исправление и удаление данных, напишите оператору.</p><h2>Яндекс Метрика</h2><p>Яндекс Метрика подключается по выбору пользователя и используется для статистики посещений. Запись сессий отключена. Измените выбор в нижней части страницы. Браузер позволяет удалить сохранённые cookies.</p></div>'''
page('/policy.html','Политика конфиденциальности','Как SOVA обрабатывает данные заявок и настраивает аналитику посещений.','SOVA',band(privacy))
assessment_markup="""<section class="band assessment-band"><div class="wrap"><div id="assessment" class="assessment-app"><noscript><p>Для интерактивной диагностики включите JavaScript. <a href="/contact/?service=diagnostics">Обсудить задачу с SOVA</a>.</p></noscript><div id="assessment-live"></div></div></div></section>"""
page('/assessment/','Диагностика вашего бизнеса','Ответьте на 10 вопросов. Получите карту управленческих процессов и приоритетный первый шаг — без регистрации.','SOVA Systems',assessment_markup)
Path('sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{url}</loc></url>\n' for url in pages)+'</urlset>\n')
