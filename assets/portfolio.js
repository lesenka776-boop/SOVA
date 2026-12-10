'use strict';
for(const a of document.querySelectorAll(".enlarge-preview"))a.addEventListener("click",e=>{e.preventDefault();a.toggleAttribute("data-enlarged")});document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelector("[data-enlarged]")?.removeAttribute("data-enlarged")});
