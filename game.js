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
  constructor(firstTurn = null) {
    this.deck = Array.from({length: 4*10}, (_, i) => new Card(i%10+1));
    this.firstTurn = firstTurn === null ? (Math.random() < .5 | 0) : firstTurn;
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
    this.tables.forEach(table => {
      while (table.length) {
        const card = table.pop();
        if (Object.getPrototypeOf(card) === Card.prototype) { // house-deck cards
          discard.push(card);
        }
      }
    });
    // this._print_card_array(discard, `discard: `);
    this._shuffle(discard);
    this.deck.unshift(...discard);

    this._updScore();

    this.turn = this.firstTurn;
    this.firstTurn = (this.firstTurn + 1) % 2;
    this.standing = [false, false];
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
    // todo: autostand
    this._updScore();
  }

  drawCard() {
    this.turn += 2; // player/house move flag
    this._placeCard(this.deck.pop());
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
  }

  _endRound(winner) {
    if (winner === null) {
      alert(`The round is tied`);
    } else {
      this.rounds[winner]++;
      alert(`Player ${winner+1} wins the round`);
    }
    if (winner === null || this.rounds[winner] < 3) {
      this._reset();
    }
  }

  endTurn(stand = false) { // todo: resolve potential conflicts with autostand
    const current = this.turn & 1;
    // check winner
    if (this.sums[current] > 20) {
      // bust
      this._endRound(current^1);
      return;
    }
    if (this.tables[current].length === 9) {
      // 9-rule
      this._endRound(current);
      return;
    }
    this.standing[current] = stand;
    if (this.standing.every(s=>s)) {
      // all players standing
      if (this.sums[0] === this.sums[1]) {
        this._endRound(null); // tie
      } else {
        this._endRound(Number(this.sums[1] > this.sums[0]));
      }
      return;
    }
    
    this.turn ^= Number(!this.standing[current^1]); // pass the turn
    this.turn &= 1; // house subturn flag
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
    this.hands.forEach((hand, i) => {
      this._print_card_array(hand, `hand${i}: `);
    });
  }
}