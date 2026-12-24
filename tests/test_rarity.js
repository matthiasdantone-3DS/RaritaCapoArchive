const fs = require('fs');
const path = require('path');
global.window = global;
function load(f){ eval(fs.readFileSync(path.join(__dirname,'..',f),'utf8')); }
load('js/data.js');
load('js/rarity.js');

const R = global.RC_RARITY;
const D = global.RC_DATA;

function assert(cond, msg){ if(!cond){ console.error('FAIL:', msg); process.exitCode = 1; } else console.log('PASS:', msg); }

// Raf Simons 90s jacket mint limited
let r = R.compute({ brand:'raf-simons', category:'jacket', era:'90s', condition:'mint', specials:['limited'] });
console.log(JSON.stringify({score:r.score,level:r.level.name,price:[r.priceMin,r.priceMax]},null,2));
assert(r.score >= 85, 'Raf Simons 90s mint limited should be Estremamente raro');
assert(r.priceMin < r.priceMax, 'price range valid');

// Generic tee 20s poor
let r2 = R.compute({ brand:'other', category:'tee', era:'20s', condition:'poor', specials:[] });
console.log(JSON.stringify({score:r2.score,level:r2.level.name,price:[r2.priceMin,r2.priceMax]},null,2));
assert(r2.score <= 24, 'Generic tee 20s poor should be Comune');
assert(r2.priceMin >= 20, 'min price floor');

// searchCatalog
let hits = R.searchCatalog('raf');
assert(hits.length >= 2, 'search raf returns items');
let all = R.searchCatalog('');
assert(all.length === D.CATALOG.length, 'empty search returns all');

// levelFromScore boundaries
assert(R.levelFromScore(0).name === 'Comune', 'score 0');
assert(R.levelFromScore(100).name === 'Estremamente raro', 'score 100');
assert(R.levelFromScore(50).name === 'Raro', 'score 50');

console.log('Done.');
