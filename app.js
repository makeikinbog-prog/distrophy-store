/* DISTROPHY.0SIZE — Telegram Mini App frontend.
   Replace demo products and image files with the real store inventory.
   Production checkout requires a trusted backend and payment provider. */
const tg = window.Telegram?.WebApp;
const products = [
 {id:1,name:"Archive Jacket",price:8500,category:"Верхняя одежда",size:"M",condition:"ARCHIVE",tag:"01 / OUTERWEAR",image:"assets/outerwear.jpg",description:"Архивная куртка. Состояние, состав и дополнительные замеры уточняются перед покупкой.",sizes:["S","M","L"]},
 {id:2,name:"Vintage Denim",price:6200,category:"Деним",size:"L",condition:"VINTAGE",tag:"02 / DENIM",image:"assets/denim.jpg",description:"Джинсы из подборки vintage. Перед заказом уточните посадку и замеры.",sizes:["S","M","L","XL"]},
 {id:3,name:"Graphic Shirt",price:3900,category:"Футболки",size:"S",condition:"SELECTED",tag:"03 / TOPS",image:"assets/tops.jpg",description:"Футболка с графическим принтом. Подробности о составе и замерах можно уточнить у продавца.",sizes:["S","M","L"]}
];
const money = n => new Intl.NumberFormat("ru-RU").format(n) + " ₽";
let category="Все вещи",cart=read("distrophy_cart",[]),favorites=read("distrophy_favs",[]),selectedProduct=null,selectedSize=null,drawerMode="cart",previousFocus=null;
function read(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
function save(){try{localStorage.setItem("distrophy_cart",JSON.stringify(cart));localStorage.setItem("distrophy_favs",JSON.stringify(favorites))}catch{} updateCounts()}
function updateCounts(){document.querySelector("#cartCount").textContent=cart.reduce((s,x)=>s+x.qty,0);document.querySelector("#favCount").textContent=favorites.length}
function toast(msg){const el=document.querySelector("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2200)}
function productById(id){return products.find(p=>p.id===Number(id))}
function renderProducts(){
 let list=products.filter(p=>(category==="Все вещи"||p.category===category)&&(`${p.name} ${p.category} ${p.tag}`.toLowerCase().includes(document.querySelector("#search").value.toLowerCase())));
 const sort=document.querySelector("#sort").value;if(sort==="asc")list.sort((a,b)=>a.price-b.price);if(sort==="desc")list.sort((a,b)=>b.price-a.price);
 document.querySelector("#itemCount").textContent=String(list.length).padStart(2,"0")+" ITEMS";
 document.querySelector("#productGrid").innerHTML=list.length?list.map(p=>`<article class="product"><div class="product-image" data-open="${p.id}"><img src="${p.image}" alt="${esc(p.name)}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=80'"><span class="product-tag">${esc(p.tag)}</span><button class="heart ${favorites.includes(p.id)?"on":""}" data-fav="${p.id}" aria-label="Добавить в избранное">${favorites.includes(p.id)?"♥":"♡"}</button></div><div class="product-info"><div><div class="product-name">${esc(p.name)}</div><div class="product-sub">${esc(p.category)} · ${esc(p.condition)}</div></div><div class="product-price">${money(p.price)}</div></div></article>`).join(""):`<div class="empty">NO ITEMS FOUND</div>`;
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function setCategory(c){category=c;document.querySelectorAll("[data-filter]").forEach(b=>b.classList.toggle("active",b.dataset.filter===c));document.querySelector("#catalog").scrollIntoView({behavior:"smooth"});renderProducts()}
function toggleFavorite(id){id=Number(id);favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];save();renderProducts();if(drawerMode==="favorites"&&document.querySelector("#drawer").classList.contains("open"))renderDrawer();toast(favorites.includes(id)?"ADDED TO SAVED":"REMOVED FROM SAVED")}
function openProduct(id){const p=productById(id);if(!p)return;selectedProduct=p;selectedSize=p.sizes[0];previousFocus=document.activeElement;renderProductModal();document.querySelector("#productModal").classList.add("open");document.body.style.overflow="hidden";if(tg?.BackButton){tg.BackButton.show();tg.BackButton.onClick(closeProduct)}}
function renderProductModal(){const p=selectedProduct;document.querySelector("#modalContent").innerHTML=`<button class="modal-close" id="modalClose" aria-label="Закрыть">×</button><img src="${p.image}" alt="${esc(p.name)}" onerror="this.src='https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=80'"><div class="modal-info"><div class="section-index">${esc(p.tag)}</div><h3>${esc(p.name)}</h3><div class="eyebrow">${esc(p.category)} / ${esc(p.condition)}</div><div class="modal-price">${money(p.price)}</div><p>${esc(p.description)}</p><div class="eyebrow">SELECT SIZE</div><div class="size-list">${p.sizes.map(s=>`<button data-size="${s}" class="${s===selectedSize?"selected":""}">${s}</button>`).join("")}</div><button class="primary-btn" id="addToCart">ADD TO BAG ↗</button></div>`}
function closeProduct(){document.querySelector("#productModal").classList.remove("open");document.body.style.overflow="";if(tg?.BackButton){tg.BackButton.hide();tg.BackButton.offClick(closeProduct)}previousFocus?.focus?.()}
function addToCart(id,size){const p=productById(id);if(!p)return;const found=cart.find(x=>x.id===p.id&&x.size===size);if(found)found.qty++;else cart.push({id:p.id,size,qty:1});save();closeProduct();toast("ADDED TO BAG")}
function openDrawer(mode="cart"){drawerMode=mode;document.querySelector("#drawerTitle").textContent=mode==="favorites"?"SAVED PIECES":"SHOPPING BAG";renderDrawer();document.querySelector("#drawer").classList.add("open");document.querySelector("#overlay").classList.add("open");document.body.style.overflow="hidden";if(tg?.BackButton){tg.BackButton.show();tg.BackButton.onClick(closeDrawer)}}
function closeDrawer(){document.querySelector("#drawer").classList.remove("open");document.querySelector("#overlay").classList.remove("open");document.body.style.overflow="";if(tg?.BackButton){tg.BackButton.hide();tg.BackButton.offClick(closeDrawer)}}
function renderDrawer(){const host=document.querySelector("#drawerItems");if(drawerMode==="favorites"){const list=favorites.map(productById).filter(Boolean);host.innerHTML=list.length?list.map(p=>`<div class="cart-row"><img src="${p.image}" alt=""><div><strong>${esc(p.name)}</strong><small>${money(p.price)} · ${esc(p.category)}</small><div class="qty"><button data-remove-fav="${p.id}">×</button><button data-open="${p.id}">VIEW</button></div></div></div>`).join(""):`<div class="empty">NO SAVED PIECES</div>`;document.querySelector(".cart-total").style.display="none";document.querySelector("#checkoutBtn").style.display="none";return}
 document.querySelector(".cart-total").style.display="flex";document.querySelector("#checkoutBtn").style.display="block";
 host.innerHTML=cart.length?cart.map((x,i)=>{const p=productById(x.id);return p?`<div class="cart-row"><img src="${p.image}" alt=""><div><strong>${esc(p.name)}</strong><small>SIZE: ${esc(x.size)} · ${money(p.price)}</small><div class="qty"><button data-qty="${i}" data-delta="-1">−</button><span>${x.qty}</span><button data-qty="${i}" data-delta="1">+</button><button data-delete="${i}" aria-label="Удалить">×</button></div></div><small>${money(p.price*x.qty)}</small></div>`:""}).join(""):`<div class="empty">YOUR BAG IS EMPTY</div>`;
 document.querySelector("#cartTotal").textContent=money(cart.reduce((s,x)=>s+(productById(x.id)?.price||0)*x.qty,0));
}
function changeQty(i,d){if(!cart[i])return;cart[i].qty+=d;if(cart[i].qty<=0)cart.splice(i,1);save();renderDrawer()}
function checkout(){
 if(!cart.length){toast("YOUR BAG IS EMPTY");return}
 const lines=cart.map(x=>{const p=productById(x.id);return `${p.name} / ${x.size} × ${x.qty} — ${money(p.price*x.qty)}`});
 const total=cart.reduce((s,x)=>s+(productById(x.id)?.price||0)*x.qty,0);
 const payload={type:"distrophy_order_request",items:cart.map(x=>({product_id:x.id,size:x.size,quantity:x.qty})),total,currency:"RUB"};
 const message=["ЗАПРОС НА ЗАКАЗ DISTROPHY.0SIZE","",...lines,"",`ИТОГО: ${money(total)}`,"","Прошу подтвердить наличие, доставку и доступный способ оплаты."].join("\n");
 if(tg?.initData){try{tg.sendData(JSON.stringify(payload));toast("ЗАПРОС ОТПРАВЛЕН БОТУ");}catch{openBotWithMessage(message)}}else{openBotWithMessage(message)}
}
async function openBotWithMessage(message){try{await navigator.clipboard?.writeText(message);toast("СОСТАВ ЗАКАЗА СКОПИРОВАН — ВСТАВЬТЕ ЕГО В ЧАТ БОТА")}catch{toast("ОТКРОЙТЕ БОТА; СОСТАВ ЗАКАЗА НУЖНО СФОРМИРОВАТЬ ЧЕРЕЗ BACKEND")}const url="https://t.me/DistrophyStoreBot";if(tg?.openTelegramLink)tg.openTelegramLink(url);else window.open(url,"_blank","noopener")}
function showFavorites(){openDrawer("favorites")}
function closePanels(){closeDrawer()}
function initTelegram(){
 if(!tg)return;
 try{tg.ready();tg.expand();tg.setHeaderColor?.("#11100f");tg.setBackgroundColor?.("#11100f");tg.disableVerticalSwipes?.();if(tg.isVersionAtLeast?.("7.7"))tg.requestFullscreen?.();
 const p=tg.themeParams||{};if(p.bg_color)document.documentElement.style.setProperty("--bg",p.bg_color);if(p.text_color)document.documentElement.style.setProperty("--ink",p.text_color);
 }catch(e){console.warn("Telegram WebApp init:",e)}
}
document.addEventListener("click",e=>{
 const open=e.target.closest("[data-open]");if(open){e.preventDefault();openProduct(open.dataset.open);return}
 const fav=e.target.closest("[data-fav]");if(fav){e.stopPropagation();toggleFavorite(fav.dataset.fav);return}
 const size=e.target.closest("[data-size]");if(size){selectedSize=size.dataset.size;renderProductModal();return}
 const qty=e.target.closest("[data-qty]");if(qty){changeQty(Number(qty.dataset.qty),Number(qty.dataset.delta));return}
 const del=e.target.closest("[data-delete]");if(del){cart.splice(Number(del.dataset.delete),1);save();renderDrawer();return}
 const rmf=e.target.closest("[data-remove-fav]");if(rmf){toggleFavorite(rmf.dataset.removeFav);return}
 const filter=e.target.closest("[data-filter]");if(filter){setCategory(filter.dataset.filter);return}
 const cat=e.target.closest("[data-category]");if(cat){setCategory(cat.dataset.category);return}
 const go=e.target.closest("[data-go]");if(go){document.getElementById(go.dataset.go).scrollIntoView({behavior:"smooth"});return}
});
document.querySelector("#productModal").addEventListener("click",e=>{if(e.target.id==="modalClose")closeProduct();if(e.target.id==="addToCart")addToCart(selectedProduct.id,selectedSize);if(e.target===e.currentTarget)closeProduct()});
document.querySelector("#favoritesTop").addEventListener("click",showFavorites);document.querySelector("#favoritesBottom").addEventListener("click",showFavorites);
document.querySelector("#cartTop").addEventListener("click",()=>openDrawer("cart"));document.querySelector("#cartBottom").addEventListener("click",()=>openDrawer("cart"));
document.querySelector("#closeDrawer").addEventListener("click",closeDrawer);document.querySelector("#overlay").addEventListener("click",closeDrawer);
document.querySelector("#checkoutBtn").addEventListener("click",checkout);
document.querySelector("#search").addEventListener("input",renderProducts);document.querySelector("#sort").addEventListener("change",renderProducts);
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeProduct();closeDrawer()}});
initTelegram();renderProducts();updateCounts();
