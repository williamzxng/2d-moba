// MouseEvent fires for every button transition, including chorded buttons.
// Keep short taps until the next simulation step, independently of held buttons.
export class MouseButtons {
 constructor(){this.reset();}
 reset(){this.held=0;this.pending=0;}
 update(buttons){this.pending|=buttons&~this.held;this.held=buttons;}
 consume(){const buttons=this.held|this.pending;this.pending=0;return {attack:!!(buttons&1),skill0:!!(buttons&2),skill1:!!(buttons&4)};}
}
