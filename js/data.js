// data.js - Catalogo brand, categorie, era e capi archive noti.
// Tutti i valori sono stime di mercato in EUR, indicativi (aggiornati dic 2026).

window.RC_DATA = (function () {
  'use strict';

  // Tier di rarità del brand (1 = comune, 5 = ultra archive)
  const BRANDS = [
    { slug: 'raf-simons', name: 'Raf Simons', tier: 5, note: 'Archive belga, pezzi 90s/00s molto ricercati' },
    { slug: 'helmut-lang', name: 'Helmut Lang', tier: 5, note: 'Minimalismo 90s, pezzi iconici' },
    { slug: 'margiela', name: 'Maison Margiela', tier: 5, note: 'Tabi, Replica, Artisanal' },
    { slug: 'comme', name: 'Comme des Garcons', tier: 5, note: 'CDG, Homme Plus, SHIRT' },
    { slug: 'yohji', name: 'Yohji Yamamoto', tier: 5, note: 'Y-3, Pour Homme' },
    { slug: 'issey', name: 'Issey Miyake', tier: 4, note: 'Pleats Please, Homme Plisse' },
    { slug: 'undercover', name: 'Undercover', tier: 5, note: 'Jun Takahashi, grunge 00s' },
    { slug: 'number-nine', name: 'Number (N)ine', tier: 5, note: 'Takahiro Miyashita' },
    { slug: 'ccp', name: 'Carol Christian Poell', tier: 5, note: 'Avant-garde estremo' },
    { slug: 'guidi', name: 'Guidi', tier: 4, note: 'Calzature artigianali' },
    { slug: 'supreme', name: 'Supreme', tier: 3, note: 'Box logo, collab, era 90s/00s' },
    { slug: 'bape', name: 'BAPE', tier: 3, note: 'Shark hoodie, camo' },
    { slug: 'stone-island', name: 'Stone Island', tier: 3, note: 'Shadow Project, badge rimovibili' },
    { slug: 'cp-company', name: 'C.P. Company', tier: 3, note: 'Goggle jacket, Mille Miglia' },
    { slug: 'stussy', name: 'Stussy', tier: 2, note: 'Vintage 90s/00s' },
    { slug: 'burberry', name: 'Burberry', tier: 3, note: 'Nova check vintage' },
    { slug: 'gucci', name: 'Gucci', tier: 3, note: 'Tom Ford era, vintage' },
    { slug: 'prada', name: 'Prada', tier: 3, note: 'Linea Rossa, 90s nylon' },
    { slug: 'dior', name: 'Dior', tier: 3, note: 'Galliano era' },
    { slug: 'versace', name: 'Versace', tier: 3, note: '90s silk shirts' },
    { slug: 'moschino', name: 'Moschino', tier: 2, note: 'Cheap & Chic vintage' },
    { slug: 'fendi', name: 'Fendi', tier: 3, note: 'Zucca vintage' },
    { slug: 'lv', name: 'Louis Vuitton', tier: 3, note: 'Murakami, Monogram' },
    { slug: 'chanel', name: 'Chanel', tier: 4, note: 'Vintage, tweed, quilted' },
    { slug: 'nike', name: 'Nike', tier: 2, note: 'Vintage, Jordan, ACG' },
    { slug: 'adidas', name: 'Adidas', tier: 2, note: 'Vintage, trefoil' },
    { slug: 'levis', name: "Levi's", tier: 2, note: '501 vintage, big E' },
    { slug: 'ralph', name: 'Ralph Lauren', tier: 2, note: 'Polo vintage, bear' },
    { slug: 'tommy', name: 'Tommy Hilfiger', tier: 2, note: '90s flag' },
    { slug: 'ck', name: 'Calvin Klein', tier: 2, note: '90s minimal' },
    { slug: 'other', name: 'Altro / generico', tier: 1, note: 'Brand non in lista' }
  ];

  const CATEGORIES = [
    { slug: 'jacket', name: 'Giacca / Jacket', base: 180 },
    { slug: 'coat', name: 'Cappotto / Coat', base: 220 },
    { slug: 'hoodie', name: 'Felpa con cappuccio / Hoodie', base: 140 },
    { slug: 'sweater', name: 'Maglione / Sweater', base: 120 },
    { slug: 'tee', name: 'T-shirt', base: 70 },
    { slug: 'shirt', name: 'Camicia / Shirt', base: 90 },
    { slug: 'pants', name: 'Pantaloni / Pants', base: 110 },
    { slug: 'jeans', name: 'Jeans', base: 100 },
    { slug: 'shorts', name: 'Shorts', base: 60 },
    { slug: 'skirt', name: 'Gonna / Skirt', base: 80 },
    { slug: 'dress', name: 'Vestito / Dress', base: 160 },
    { slug: 'shoes', name: 'Scarpe / Shoes', base: 150 },
    { slug: 'boots', name: 'Stivali / Boots', base: 200 },
    { slug: 'sneakers', name: 'Sneakers', base: 130 },
    { slug: 'bag', name: 'Borsa / Bag', base: 170 },
    { slug: 'belt', name: 'Cintura / Belt', base: 60 },
    { slug: 'hat', name: 'Cappello / Hat', base: 50 },
    { slug: 'accessory', name: 'Accessorio / Accessory', base: 50 }
  ];

  const ERAS = [
    { slug: '70s', name: 'Anni 70', mult: 1.15, rarity: 2 },
    { slug: '80s', name: 'Anni 80', mult: 1.25, rarity: 3 },
    { slug: '90s', name: 'Anni 90', mult: 1.45, rarity: 4 },
    { slug: '00s', name: 'Anni 2000', mult: 1.35, rarity: 3 },
    { slug: '10s', name: 'Anni 2010', mult: 1.10, rarity: 2 },
    { slug: '20s', name: 'Anni 2020', mult: 0.95, rarity: 1 },
    { slug: 'unknown', name: 'Non so / Sconosciuto', mult: 1.0, rarity: 1 }
  ];

  const CONDITIONS = [
    { slug: 'mint', name: 'Come nuovo / Mint', mult: 1.35, rarity: 2 },
    { slug: 'excellent', name: 'Eccellente', mult: 1.15, rarity: 1 },
    { slug: 'good', name: 'Buono', mult: 1.00, rarity: 0 },
    { slug: 'fair', name: 'Discreto', mult: 0.70, rarity: -1 },
    { slug: 'poor', name: 'Da restaurare', mult: 0.40, rarity: -2 }
  ];

  // Fattori speciali che aumentano rarità e prezzo
  const SPECIALS = [
    { slug: 'limited', name: 'Edizione limitata', rarity: 3, price: 1.35 },
    { slug: 'collab', name: 'Collaborazione (collab)', rarity: 3, price: 1.40 },
    { slug: 'runway', name: 'Pezzo runway / sfilata', rarity: 4, price: 1.60 },
    { slug: 'numbered', name: 'Numerato / serializzato', rarity: 2, price: 1.25 },
    { slug: 'deadstock', name: 'Deadstock (mai indossato)', rarity: 2, price: 1.30 },
    { slug: 'tags', name: 'Con cartellini originali', rarity: 1, price: 1.15 },
    { slug: 'signed', name: 'Firmato / autografato', rarity: 4, price: 2.00 },
    { slug: 'sample', name: 'Sample / prototipo', rarity: 5, price: 2.50 }
  ];

  // Catalogo di capi archive noti (esempi reali, prezzi indicativi EUR)
  const CATALOG = [
    { id: 1, brand: 'raf-simons', cat: 'jacket', era: '00s', name: 'Riot Riot Riot bomber', price: [1800, 3200], rarity: 'Estremamente raro' },
    { id: 2, brand: 'raf-simons', cat: 'jacket', era: '90s', name: 'Virginia Creeper parka', price: [2500, 4500], rarity: 'Estremamente raro' },
    { id: 3, brand: 'helmut-lang', cat: 'jacket', era: '90s', name: 'Painted denim jacket', price: [900, 1800], rarity: 'Molto raro' },
    { id: 4, brand: 'margiela', cat: 'shoes', era: '00s', name: 'Tabi boots', price: [400, 900], rarity: 'Raro' },
    { id: 5, brand: 'margiela', cat: 'jacket', era: '90s', name: 'Artisanal deconstructed blazer', price: [1200, 2600], rarity: 'Molto raro' },
    { id: 6, brand: 'comme', cat: 'jacket', era: '90s', name: 'CDG Homme Plus jacket', price: [600, 1400], rarity: 'Raro' },
    { id: 7, brand: 'undercover', cat: 'jacket', era: '00s', name: 'Scab (scab) jacket', price: [1500, 3000], rarity: 'Estremamente raro' },
    { id: 8, brand: 'number-nine', cat: 'jacket', era: '00s', name: 'Skull & bones jacket', price: [1200, 2500], rarity: 'Molto raro' },
    { id: 9, brand: 'supreme', cat: 'hoodie', era: '00s', name: 'Box Logo hoodie', price: [350, 900], rarity: 'Raro' },
    { id: 10, brand: 'supreme', cat: 'tee', era: '90s', name: 'Box Logo tee', price: [200, 600], rarity: 'Raro' },
    { id: 11, brand: 'bape', cat: 'hoodie', era: '00s', name: 'Shark hoodie', price: [250, 700], rarity: 'Non comune' },
    { id: 12, brand: 'stone-island', cat: 'jacket', era: '00s', name: 'Shadow Project jacket', price: [300, 800], rarity: 'Non comune' },
    { id: 13, brand: 'cp-company', cat: 'jacket', era: '90s', name: 'Goggle jacket', price: [400, 900], rarity: 'Raro' },
    { id: 14, brand: 'burberry', cat: 'jacket', era: '90s', name: 'Nova check jacket', price: [200, 500], rarity: 'Non comune' },
    { id: 15, brand: 'gucci', cat: 'jacket', era: '90s', name: 'Tom Ford era jacket', price: [300, 900], rarity: 'Raro' },
    { id: 16, brand: 'prada', cat: 'jacket', era: '90s', name: 'Linea Rossa jacket', price: [250, 700], rarity: 'Non comune' },
    { id: 17, brand: 'prada', cat: 'bag', era: '90s', name: 'Nylon backpack', price: [150, 400], rarity: 'Non comune' },
    { id: 18, brand: 'dior', cat: 'jacket', era: '00s', name: 'Galliano era jacket', price: [400, 1200], rarity: 'Raro' },
    { id: 19, brand: 'versace', cat: 'shirt', era: '90s', name: 'Silk shirt', price: [200, 600], rarity: 'Non comune' },
    { id: 20, brand: 'fendi', cat: 'bag', era: '00s', name: 'Zucca baguette', price: [300, 900], rarity: 'Non comune' },
    { id: 21, brand: 'lv', cat: 'bag', era: '00s', name: 'Murakami Multicolore', price: [800, 2000], rarity: 'Raro' },
    { id: 22, brand: 'chanel', cat: 'bag', era: '90s', name: 'Classic Flap vintage', price: [2500, 5000], rarity: 'Molto raro' },
    { id: 23, brand: 'nike', cat: 'sneakers', era: '90s', name: 'Air Jordan 1 OG', price: [500, 3000], rarity: 'Raro' },
    { id: 24, brand: 'nike', cat: 'jacket', era: '90s', name: 'ACG jacket', price: [120, 350], rarity: 'Non comune' },
    { id: 25, brand: 'adidas', cat: 'sneakers', era: '80s', name: 'Samba OG', price: [80, 250], rarity: 'Comune' },
    { id: 26, brand: 'levis', cat: 'jeans', era: '80s', name: "501 Big E", price: [150, 400], rarity: 'Non comune' },
    { id: 27, brand: 'ralph', cat: 'sweater', era: '90s', name: 'Polo Bear sweater', price: [120, 400], rarity: 'Non comune' },
    { id: 28, brand: 'issey', cat: 'shirt', era: '00s', name: 'Pleats Please top', price: [80, 250], rarity: 'Comune' },
    { id: 29, brand: 'yohji', cat: 'jacket', era: '90s', name: 'Pour Homme jacket', price: [600, 1500], rarity: 'Molto raro' },
    { id: 30, brand: 'ccp', cat: 'boots', era: '00s', name: 'Guidi CCP boots', price: [800, 2000], rarity: 'Estremamente raro' }
  ];

  const RARITY_LEVELS = [
    { name: 'Comune', min: 0, max: 24, color: '#9ca3af' },
    { name: 'Non comune', min: 25, max: 44, color: '#60a5fa' },
    { name: 'Raro', min: 45, max: 64, color: '#a78bfa' },
    { name: 'Molto raro', min: 65, max: 84, color: '#f472b6' },
    { name: 'Estremamente raro', min: 85, max: 100, color: '#f59e0b' }
  ];

  const MARKETS = {
    search: [
      { name: 'Grailed', url: 'https://www.grailed.com', note: 'Il migliore per archive e designer' },
      { name: 'eBay', url: 'https://www.ebay.it', note: 'Ampia scelta, controlla autenticità' },
      { name: 'Vestiaire Collective', url: 'https://www.vestiairecollective.com', note: 'Luxury verificato' },
      { name: 'Depop', url: 'https://www.depop.com', note: 'Streetwear e vintage' },
      { name: 'Vinted', url: 'https://www.vinted.it', note: 'Economico, attento alle contraffazioni' },
      { name: 'Yahoo! Auctions Japan', url: 'https://auctions.yahoo.co.jp', note: 'Per pezzi giapponesi (proxy needed)' }
    ],
    sell: [
      { name: 'Grailed', note: 'Commissione ~9%, ottimo per archive' },
      { name: 'Vestiaire Collective', note: 'Commissione variabile, buyer verification' },
      { name: 'eBay', note: 'Asta o buy-it-now, ampia audience' },
      { name: 'Depop', note: 'Facile, giovane, commissioni ~10%' },
      { name: 'Consignment store locale', note: 'Meno margine ma zero rischi spedizione' }
    ]
  };

  return { BRANDS, CATEGORIES, ERAS, CONDITIONS, SPECIALS, CATALOG, RARITY_LEVELS, MARKETS };
})();
