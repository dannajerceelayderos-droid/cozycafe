import type { CustomerDef } from '../game/types';

export const CUSTOMERS: CustomerDef[] = [
  {
    id: 'mina', name: 'Mina', title: 'The Regular', personality: 'quiet',
    favorite: 'latte', skin: '#f2cbaa',
    hair: '#5b4636', shirt: '#a7bd97', spending: 1.0, patience: 42, unlockRep: 0,
    lines: {
      enter: ['It’s so peaceful here.', 'Morning… my usual spot.'],
      order: ['Could I get a latte, please?', 'A latte would be lovely.'],
      happy: ['Just how I like it.', 'This made my morning.'],
      meh: ['Oh… that’s alright.', 'Thank you anyway.'],
    },
  },
  {
    id: 'leo', name: 'Leo', title: 'The Student', personality: 'studious',
    favorite: 'matcha', skin: '#e9b892', hair: '#33291f', shirt: '#b9d1da',
    spending: 0.9, patience: 50, unlockRep: 0,
    lines: {
      enter: ['Need to study… and caffeine.', 'Is the window seat free?'],
      order: ['One matcha latte, please.', 'Matcha, to keep me going.'],
      happy: ['Perfect study fuel!', 'Focus mode: on.'],
      meh: ['Eh, it’ll do.', 'Back to the books.'],
    },
  },
  {
    id: 'sophie', name: 'Sophie', title: 'The Sweet Tooth', personality: 'sweet',
    favorite: 'strawberry_cake', skin: '#f6d0b8', hair: '#c98b5e', shirt: '#e7b4ad',
    spending: 1.2, patience: 38, unlockRep: 30,
    lines: {
      enter: ['Something sweet, please!', 'Is that… cake I smell?'],
      order: ['Strawberry cake, obviously!', 'The pinkest thing you have.'],
      happy: ['So dreamy and sweet!', 'Best cake in town.'],
      meh: ['Hmm, a little plain.', 'Still sweet, I guess.'],
    },
  },
  {
    id: 'noah', name: 'Noah', title: 'The Coffee Addict', personality: 'rushed',
    favorite: 'coffee', skin: '#c98a63', hair: '#241a12', shirt: '#c98b5e',
    spending: 1.0, patience: 24, unlockRep: 15,
    lines: {
      enter: ['Coffee. Now. Please.', 'Running late, running low.'],
      order: ['Just a coffee, quick!', 'Black coffee, make it fast.'],
      happy: ['You’re a lifesaver!', 'Ahh, alive again.'],
      meh: ['Cold… but caffeine.', 'Gotta run.'],
    },
  },
  {
    id: 'emma', name: 'Emma', title: 'The Influencer', personality: 'influencer',
    favorite: 'strawberry_latte', skin: '#f4ccab',
    hair: '#8a5a3a', shirt: '#f0c3a0', spending: 1.8, patience: 34, unlockRep: 60,
    lines: {
      enter: ['This place is SO aesthetic!', 'Ooh, perfect lighting.'],
      order: ['A strawberry latte — for the ’gram!', 'Something pink and pretty!'],
      happy: ['Posting this right now!', 'My followers will love it!'],
      meh: ['Not very photogenic…', 'I’ll crop it, I guess.'],
    },
  },
  {
    id: 'ollie', name: 'Ollie', title: 'The Neighbor', personality: 'cheerful',
    favorite: 'croissant', skin: '#e7b088', hair: '#6b4a2f', shirt: '#f4d9a0',
    spending: 1.1, patience: 44, unlockRep: 45,
    lines: {
      enter: ['Lovely day, isn’t it?', 'Just popping by!'],
      order: ['A warm croissant, please.', 'Croissant and a smile.'],
      happy: ['Buttery perfection!', 'See you tomorrow!'],
      meh: ['A touch dry, but nice.', 'Cheers all the same.'],
    },
  },
  {
    id: 'yuki', name: 'Yuki', title: 'The Dreamer', personality: 'sleepy',
    favorite: 'cocoa', skin: '#f2cbaa', hair: '#3a3550', shirt: '#b9d1da',
    spending: 1.0, patience: 48, unlockRep: 80,
    lines: {
      enter: ['So cozy… I could nap.', 'The rain sounds nice.'],
      order: ['Hot chocolate, please.', 'Something warm and gentle.'],
      happy: ['Mmm, so comforting.', 'Warm and dreamy.'],
      meh: ['A bit lukewarm…', 'Still cozy, thanks.'],
    },
  },
];

export const CUSTOMER_MAP: Record<string, CustomerDef> = Object.fromEntries(
  CUSTOMERS.map((c) => [c.id, c]),
);
