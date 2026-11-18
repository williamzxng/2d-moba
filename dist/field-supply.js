import {HEROES, ITEMS} from './data.js';
import {abilityIcon, itemIcon} from './icons.js';

const el = id => document.getElementById(id);
const categories = ['Skill I', 'Skill II', 'Weapon', 'Utility'];
let category = 0;
let inspected = null;

function itemState(game, index) {
  const hero = game.player;
  const ranks = hero.upgrades[category];
  const rank = ranks[index];
  const full = !rank && ranks.filter(Boolean).length >= 3;
  const price = game.price(hero, category, index);
  return {rank, price, full, available: !full && rank < 2 && hero.solar >= price};
}

function closeTip() {
  inspected?.removeAttribute('aria-describedby');
  inspected = null;
  el('supplyTip').hidden = true;
}

function showTip(game, card) {
  closeTip();
  inspected = card;
  const col = Number(card.dataset.index);
  const [name, benefit] = ITEMS[category][col];
  const {rank, full, price} = itemState(game, col);
  const tip = el('supplyTip');
  const status = rank === 2 ? 'Fully upgraded' : full ? 'Three upgrades selected' : 'Next tier · ◈ ' + price;
  tip.innerHTML = '<strong>' + name + '</strong><p>' + benefit + ' per tier.</p><small>' + status + '</small>';
  card.setAttribute('aria-describedby', tip.id);
  tip.hidden = false;
  const box = card.getBoundingClientRect();
  const left = box.left - tip.offsetWidth - 10;
  const top = left >= 8 ? box.top + (box.height - tip.offsetHeight) / 2
    : box.top >= tip.offsetHeight + 10 ? box.top - tip.offsetHeight - 8 : box.bottom + 8;
  tip.style.left = Math.max(8, Math.min(left >= 8 ? left : box.left, innerWidth - tip.offsetWidth - 8)) + 'px';
  tip.style.top = Math.max(8, Math.min(top, innerHeight - tip.offsetHeight - 8)) + 'px';
}

function drawShelf(game, buy) {
  closeTip();
  const hero = HEROES[game.player.def];
  const names = [hero.skills[0].name, hero.skills[1].name, hero.primary, 'Field kit'];
  const icons = [hero.skills[0].icon, hero.skills[1].icon, hero.primaryIcon, 'shield'];
  for (const [index, button] of Array.from(el('supplyTabs').children).entries()) {
    button.innerHTML = abilityIcon(icons[index], hero.color) + '<span>' + categories[index] + '</span>';
    button.setAttribute('aria-pressed', String(category === index));
    button.setAttribute('aria-label', categories[index] + ' · ' + names[index]);
  }
  el('shelfName').textContent = names[category];
  el('chosenCount').textContent = game.player.upgrades[category].filter(Boolean).length + ' / 3 chosen';
  const grid = el('supplyGrid');
  grid.replaceChildren();
  for (const [index, [name, benefit]] of ITEMS[category].entries()) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'supply-card';
    card.dataset.index = index;
    const {rank, full, price} = itemState(game, index);
    card.setAttribute('aria-label', name + ', ' + benefit + ' per tier. Tier ' + rank + ' of 2. ' +
      (rank === 2 ? 'Fully upgraded' : full ? 'Category full' : price + ' crystals'));
    card.dataset.rank = rank;
    card.innerHTML = '<span class="supply-ranks" aria-hidden="true"><i></i><i></i></span>' +
      '<span class="gear-art">' + itemIcon(category, index) + '</span><strong>' + name + '</strong>' +
      '<span class="gear-cost">' + (rank === 2 ? 'MAX' : full ? 'FULL' : '◈ ' + price) + '</span>';
    card.onpointerenter = card.onfocus = () => showTip(game, card);
    card.onpointerleave = card.onblur = () => { if (inspected === card) closeTip(); };
    card.onclick = () => {
      if (!buy(category, index)) return;
      drawShelf(game, buy);
      grid.children[index].focus({preventScroll:true});
    };
    grid.append(card);
  }
  refreshSupply(game);
}

export function refreshSupply(game) {
  el('shopCurrency').textContent = Math.floor(game.player.solar);
  for (const card of el('supplyGrid').children) {
    const available = itemState(game, Number(card.dataset.index)).available;
    card.setAttribute('aria-disabled', String(!available));
  }
}

export function openSupply(game, buy) {
  category = 0;
  el('shopHero').textContent = HEROES[game.player.def].name + ' / Loadout';
  const tabs = el('supplyTabs');
  tabs.replaceChildren();
  categories.forEach((name, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.onclick = () => { category = index; drawShelf(game, buy); };
    tabs.append(button);
  });
  drawShelf(game, buy);
  tabs.firstElementChild.focus({preventScroll:true});
}

export function hideSupplyTip() { closeTip(); }
el('supplyScroll').addEventListener('scroll', closeTip, {passive:true});
window.addEventListener('resize', closeTip);
