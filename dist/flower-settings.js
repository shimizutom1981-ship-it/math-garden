/* One balance sheet. Prices are in even coins. Odds are percentages. */
(function(root){
  'use strict';
  const settings={
    lesson:{coins:100,xp:200,tickets:1,questionPercent:70,subjectPercent:20,multipliers:[1,2,3]},
    practice:{first:10,repeat:3,exam:2},
    growth:{first:200,step:10,friendStep:1},
    draw:{guaranteed:7,unseenWeight:2},
    rarity:{
      N:  {min:100, max:200, odds:45,petals:1, coins:5, exchange:5},
      R:  {min:300, max:500, odds:30,petals:2, coins:10,exchange:10},
      SR: {min:800, max:1200,odds:15,petals:4, coins:20,exchange:25},
      SSR:{min:2000,max:3000,odds:8, petals:8, coins:40,exchange:60},
      UR: {min:5000,max:8000,odds:2, petals:15,coins:80,exchange:120}
    }
  };
  root.FlowerSettings=settings;
})(globalThis);
