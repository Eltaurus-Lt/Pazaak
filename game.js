// This script is part of the Open Pazaak software.
// Source: github.com/Eltaurus-Lt/Pazaak

// Copyright (c) 2026 Eltaurus
// Contact: 
//     Email: Eltaurus@inbox.lt
//     GitHub: github.com/Eltaurus-Lt

// Permission is granted to use, copy, modify, and distribute this software
// for non-commercial purposes only, provided that this copyright notice and
// attribution to the original author are included in all copies and
// substantial portions of the software.

// Commercial use of this software, including incorporation into commercial
// products or services, requires prior written permission from the copyright
// holder.

// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.



export class Card {
  constructor(base_value, owner = 0, frame = Null, skin = Null ) {
    this.base_value = base_value;
  }

  value() {
    return this.base_value;
  }

  calc(sum, table = []) {
    return sum + this.value();
  }
}

// class CardPM {
//   constructor(base_value, owner = 0, frame = Null, skin = Null, state = 1) {
//     super(base_value, owner, frame, skin);
//     this.state = state;
//     this.toggles = [this.toggle];
//   }

//   toggle() {
//     this.state ^= 1;
//   }

//   value() {
//     return (this.state & 1) ? this.base_value : -this.base_value;
//   }
// }

// class CardGold {
// }

export class Game {
  constructor(firstTurn = 0) {
    this.deck = Array.from({length: 4*10}, (_, i) => Math.trunc(i/4) + 1);
    this.firstTurn = firstTurn;
    this.tables = Array.from( {length: 2}, ()=>Array(9));
  }

  _shuffle(set = this.deck) {
    // todo: change to better FY
    for(let i=set.length;i;) [set[i--],set[Math.random()*i|0]]=[set[Math.random()*i|0],set[i]];
  }

  _reset() { // new round
    const discard = [];
    this.tables.forEach(table => table.forEach(card => {
      discard.push(card);
    }));
    this._shuffle(discard);
    this.deck.unshift(discard);

    this.sums = [0, 0];

    this.turn = this.firstTurn;
    this.firstTurn = (this.firstTurn + 1) % 2;
  }

  init(hands) {
    this._shuffle();

    this.rounds = [0, 0];
    this._reset();
  }

  draw() {
    const card = this.deck.pop();
    this.turn += 2; 
    // todo
  }

  pass() {
    // todo
  }

  next() {
    // todo
  }

  check_winner() {
    // todo
  }

  log() {
    // todo
  }
}



