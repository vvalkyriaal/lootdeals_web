// Endpoint público de CheapShark API (sin API Key)
const API_URL = 'https://www.cheapshark.com/api/1.0/deals?pageSize=18&sortBy=Deal%20Rating';
const USD_TO_EUR = 0.92; // Factor aproximado de conversión a Euros

// Función auxiliar para convertir dólares a euros
function toEur(usdPrice) {
  return (Number(usdPrice) * USD_TO_EUR).toFixed(2);
}

// Referencias al DOM
const gamesGrid = document.getElementById('games-grid');
const favoritesGrid = document.getElementById('favorites-grid');
const favCount = document.getElementById('fav-count');
const wishlistSummary = document.getElementById('wishlist-summary');
const statusMessage = document.getElementById('status-message');

const searchInput = document.getElementById('search-input');
const filterPrice = document.getElementById('filter-price');
const sortDeals = document.getElementById('sort-deals');
const btnToggleFilters = document.getElementById('btn-toggle-filters');
const panelFilters = document.getElementById('panel-filtros');

const btnTheme = document.getElementById('btn-theme');
const btnFont = document.getElementById('btn-font');
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

const dealForm = document.getElementById('deal-form');
const formFeedback = document.getElementById('form-feedback');

// Chatbot DOM
const chatbotToggle = document.getElementById('chatbot-toggle');
const chatbotWindow = document.getElementById('chatbot-window');
const chatbotClose = document.getElementById('chatbot-close');
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chipButtons = document.querySelectorAll('.chip-btn');

let allDeals = [];
let favorites = JSON.parse(localStorage.getItem('lootdeals_favs')) || [];

// =========================================
// 1. NAVEGACIÓN POR PESTAÑAS (SPA VANILLA)
// =========================================
tabButtons.forEach(button => {
  button.addEventListener('click', () => {
    const targetId = button.dataset.tab;

    tabButtons.forEach(btn => {
      btn.classList.remove('active');
      btn.setAttribute('aria-selected', 'false');
    });
    button.classList.add('active');
    button.setAttribute('aria-selected', 'true');

    tabPanels.forEach(panel => {
      panel.hidden = panel.id !== targetId;
    });

    if (targetId === 'tab-favoritos') {
      renderFavorites();
    }
  });
});

