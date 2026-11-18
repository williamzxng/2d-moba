import {HEROES,getShopItems} from './data.js';
import {abilityIcon,itemIcon} from './icons.js';

// Each skill card combines its upgrade illustration with its own ability seal.
// The seal and hero palette keep otherwise similar modules distinct in a row.
export function upgradeIcon(def,row,col) {
  if(row===3)return itemIcon(row,col);
  const hero=HEROES[def],entry=getShopItems(def)[row][col];
  const inner=svg=>svg.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
  const paired={cargo:'mine',wingmates:'drone',barrier:'shield'}[entry[2]];
  const glyph=paired?'<g transform="translate(1 3) scale(.68)">'+inner(abilityIcon(paired,hero.color))+'</g><g transform="translate(21 22) scale(.68)">'+inner(abilityIcon(paired,hero.color))+'</g>':inner(entry[2]==='battery'?itemIcon(3,5):abilityIcon(entry[2],hero.color));
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">'+
    '<g transform="translate(3 1) scale(.87)">'+glyph+'</g>'+
    '<circle cx="51" cy="51" r="12" fill="#203849" stroke="'+hero.color+'" stroke-width="2"/>'+
    '<g transform="translate(42 42) scale(.28)">'+inner(abilityIcon(row===2?hero.primaryIcon:hero.skills[row].icon,hero.color))+'</g></svg>';
}
