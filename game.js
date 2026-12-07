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


// stock card
export class Card {
  constructor(base_value, skin = null) {
    this.base_value = base_value;
    this.skin = skin;
    this.value = this.base_value;
  }

  calc(sum, i = null, table = []) {
    return sum + this.value;
  }
}

// player cards
export class CardP extends Card {
}

export class CardM extends Card {
  constructor(base_value, skin = null, state = 1) {
    super(base_value, skin);
    this.value = -this.base_value;
  }
}

export class CardPM extends Card {
  constructor(base_value, skin = null, state = 1) {
    super(base_value, skin);
    this.state = state;
    // this.toggles = [this.toggleSign];
  }

  toggleSign() {
    this.state ^= 1;
    this.value = (this.state & 1) ? this.base_value : -this.base_value;
  }
}

// class CardGold {

// }



export class Game {
  constructor(firstTurn = 0) {
    this.deck = Array.from({length: 4*10}, (_, i) => Math.trunc(i/4) + 1);
    this.firstTurn = firstTurn;
    this.tables = Array.from( {length: 2}, ()=>Array(9));
    this.hands = Array.from( {length: 2}, ()=>Array(4));
  }

  _shuffle(set = this.deck) {
    // todo: change to better FY
    for(let i=set.length;i;) {
      i--;
      const j = Math.random()*i | 0;
      [set[i], set[j]] = [set[j], set[i]];
    }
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
    // house deck
    this._shuffle();

    // stock deck for filling hands
    const handPad = [
      ...Array.from( {length: 6}, (_, i) => new CardP(i+1) ),
      ...Array.from( {length: 6}, (_, i) => new CardP(i+1) ),
      ...Array.from( {length: 6}, (_, i) => new CardM(i+1) ),
      ...Array.from( {length: 6}, (_, i) => new CardM(i+1) ),
      ...Array.from( {length: 6}, (_, i) => new CardPM(i+1) ),
      ...Array.from( {length: 6}, (_, i) => new CardPM(i+1) )
    ];
    this._shuffle(handPad);

    // fill hands
    if (!hands || !Array.isArray(hands)) {
      hands = new Array(2);
    }
    for (let i = 0; i < 2; i++) {
      if (!Array.isArray(hands[i])) {
        hands[i] = [];
      }
      while (hands[i].length < 4 && handPad) { // change to 10 for classic randomization
        hands[i].push(handPad.pop());
      }
      this._shuffle(hands[i]);

      this.hands[i] = hands[i].slice(0, 4);
    }

    this._reset();
    this.rounds = [0, 0];
  }

  draw() {
    const card = this.deck.pop();
    this.turn += 2; // player/house move flag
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

  _print_card_array(array) {
    const values = array.map(card => {
      if (!card) return "_";
      return card.value;
    });
    console.log(values);
  }

  log() {
    this.hands.forEach(hand => {
      this._print_card_array(hand);
    });
  }
}