// =========================================
// 2. CONSUMO DE API EXTERNA (ASYNC / AWAIT + TRY / CATCH)
// =========================================
async function fetchGameDeals() {
  statusMessage.textContent = 'Cargando ofertas de videojuegos en tiempo real...';
  statusMessage.classList.remove('hidden', 'error');

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Error del servidor: ${response.status}`);
    }

    allDeals = await response.json();
    applyFiltersAndSort();
    updateFavUI();
    statusMessage.classList.add('hidden');
  } catch (error) {
    console.error('Error al conectar con CheapShark API:', error);
    statusMessage.textContent = 'No se pudieron cargar las ofertas. Comprueba tu conexión e inténtalo de nuevo.';
    statusMessage.classList.add('error');
  }
}

// =========================================
// 3. RENDERIZADO DE TARJETAS Y FAVORITOS
// =========================================
function createGameCard(deal) {
  const savings = Math.round(Number(deal.savings));
  const isSaved = favorites.some(fav => fav.dealID === deal.dealID);
  const normalEur = toEur(deal.normalPrice);
  const saleEur = toEur(deal.salePrice);

  const card = document.createElement('article');
  card.className = 'game-card';

  card.innerHTML = `
    <img src="${deal.thumb}" alt="Portada de ${deal.title}" loading="lazy">
    <div class="game-card-body">
      <h3>${deal.title}</h3>
      <p>Valoración Steam: ${deal.steamRatingPercent > 0 ? deal.steamRatingPercent + '% positiva' : 'Sin valorar'}</p>
      <div class="price-row">
        <span class="badge-discount">-${savings}%</span>
        <div>
          <span class="price-old">${normalEur} €</span>
          <span class="price-new">${saleEur} €</span>
        </div>
      </div>
      <div class="card-actions">
        <a href="https://www.cheapshark.com/redirect?dealID=${deal.dealID}" target="_blank" rel="noopener noreferrer" class="deal-link">
          Ver Oferta
        </a>
        <button type="button" class="btn-fav ${isSaved ? 'saved' : ''}" aria-label="${isSaved ? 'Quitar de favoritos' : 'Guardar en favoritos'}">
          ${isSaved ? '❤️' : '🤍'}
        </button>
      </div>
    </div>
  `;

  const favBtn = card.querySelector('.btn-fav');
  favBtn.addEventListener('click', () => toggleFavorite(deal));

  return card;
}

function renderDeals(dealsList) {
  gamesGrid.innerHTML = '';

  if (dealsList.length === 0) {
    gamesGrid.innerHTML = '<p>No hay ofertas que coincidan con tu búsqueda o filtro.</p>';
    return;
  }

  dealsList.forEach(deal => {
    gamesGrid.appendChild(createGameCard(deal));
  });
}

function toggleFavorite(deal) {
  const existsIndex = favorites.findIndex(fav => fav.dealID === deal.dealID);

  if (existsIndex >= 0) {
    favorites.splice(existsIndex, 1);
  } else {
    favorites.push(deal);
  }

  localStorage.setItem('lootdeals_favs', JSON.stringify(favorites));
  updateFavUI();
  applyFiltersAndSort();
  renderFavorites();
}

function updateFavUI() {
  favCount.textContent = favorites.length;
  const totalSavedEur = favorites.reduce((acc, item) => {
    return acc + (Number(toEur(item.normalPrice)) - Number(toEur(item.salePrice)));
  }, 0);
  wishlistSummary.textContent = `Ahorro potencial: ${totalSavedEur.toFixed(2)} €`;
}

function renderFavorites() {
  favoritesGrid.innerHTML = '';

  if (favorites.length === 0) {
    favoritesGrid.innerHTML = '<p>Todavía no has guardado ningún juego. Pulsa el corazón 🤍 en cualquier oferta para añadirlo aquí.</p>';
    return;
  }

  favorites.forEach(deal => {
    favoritesGrid.appendChild(createGameCard(deal));
  });
}

// =========================================
// 4. BUSCADOR, FILTROS Y ORDENACIÓN
// =========================================
function applyFiltersAndSort() {
  const searchTerm = searchInput.value.toLowerCase().trim();
  const maxPrice = filterPrice.value;
  const sortType = sortDeals.value;

  let result = allDeals.filter(deal => {
    const saleEur = Number(toEur(deal.salePrice));
    const matchesTitle = deal.title.toLowerCase().includes(searchTerm);
    const matchesPrice = maxPrice === 'all' || saleEur <= Number(maxPrice);
    return matchesTitle && matchesPrice;
  });

  if (sortType === 'price-asc') {
    result.sort((a, b) => Number(a.salePrice) - Number(b.salePrice));
  } else if (sortType === 'savings-desc') {
    result.sort((a, b) => Number(b.savings) - Number(a.savings));
  } else if (sortType === 'rating-desc') {
    result.sort((a, b) => Number(b.steamRatingPercent) - Number(a.steamRatingPercent));
  }

  renderDeals(result);
}

searchInput.addEventListener('input', applyFiltersAndSort);
filterPrice.addEventListener('change', applyFiltersAndSort);
sortDeals.addEventListener('change', applyFiltersAndSort);

// =========================================
// 5. CONTROLES DE COLAPSO Y ACCESIBILIDAD
// =========================================
btnToggleFilters.addEventListener('click', () => {
  const isHidden = panelFilters.classList.toggle('hidden');
  btnToggleFilters.textContent = isHidden ? 'Mostrar Filtros' : 'Ocultar Filtros';
  btnToggleFilters.setAttribute('aria-expanded', !isHidden);
});

btnTheme.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark-mode');
  btnTheme.textContent = isDark ? '☀️ Claro' : '🌙 Oscuro';
});

btnFont.addEventListener('click', () => {
  const isLarge = document.documentElement.classList.toggle('large-text');
  btnFont.textContent = isLarge ? 'A-' : 'A+';
});

// =========================================
// 6. CHATBOT DE PREGUNTAS FÁCILES (LOOTBOT)
// =========================================
function toggleChat(forceOpen = null) {
  const shouldOpen = forceOpen !== null ? forceOpen : chatbotWindow.classList.contains('hidden');
  chatbotWindow.classList.toggle('hidden', !shouldOpen);
  chatbotToggle.setAttribute('aria-expanded', shouldOpen);
}

chatbotToggle.addEventListener('click', () => toggleChat());
chatbotClose.addEventListener('click', () => toggleChat(false));

function appendChatMessage(text, sender = 'bot') {
  const div = document.createElement('div');
  div.className = `msg ${sender}`;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getBotReply(query) {
  const text = query.toLowerCase();

  if (text.includes('barato') || text.includes('recomienda') || text.includes('chollo')) {
    if (allDeals.length > 0) {
      const cheapest = [...allDeals].sort((a, b) => Number(a.salePrice) - Number(b.salePrice))[0];
      return `Ahora mismo el chollo más barato es "${cheapest.title}" por solo ${toEur(cheapest.salePrice)} € (antes ${toEur(cheapest.normalPrice)} €). ¡Corre antes de que suba!`;
    }
    return 'Usa el filtro "Menos de 5 €" en la pestaña Ofertas para ver los juegos más baratos.';
  }

  if (text.includes('tienda') || text.includes('oficial') || text.includes('fiable') || text.includes('seguro')) {
    return 'Sí, todas las ofertas enlazadas provienen de tiendas digitales oficiales como Steam, GOG, Epic Games y Humble Store.';
  }

  if (text.includes('reembolso') || text.includes('devol') || text.includes('dinero')) {
    return 'En Steam y Epic tienes 14 días para pedir reembolso si has jugado menos de 2 horas. En GOG tienes hasta 30 días. Consulta la tabla en la pestaña Favoritos.';
  }

  if (text.includes('gratis') || text.includes('free')) {
    return 'Epic Games Store regala juegos todos los jueves. También puedes usar el filtro de precio en Ofertas para encontrar descuentos de hasta el 90%.';
  }

  if (text.includes('hola') || text.includes('buenas')) {
    return '¡Hola! ¿Buscas alguna oferta en concreto o tienes dudas sobre cómo guardar tus juegos favoritos?';
  }

  return 'Puedo ayudarte con: recomendaciones de juegos baratos, fiabilidad de las tiendas, juegos gratis o políticas de reembolso. ¡Pregúntame!';
}

chipButtons.forEach(chip => {
  chip.addEventListener('click', () => {
    const label = chip.textContent;
    const topic = chip.dataset.q;
    appendChatMessage(label, 'user');
    setTimeout(() => appendChatMessage(getBotReply(topic), 'bot'), 250);
  });
});

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const userText = chatInput.value.trim();
  if (!userText) return;

  appendChatMessage(userText, 'user');
  chatInput.value = '';
  setTimeout(() => appendChatMessage(getBotReply(userText), 'bot'), 250);
});

// =========================================
// 7. VALIDACIÓN DEL FORMULARIO DE COMUNIDAD
// =========================================
dealForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const nick = document.getElementById('user-nick').value.trim();
  const title = document.getElementById('game-title').value.trim();
  const store = document.getElementById('game-store').value;

  formFeedback.textContent = `¡Gracias, ${nick}! Tu chollo "${title}" en ${store} ha sido enviado a revisión.`;
  dealForm.reset();
});

/* === #5.2 Multi-idioma (ES / EN) === */
const translations = {
  es: {
    subtitle_badge: "Rastreador de ofertas",
    tab_deals: "Ofertas",
    tab_wishlist: "Favoritos",
    tab_community: "Comunidad",
    deals_heading: "Ofertas Destacadas en PC",
    deals_desc: "Precios reales conectados a CheapShark API. Guarda tus favoritos o filtra por presupuesto.",
    btn_hide_filters: "Ocultar Filtros",
    btn_show_filters: "Mostrar Filtros",
    label_search: "Buscar juego:",
    search_placeholder: "Ej. Batman, Witcher, Lego...",
    label_max_price: "Precio máximo:",
    price_all: "Todos los precios",
    price_5: "Menos de 5 €",
    price_10: "Menos de 10 €",
    price_20: "Menos de 20 €",
    label_sort: "Ordenar por:",
    sort_default: "Relevancia",
    sort_price_asc: "Precio: más barato primero",
    sort_savings_desc: "Mayor % de descuento",
    sort_rating_desc: "Mejor nota en Steam",
    loading_deals: "Cargando ofertas de juegos...",
    wishlist_heading: "Mi Lista de Deseos (Wishlist)",
    wishlist_desc: "Aquí se guardan los juegos que marques con 💗 para vigilar su precio.",
    potential_savings: "Ahorro potencial",
    stores_heading: "Comparativa de Tiendas Digitales PC",
    stores_desc: "Guía rápida sobre formatos y políticas de devolución antes de comprar tu clave.",
    th_platform: "Plataforma",
    th_format: "Formato de Entrega",
    th_refund: "Política de Reembolso",
    th_advantage: "Ventaja Principal",
    fmt_direct: "Activación directa en cuenta",
    fmt_drm_free: "Instalador libre de DRM",
    fmt_key: "Clave oficial (Steam / GOG)",
    ref_14_2h: "14 días / menos de 2h jugadas",
    ref_30_days: "30 días sin límite de horas",
    ref_60_days: "Hasta 60 días (sin revelar clave)",
    adv_steam: "Mayor catálogo y soporte Workshop",
    adv_gog: "Juegos clásicos 100% tuyos sin conexión",
    adv_epic: "Regala juegos gratis todas las semanas",
    adv_humble: "Packs benéficos a precios muy bajos",
    community_heading: "Publicar una Oferta de la Comunidad",
    community_desc: "¿Has encontrado un chollo o un juego gratis temporalmente? Compártelo con otros jugadores.",
    label_nick: "Tu Nickname *",
    ph_nick: "Ej. PlayerOne99",
    label_game_title: "Título del videojuego *",
    ph_game_title: "Ej. Hollow Knight",
    label_game_store: "Tienda de la oferta *",
    opt_select_store: "-- Selecciona una tienda --",
    btn_lang: "EN",
    no_results: "No se encontraron ofertas con esos filtros."
  },
  en: {
    subtitle_badge: "Deal tracker",
    tab_deals: "Deals",
    tab_wishlist: "Wishlist",
    tab_community: "Community",
    deals_heading: "Featured PC Deals",
    deals_desc: "Live prices powered by CheapShark API. Save favorites or filter by budget.",
    btn_hide_filters: "Hide Filters",
    btn_show_filters: "Show Filters",
    label_search: "Search game:",
    search_placeholder: "E.g. Batman, Witcher, Lego...",
    label_max_price: "Max price:",
    price_all: "All prices",
    price_5: "Under €5",
    price_10: "Under €10",
    price_20: "Under €20",
    label_sort: "Sort by:",
    sort_default: "Relevance",
    sort_price_asc: "Price: lowest first",
    sort_savings_desc: "Highest % discount",
    sort_rating_desc: "Best Steam rating",
    loading_deals: "Loading game deals...",
    wishlist_heading: "My Wishlist",
    wishlist_desc: "Games you mark with 💗 are saved here to track their price.",
    potential_savings: "Potential savings",
    stores_heading: "PC Digital Stores Comparison",
    stores_desc: "Quick guide on key formats and refund policies before buying.",
    th_platform: "Platform",
    th_format: "Delivery Format",
    th_refund: "Refund Policy",
    th_advantage: "Main Advantage",
    fmt_direct: "Direct account activation",
    fmt_drm_free: "DRM-free installer",
    fmt_key: "Official key (Steam / GOG)",
    ref_14_2h: "14 days / under 2h played",
    ref_30_days: "30 days with no playtime limit",
    ref_60_days: "Up to 60 days (unrevealed key)",
    adv_steam: "Largest catalog and Workshop support",
    adv_gog: "Classic games 100% yours offline",
    adv_epic: "Free games every week",
    adv_humble: "Charity bundles at very low prices",
    community_heading: "Post a Community Deal",
    community_desc: "Found a bargain or a temporary free game? Share it with other players.",
    label_nick: "Your Nickname *",
    ph_nick: "E.g. PlayerOne99",
    label_game_title: "Game title *",
    ph_game_title: "E.g. Hollow Knight",
    label_game_store: "Deal store *",
    opt_select_store: "-- Select a store --",
    btn_lang: "ES",
    no_results: "No deals found matching those filters."
  }
};

let currentLang = localStorage.getItem("lootdeals_lang") || "es";

function applyLanguage(lang) {
  currentLang = lang === "en" ? "en" : "es";
  localStorage.setItem("lootdeals_lang", currentLang);
  document.documentElement.lang = currentLang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (translations[currentLang] && translations[currentLang][key] !== undefined) {
      el.textContent = translations[currentLang][key];
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (translations[currentLang] && translations[currentLang][key] !== undefined) {
      el.setAttribute("placeholder", translations[currentLang][key]);
    }
  });

  const btnLang = document.getElementById("btn-lang");
  if (btnLang && translations[currentLang]) {
    btnLang.textContent = translations[currentLang].btn_lang;
  }
}

function initLanguageToggle() {
  applyLanguage(currentLang);

  const btnLang = document.getElementById("btn-lang");
  if (btnLang && !btnLang.dataset.langBound) {
    btnLang.dataset.langBound = "true";
    btnLang.addEventListener("click", () => {
      const nextLang = currentLang === "es" ? "en" : "es";
      applyLanguage(nextLang);
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initLanguageToggle);
} else {
  initLanguageToggle();
}
// Inicializar aplicación
fetchGameDeals();