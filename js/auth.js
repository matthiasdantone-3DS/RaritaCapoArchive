// auth.js - Account locale con password hashate con bcrypt (salt incluso).
// Nota: storage locale, solo demo. Nessuna chiave/segreto nel codice.

window.RC_AUTH = (function () {
  'use strict';
  const KEY = 'rc_users_v1';
  const SESSION = 'rc_session_v1';
  const ATTEMPTS = 'rc_attempts_v1';

  function bcrypt() {
    if (window.dcodeIO && window.dcodeIO.bcrypt) return window.dcodeIO.bcrypt;
    if (window.bcrypt) return window.bcrypt;
    return null;
  }

  function loadUsers() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
  }
  function saveUsers(u) { localStorage.setItem(KEY, JSON.stringify(u)); }

  function register(username, password) {
    username = (username || '').trim().toLowerCase();
    if (username.length < 3) return { ok: false, msg: 'Username troppo corto (min 3).' };
    if (!password || password.length < 6) return { ok: false, msg: 'Password troppo corta (min 6).' };
    const users = loadUsers();
    if (users.some(u => u.username === username)) return { ok: false, msg: 'Username già in uso.' };
    const b = bcrypt();
    if (!b) return { ok: false, msg: 'Libreria bcrypt non caricata.' };
    const hash = b.hashSync(password, 10); // salt incluso
    const user = { username, hash, favorites: [], created: Date.now() };
    users.push(user);
    saveUsers(users);
    setSession(username);
    return { ok: true, msg: 'Account creato.', user: { username, favorites: [] } };
  }

  function getAttempts() {
    try { return JSON.parse(localStorage.getItem(ATTEMPTS) || '{}'); } catch (e) { return {}; }
  }
  function setAttempts(a) { localStorage.setItem(ATTEMPTS, JSON.stringify(a)); }
  function checkLock(username) {
    const a = getAttempts();
    const rec = a[username];
    if (!rec) return { locked: false };
    const now = Date.now();
    if (rec.lockUntil && now < rec.lockUntil) {
      const secs = Math.ceil((rec.lockUntil - now) / 1000);
      return { locked: true, msg: 'Troppi tentativi. Riprova tra ' + secs + 's.' };
    }
    return { locked: false };
  }
  function recordFailure(username) {
    const a = getAttempts();
    const rec = a[username] || { count: 0, lockUntil: 0 };
    rec.count = (rec.count || 0) + 1;
    if (rec.count >= 5) {
      const wait = Math.min(300000, 5000 * Math.pow(2, rec.count - 5));
      rec.lockUntil = Date.now() + wait;
    }
    a[username] = rec;
    setAttempts(a);
  }
  function clearAttempts(username) {
    const a = getAttempts();
    delete a[username];
    setAttempts(a);
  }

  function login(username, password) {
    username = (username || '').trim().toLowerCase();
    const lock = checkLock(username);
    if (lock.locked) return { ok: false, msg: lock.msg };
    const users = loadUsers();
    const user = users.find(u => u.username === username);
    if (!user) { recordFailure(username); return { ok: false, msg: 'Utente non trovato.' }; }
    const b = bcrypt();
    if (!b) return { ok: false, msg: 'Libreria bcrypt non caricata.' };
    let ok = false;
    try { ok = b.compareSync(password, user.hash); } catch (e) { ok = false; }
    if (!ok) { recordFailure(username); return { ok: false, msg: 'Password errata.' }; }
    clearAttempts(username);
    setSession(username);
    return { ok: true, msg: 'Login ok.', user: { username, favorites: user.favorites || [] } };
  }

  function logout() { localStorage.removeItem(SESSION); }
  function setSession(u) { localStorage.setItem(SESSION, u); }
  function current() {
    const u = localStorage.getItem(SESSION);
    if (!u) return null;
    const user = loadUsers().find(x => x.username === u);
    if (!user) { localStorage.removeItem(SESSION); return null; }
    return { username: user.username, favorites: user.favorites || [] };
  }

  function addFavorite(item) {
    const u = localStorage.getItem(SESSION);
    if (!u) return { ok: false, msg: 'Login richiesto.' };
    const users = loadUsers();
    const user = users.find(x => x.username === u);
    if (!user) return { ok: false, msg: 'Utente non trovato.' };
    user.favorites = user.favorites || [];
    if (!user.favorites.some(f => f.id === item.id)) user.favorites.push(item);
    saveUsers(users);
    return { ok: true };
  }
  function removeFavorite(id) {
    const u = localStorage.getItem(SESSION);
    if (!u) return { ok: false };
    const users = loadUsers();
    const user = users.find(x => x.username === u);
    if (!user) return { ok: false };
    user.favorites = (user.favorites || []).filter(f => f.id !== id);
    saveUsers(users);
    return { ok: true };
  }

  function deleteAccount(username, password) {
    username = (username || '').trim().toLowerCase();
    const users = loadUsers();
    const idx = users.findIndex(u => u.username === username);
    if (idx === -1) return { ok: false, msg: 'Utente non trovato.' };
    const b = bcrypt();
    if (!b) return { ok: false, msg: 'Libreria bcrypt non caricata.' };
    let ok = false;
    try { ok = b.compareSync(password, users[idx].hash); } catch (e) { ok = false; }
    if (!ok) return { ok: false, msg: 'Password errata.' };
    users.splice(idx, 1);
    saveUsers(users);
    localStorage.removeItem(SESSION);
    return { ok: true, msg: 'Account eliminato.' };
  }
  function exportData(username) {
    username = (username || '').trim().toLowerCase();
    const users = loadUsers();
    const user = users.find(u => u.username === username);
    if (!user) return null;
    return { username: user.username, favorites: user.favorites || [], created: user.created };
  }
  return { register, login, logout, current, addFavorite, removeFavorite, deleteAccount, exportData, checkLock };
})();
