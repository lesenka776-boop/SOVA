(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.SovaFreeTools=factory()})(typeof window!=="undefined"?window:globalThis,function(){
"use strict";
const number=(v,k)=>{if(v===null||v===""||v===undefined)throw new Error("Заполните все поля");const n=Number(v);if(!Number.isFinite(n)||n<0||n>1e12)throw new Error("Проверьте значения");return n};
const round=x=>Math.round(x*100)/100;
function calc(kind,v){
 const n=k=>number(v[k],k),positive=k=>{const x=n(k);if(x<=0)throw new Error("Значение должно быть больше нуля");return x},bounded=(k,max)=>{const x=n(k);if(x>max)throw new Error("Проверьте процент");return x};
 if(kind==="hour"){const expenses=n("payroll")+n("overhead"),paid=positive("people")*positive("days")*positive("hours"),ratio=bounded("productive",100)/100;if(!ratio)throw new Error("Укажите положительную долю продуктивного времени");const productive=paid*ratio;return {paid:round(paid),productive:round(productive),paidCost:round(expenses/paid),productiveCost:round(expenses/productive)}}
 if(kind==="margin"){const revenue=positive("revenue"),spent=n("spent"),remaining=n("remaining"),extra=n("extra"),target=bounded("target",99.99)/100,cost=spent+remaining+extra,profit=revenue-cost,margin=profit/revenue*100,minPrice=cost/(1-target);return {cost:round(cost),profit:round(profit),margin:round(margin),minPrice:round(minPrice),discount:round(Math.max(0,(revenue-minPrice)/revenue*100)),gap:round(Math.max(0,minPrice-revenue))}}
 if(kind==="fot"){const payroll=n("salary")+n("bonus"),rate=bounded("rate",100)/100,contributions=payroll*rate,total=payroll+contributions+n("other"),people=positive("people");return {payroll:round(payroll),contributions:round(contributions),total:round(total),perPerson:round(total/people),year:round(total*12)}}
 throw new Error("Неизвестный расчет");
}
return {calc};
});
if(typeof document!=="undefined"){
 const form=document.querySelector("[data-sova-tool]");
 if(form){
 const fmt=new Intl.NumberFormat("ru-RU",{maximumFractionDigits:2}),kind=form.dataset.sovaTool;
 const render=(submit=false)=>{const error=form.querySelector("[data-tool-error]");try{
 const values=Object.fromEntries(new FormData(form)),answer=SovaFreeTools.calc(kind,values);for(const el of form.querySelectorAll("[data-result]")){const key=el.dataset.result;el.textContent=fmt.format(answer[key])+(el.dataset.unit?" "+el.dataset.unit:"");el.classList.toggle("negative",answer[key]<0)}
 error.textContent="";if(submit&&typeof window.sovaGoal==="function")window.sovaGoal("sova_tool_result");
 }catch(e){error.textContent=e.message;for(const el of form.querySelectorAll("[data-result]"))el.textContent="—"}};
 form.addEventListener("input",()=>render());form.addEventListener("submit",e=>{e.preventDefault();render(true)});render();
 }
}
