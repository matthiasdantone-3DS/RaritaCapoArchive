const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// shim localStorage
const store = {};
global.localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k,v) => { store[k]=String(v); },
  removeItem: k => { delete store[k]; }
};
global.window = global;
global.window.dcodeIO = { bcrypt: bcrypt };
global.window.bcrypt = bcrypt;

function load(f){ eval(fs.readFileSync(path.join(__dirname,'..',f),'utf8')); }
load('js/auth.js');
const A = global.RC_AUTH;

function assert(cond,msg){ if(!cond){console.error('FAIL:',msg);process.exitCode=1;}else console.log('PASS:',msg); }

// register
let r = A.register('matthias','secret123');
console.log(r);
assert(r.ok, 'register ok');
assert(!JSON.stringify(store).includes('secret123'), 'password not stored in clear');

// duplicate
let r2 = A.register('matthias','x');
assert(!r2.ok, 'duplicate rejected');

// wrong password
let l = A.login('matthias','wrong');
assert(!l.ok, 'wrong password rejected');

// correct
let l2 = A.login('matthias','secret123');
assert(l2.ok, 'correct login');

// session current
let c = A.current();
assert(c && c.username==='matthias', 'session current');

// favorites
A.addFavorite({id:1,name:'test',rarity:'Raro',price:[100,200]});
let c2 = A.current();
assert(c2.favorites.length===1, 'favorite added');
// verify persisted hash
const users = JSON.parse(store['rc_users_v1']);
assert(users[0].hash.startsWith('$2'), 'bcrypt hash format');
assert(users[0].hash !== 'secret123', 'hash not plaintext');

// remove
A.removeFavorite(1);
assert(A.current().favorites.length===0, 'favorite removed');

// logout
A.logout();
assert(A.current()===null, 'logout clears session');

// short password rejected
let r3 = A.register('ab','123');
assert(!r3.ok, 'short inputs rejected');

console.log('Done.');
