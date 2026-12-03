'use strict';
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const booking=document.querySelector('#booking');
if(booking){
 const result=booking.querySelector('[role=status]');
 const service=booking.querySelector('select');
 const time=booking.querySelector('#time'),day=booking.querySelector('#day');
 function update(){const option=service.selectedOptions[0];result.textContent=option.textContent+' · '+day.value+' · '+time.value+' · '+money(Number(option.value));}
 booking.addEventListener('change',update);
 booking.addEventListener('submit',e=>{e.preventDefault();result.textContent='Запись сформирована: '+service.selectedOptions[0].textContent+' · '+day.value+' · '+time.value+'. Это демонстрация, заявка не отправлена.';});
 update();
}
const shop=document.querySelector('#shop');
if(shop){
 const items=new Map();const cart=document.querySelector('#cart-items'),total=document.querySelector('#total'),status=document.querySelector('#cart-status'),checkout=document.querySelector('#checkout');
 function render(){cart.replaceChildren();let sum=0;for(const [name,item] of items){sum+=item.price*item.count;const row=document.createElement('div');row.className='row';const label=document.createElement('span');label.textContent=name+' × '+item.count;const remove=document.createElement('button');remove.type='button';remove.textContent='−';remove.setAttribute('aria-label','Уменьшить количество: '+name);remove.addEventListener('click',()=>{item.count--;if(!item.count)items.delete(name);render();status.textContent='Корзина обновлена.';});row.append(label,remove);cart.append(row);}if(!items.size)cart.textContent='Пока ничего не добавлено';total.textContent=money(sum);checkout.disabled=!items.size;}
 shop.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;const name=b.dataset.add;const item=items.get(name)||{price:Number(b.dataset.price),count:0};item.count++;items.set(name,item);render();status.textContent='Добавлено: '+name;});
 document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));shop.querySelectorAll('[data-category]').forEach(x=>x.hidden=b.dataset.filter!=='all'&&x.dataset.category!==b.dataset.filter);}));
 checkout.addEventListener('click',()=>{status.textContent='Демонстрационный заказ сформирован: '+document.querySelector('#fulfillment').value+'. Оплата и отправка не выполняются.';});
 render();
}
const palette=document.querySelector('#palette');
if(palette)palette.addEventListener('click',e=>{const b=e.target.closest('[data-color]');if(!b)return;document.querySelector('#brand-preview').style.background=b.dataset.color;document.querySelector('#brand-preview').style.color=b.dataset.ink;document.querySelector('#palette-status').textContent='Вариант: '+b.textContent;});
