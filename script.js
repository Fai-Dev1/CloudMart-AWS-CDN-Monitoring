const $ = selector => document.querySelector(selector);
const tones = {iris:'#ebe6ff', mint:'#d8f2e7', sand:'#f6e4ce'};
const names = {iris:'لافندر', mint:'نعناعي', sand:'رملي'};
let selected = 'iris';
const cart = {iris:0, mint:0, sand:0};

for (const button of document.querySelectorAll('nav button')) {
  button.onclick = () => {
    $('nav [aria-pressed=true]').setAttribute('aria-pressed','false');
    button.setAttribute('aria-pressed','true');
    selected = button.dataset.key;
    $('#hero').src = 'images/' + selected + '.png';
    $('#hero').alt = 'كيبورد ' + names[selected];
    $('#color').textContent = 'اللون المختار — ' + names[selected];
    document.body.style.setProperty('--tone',tones[selected]);
  };
}

function updateCart(key,change) {
  cart[key] = Math.max(0,cart[key]+change);
  const count = Object.values(cart).reduce((a,b)=>a+b,0);
  $('#count').textContent = count;
  $('#items').innerHTML = Object.keys(cart).filter(k=>cart[k]).map(k=>
    `<aside><img src="images/${k}.png" alt=""><b>${names[k]}</b>
    <button aria-label="تقليل الكمية" onclick="updateCart('${k}',-1)">−</button>
    ${cart[k]}<button aria-label="زيادة الكمية" onclick="updateCart('${k}',1)">+</button></aside>`
  ).join('') || '<p>السلة فارغة</p>';
  $('#sum').textContent = 'الإجمالي  ' + (count*299).toLocaleString('ar-SA') + ' ريال';
  if (!$('dialog').open) $('dialog').showModal();
}
$('#add').onclick = () => updateCart(selected,1);
$('#bag').onclick = () => updateCart(selected,0);
