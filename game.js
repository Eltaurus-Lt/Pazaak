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
    this.deck = Array.from({length: 4*10}, (_, i) => new Card(i%10+1));
    this.firstTurn = firstTurn;
    this.tables = Array.from( {length: 2}, ()=>[]);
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
      if (card instanceof Card) { // house-deck cards
        discard.push(card);
      }
      table = [];
    }));
    this._shuffle(discard);
    this.deck.unshift(...discard);

    this._updScore();

    this.turn = this.firstTurn;
    this.firstTurn = (this.firstTurn + 1) % 2;
    this.stand = [false, false];
  }


  init(hands) {
    // house deck
    this._shuffle();

    // stock deck for filling hands
    const handPad = [
      { subSet: CardP, sets: 2 },
      { subSet: CardM, sets: 2 },
      { subSet: CardPM, sets: 2 },
    ].flatMap(({ subSet, sets }) =>
      Array.from( { length: 6*sets }, (_, i) => new subSet(i%6+1) )
    );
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

  _updScore() {
    this.sums = [0, 0];
    this.tables.forEach((table, i) => {
      this.sums[i] = table.reduce((sum, card, j) => card.calc(sum, j, table), 0);
    });
  }

  _placeCard(card) {
    const table = this.tables[this.turn & 1];
    if (table.length < 9) {
      table.push(card);
    } else {
      // todo: throw error
      console.error("forbidden state");
    }
    this._updScore();
  }

  draw() {
    this._placeCard(this.deck.pop());
    this.turn += 2; // player/house move flag
    // todo: autostand
  }

  playCard(card) {
    const hand = this.hands[this.turn & 1]
    const i = hand.indexOf(card);
    if (i < 0) {
      // todo: throw error
      console.error("forbidden card");
      return;
    }
    hand[i] = undefined;
    this._placeCard(card);
    // todo: autostand
  }

  _endRound(winner) {

  }

  endTurn(stand = false) { // todo: resolve potential conflicts with autostand

    // check winner
    // todo ...
    // current player bust
    // current player full table
    // both player stand stand
    // this.hands[this.turn & 1]
    this.turn ^= 3;
  }


  // logging
  _print_card_array(array, prefix = "") {
    const values = array.map(card => {
      if (!card) return "_";
      return card.value;
    });
    console.log(prefix +`${values}`);
  }

  log() {
    console.log("---State---");
    this._print_card_array(this.deck, `house deck (${this.deck.length}): `);
    this.tables.forEach((table, i) => {
      this._print_card_array(table, `table${i}: `);
    });
    // this.hands.forEach((hand, i) => {
    //   this._print_card_array(hand, `hand${i}: `);
    // });
  }
}