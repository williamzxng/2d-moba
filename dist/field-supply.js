import {HEROES, getShopItems} from './data.js';
import {abilityIcon} from './icons.js';
import {upgradeIcon} from './upgrade-art.js';

const el = id => document.getElementById(id);
const categories = ['Skill I', 'Skill II', 'Weapon', 'Utility'];
let inspected = null;
let tipState = '';

function itemState(game, row, index) {
  const hero = game.player;
  const ranks = hero.upgrades[row];
  const rank = ranks[index];
  const full = !rank && ranks.filter(Boolean).length >= 3;
  const price = game.price(hero, row, index);
  const shortfall = Math.max(0, Math.ceil(price - hero.solar));
  return {rank, price, full, shortfall, available: !full && rank < 2 && shortfall === 0};
}

function closeTip() {
  inspected?.removeAttribute('aria-describedby');
  inspected = null;
  tipState = '';
  el('supplyTip').hidden = true;
}

function positionTip(card) {
  const tip = el('supplyTip');
  const box = card.getBoundingClientRect();
  // Wide screens keep descriptions beside the case, clear of all 24 choices.
  const caseLeft = el('shop').getBoundingClientRect().left;
  const left = caseLeft - tip.offsetWidth - 12;
  const top = left >= 8 ? box.top + (box.height - tip.offsetHeight) / 2
    : box.top >= tip.offsetHeight + 10 ? box.top - tip.offsetHeight - 8 : box.bottom + 8;
  tip.style.left = Math.max(8, Math.min(left >= 8 ? left : box.left, innerWidth - tip.offsetWidth - 8)) + 'px';
  tip.style.top = Math.max(8, Math.min(top, innerHeight - tip.offsetHeight - 8)) + 'px';
}

function showTip(game, card) {
  if (inspected !== card) closeTip();
  inspected = card;
  const row = Number(card.dataset.row);
  const index = Number(card.dataset.index);
  const [name, benefit] = getShopItems(game.player.def)[row][index];
  const {rank, full, price, shortfall} = itemState(game, row, index);
  const state = [row,index,rank,full,price,shortfall].join('/');
  if (tipState !== state) {
    const status = rank === 2 ? 'Fully upgraded · Tier 2 / 2'
      : full ? 'Row full · 3 upgrades already chosen'
      : shortfall ? 'Next tier · ◈ ' + price + ' · Need ' + shortfall + ' more'
      : 'Next tier · ◈ ' + price + ' · Click to buy';
    el('supplyTip').innerHTML = '<div class="supply-tip-heading"><i>' + upgradeIcon(game.player.def,row,index) + '</i><div><span>' + categories[row] + ' · Tier ' + rank + ' / 2</span><strong>' + name + '</strong></div></div><p>' + benefit + ' per tier.</p><small>' + status + '</small>';
    tipState = state;
  }
  card.setAttribute('aria-describedby', 'supplyTip');
  el('supplyTip').hidden = false;
  positionTip(card);
}

function makeCard(game, buy, row, index, name) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'supply-card';
  card.dataset.row = row;
  card.dataset.index = index;
  card.innerHTML = '<span class="gear-art">' + upgradeIcon(game.player.def,row,index) + '</span><strong>' + name + '</strong><span class="gear-cost"></span><span class="supply-ranks" aria-hidden="true"><i></i><i></i></span>';
  card.onpointerenter = card.onfocus = () => showTip(game,card);
  card.onpointerleave = () => {
    if (inspected === card && document.activeElement !== card) closeTip();
  };
  card.onblur = () => { if (inspected === card) closeTip(); };
  card.onclick = () => {
    // Funds, rank limits and three distinct upgrades remain engine-validated.
    if (itemState(game,row,index).available && buy(row,index)) refreshSupply(game);
    showTip(game,card);
  };
  return card;
}

export function refreshSupply(game) {
  el('shopCurrency').textContent = Math.floor(game.player.solar);
  for (const label of el('supplyGrid').querySelectorAll('.supply-chosen')) {
    const row = Number(label.dataset.row);
    const chosen = game.player.upgrades[row].filter(Boolean).length;
    label.textContent = chosen + ' / 3 chosen';
    label.closest('.supply-shelf').dataset.chosen = chosen;
  }
  for (const card of el('supplyGrid').querySelectorAll('.supply-card')) {
    const row = Number(card.dataset.row), index = Number(card.dataset.index);
    const {rank,price,full,shortfall,available} = itemState(game,row,index);
    const [name,benefit] = getShopItems(game.player.def)[row][index];
    card.dataset.rank = rank;
    card.dataset.state = rank === 2 ? 'maxed' : full ? 'full' : shortfall ? 'saving' : 'available';
    card.setAttribute('aria-disabled',String(!available));
    card.setAttribute('aria-label',categories[row] + ': ' + name + ', ' + benefit + ' per tier. Tier ' + rank + ' of 2. ' +
      (rank === 2 ? 'Fully upgraded' : full ? 'Row full' : price + ' crystals' + (shortfall ? ', need ' + shortfall + ' more' : ', available')));
    card.querySelector('.gear-cost').textContent = rank === 2 ? 'MAX' : full ? 'FULL' : '◈ ' + price;
  }
  if (inspected?.isConnected) showTip(game,inspected);
}

export function openSupply(game, buy) {
  closeTip();
  const hero = HEROES[game.player.def];
  const names = [hero.skills[0].name,hero.skills[1].name,hero.primary,'Field kit'];
  const icons = [hero.skills[0].icon,hero.skills[1].icon,hero.primaryIcon,'shield'];
  const colors = ['#e8ac66','#b59cde','#77c9d6','#aaca85'];
  el('shopHero').textContent = hero.name + ' / Loadout';
  const grid = el('supplyGrid');
  grid.replaceChildren();
  getShopItems(game.player.def).forEach((items,row) => {
    const section = document.createElement('section');
    section.className = 'supply-row';
    section.style.setProperty('--row-color',colors[row]);
    section.setAttribute('aria-labelledby','supplyCategory' + row);
    section.innerHTML = '<div class="supply-category"><div class="category-emblem">' + abilityIcon(icons[row],hero.color) + '</div><span>' + categories[row] + '</span><h3 id="supplyCategory' + row + '">' + names[row] + '</h3></div><div class="supply-shelf"><div class="shelf-heading"><span class="supply-chosen" data-row="' + row + '">0 / 3 chosen</span><span class="supply-choices" aria-hidden="true"><i></i><i></i><i></i></span></div><div class="supply-items"></div></div>';
    const shelf = section.querySelector('.supply-items');
    items.forEach(([name],index) => shelf.append(makeCard(game,buy,row,index,name)));
    grid.append(section);
  });
  refreshSupply(game);
  // Opening does not obscure the first row with an automatic tooltip.
  el('closeShop').focus({preventScroll:true});
}

export function hideSupplyTip() { closeTip(); }
el('supplyScroll').addEventListener('scroll',closeTip,{passive:true});
window.addEventListener('resize',closeTip);
