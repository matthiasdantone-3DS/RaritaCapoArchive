// rarity.js - Calcolo rarità e prezzo stimato.

window.RC_RARITY = (function () {
  'use strict';
  const D = window.RC_DATA;

  function findBrand(slug) { return D.BRANDS.find(b => b.slug === slug) || D.BRANDS.find(b => b.slug === 'other'); }
  function findCat(slug) { return D.CATEGORIES.find(c => c.slug === slug) || D.CATEGORIES[0]; }
  function findEra(slug) { return D.ERAS.find(e => e.slug === slug) || D.ERAS.find(e => e.slug === 'unknown'); }
  function findCond(slug) { return D.CONDITIONS.find(c => c.slug === slug) || D.CONDITIONS.find(c => c.slug === 'good'); }

  function levelFromScore(score) {
    score = Math.max(0, Math.min(100, Math.round(score)));
    return D.RARITY_LEVELS.find(l => score >= l.min && score <= l.max) || D.RARITY_LEVELS[0];
  }

  // compute(input) -> result
  function compute(input) {
    input = input || {};
    const brand = findBrand(input.brand);
    const cat = findCat(input.category);
    const era = findEra(input.era);
    const cond = findCond(input.condition);
    const specials = (input.specials || []).map(s => D.SPECIALS.find(x => x.slug === s)).filter(Boolean);

    // Base score from brand tier (1..5 -> 0..40)
    let score = (brand.tier - 1) * 10;
    // Ultra archive brands get a small extra push
    if (brand.tier >= 5) score += 6;
    else if (brand.tier >= 4) score += 3;
    // Era rarity
    score += era.rarity * 6;
    // Condition rarity
    score += cond.rarity * 4;
    // Specials
    specials.forEach(s => { score += s.rarity * 4; });
    // Category slight (shoes/bags higher demand)
    if (['shoes','boots','sneakers','bag'].indexOf(cat.slug) !== -1) score += 4;
    // Keyword boost
    const kw = (input.keywords || '').toLowerCase();
    const hot = ['box logo','tabi','artisanal','shadow project','goggle','murakami','big e','pleats'];
    hot.forEach(h => { if (kw.indexOf(h) !== -1) score += 6; });

    score = Math.max(0, Math.min(100, Math.round(score)));

    // Price estimate
    let base = cat.base;
    // brand tier multiplier
    const brandMult = 0.6 + brand.tier * 0.45; // tier1=1.05.. tier5=2.85
    let priceMid = base * brandMult * era.mult * cond.mult;
    specials.forEach(s => { priceMid *= s.price; });
    if (kw) priceMid *= 1.05;

    // Range +/- 35%
    let min = Math.round(priceMid * 0.65);
    let max = Math.round(priceMid * 1.35);
    if (min < 20) min = 20;
    // deadstock / mint floor
    if (cond.slug === 'mint' && min < 40) min = 40;

    const level = levelFromScore(score);

    // Catalog matches
    const matches = D.CATALOG.filter(c => {
      if (input.brand && c.brand !== input.brand) return false;
      if (input.category && c.cat !== input.category) return false;
      return true;
    }).slice(0, 6);

    // Advice
    const advice = buildAdvice(level.name, brand, cond, specials, matches);

    return {
      score, level, priceMin: min, priceMax: max, priceMid: Math.round(priceMid),
      brand, category: cat, era, condition: cond, specials, matches, advice
    };
  }

  function buildAdvice(levelName, brand, cond, specials, matches) {
    const out = [];
    // Where to search
    if (levelName === 'Comune') {
      out.push('Cerca su Vinted/Depop per prezzi bassi; eBay per scelta ampia.');
    } else if (levelName === 'Non comune') {
      out.push('Controlla Grailed, eBay e Vinted. Confronta più annunci.');
    } else if (levelName === 'Raro') {
      out.push('Grailed ed eBay sono i canali migliori. Verifica autenticità con foto dettagliate.');
    } else if (levelName === 'Molto raro') {
      out.push('Grailed, Vestiaire Collective e aste online. Considera un autenticatore.');
    } else {
      out.push('Pezzo ultra-raro: aste specializzate, dealer archive, contatto diretto con collezionisti.');
    }
    // Condition
    if (cond.slug === 'poor' || cond.slug === 'fair') {
      out.push('Condizione bassa: valuta restauro prima della vendita per aumentare il prezzo.');
    }
    if (cond.slug === 'mint' || specials.some(s => s.slug === 'deadstock')) {
      out.push('Condizione eccellente/deadstock: mantieni confezione e cartellini, conserva in busta antipolvere.');
    }
    // Sell advice
    if (brand.tier >= 4) {
      out.push('Per vendere: Grailed o consignment store specializzato in archive; foto professionali e misure precise.');
    } else {
      out.push('Per vendere: Depop/eBay con buone foto; prezzo leggermente sotto la media per vendita rapida.');
    }
    if (specials.some(s => s.slug === 'sample' || s.slug === 'signed')) {
      out.push('Pezzo speciale (sample/firmato): documenta provenienza con certificato o foto storiche.');
    }
    return out;
  }

  function searchCatalog(q) {
    q = (q || '').toLowerCase().trim();
    if (!q) return D.CATALOG.slice();
    return D.CATALOG.filter(c => {
      const b = findBrand(c.brand);
      return (b.name.toLowerCase().indexOf(q) !== -1) ||
             (c.name.toLowerCase().indexOf(q) !== -1) ||
             (c.cat.toLowerCase().indexOf(q) !== -1);
    });
  }

  return { compute, levelFromScore, searchCatalog, findBrand, findCat, findEra, findCond };
})();
