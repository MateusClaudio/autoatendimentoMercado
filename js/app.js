let cart = [];
let customerCpf = '';
let pixInterval = null;

// Aplica configurações iniciais da loja
function initStoreHeader() {
  const headerEl = document.getElementById('store-name-header');
  if (headerEl && typeof STORE_CONFIG !== 'undefined') {
    headerEl.textContent = STORE_CONFIG.name;
  }
}

// Alterna modo tela cheia real do navegador (ideal para tablet)
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}

// Inicializa botões de bip rápido na tela do scanner
function initQuickButtons() {
  const container = document.getElementById('quick-scan-buttons');
  container.innerHTML = CATALOG.map(item => `
    <button onclick="scanProduct('${item.ean}')" class="text-left bg-slate-800 hover:bg-slate-700 active:scale-[0.98] border border-slate-700/80 p-3 rounded-xl transition cursor-pointer">
      <p class="text-xs font-bold text-white truncate">${item.name}</p>
      <p class="text-xs font-semibold text-emerald-400 mt-0.5">R$ ${item.price.toFixed(2).replace('.', ',')}</p>
    </button>
  `).join('');
}

// Som de "Bip" sintético usando Web Audio API (funciona offline sem arquivos MP3)
function playBeepSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1050, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  } catch (e) {}
}

// Navegação entre telas
function goToScreen(screenName) {
  document.querySelectorAll('.screen').forEach(el => el.classList.add('hidden'));
  document.getElementById(`screen-${screenName}`).classList.remove('hidden');

  document.querySelectorAll('.nav-pill').forEach(btn => {
    btn.classList.remove('bg-emerald-500', 'text-slate-950');
    btn.classList.add('text-slate-300', 'hover:bg-slate-700');
  });
  const activeNav = document.getElementById(`nav-${screenName}`);
  if (activeNav) {
    activeNav.classList.remove('text-slate-300', 'hover:bg-slate-700');
    activeNav.classList.add('bg-emerald-500', 'text-slate-950');
  }

  if (screenName === 'scanner') {
    setTimeout(() => document.getElementById('barcode-input').focus(), 100);
  }
  if (screenName !== 'pix' && pixInterval) {
    clearInterval(pixInterval);
  }
}

function startNewOrder() {
  cart = [];
  customerCpf = '';
  document.getElementById('cpf-badge').textContent = '+ CPF na Nota';
  document.getElementById('zap-feedback').classList.add('hidden');
  document.getElementById('whatsapp-input').value = '';
  renderCart();
  goToScreen('scanner');
}

function scanProduct(ean) {
  const product = CATALOG.find(p => p.ean === ean);
  const feedback = document.getElementById('scanner-feedback');

  if (!product) {
    feedback.innerHTML = `<span class="text-amber-400">⚠ Código ${ean} não cadastrado</span>`;
    return;
  }

  playBeepSound();
  feedback.innerHTML = `<span class="text-emerald-400 font-bold">✓ Bipado: ${product.name}</span>`;

  const existing = cart.find(item => item.ean === ean);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  renderCart();
}

function handleManualBarcode(e) {
  e.preventDefault();
  const input = document.getElementById('barcode-input');
  const code = input.value.trim();
  if (code) {
    scanProduct(code);
    input.value = '';
  }
}

function updateQty(ean, delta) {
  const idx = cart.findIndex(item => item.ean === ean);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) {
    cart.splice(idx, 1);
  }
  renderCart();
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function renderCart() {
  const container = document.getElementById('cart-items-container');
  const countEl = document.getElementById('cart-count');
  const totalEl = document.getElementById('cart-total');
  const btnCheckout = document.getElementById('btn-checkout');

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalValue = getCartTotal();

  countEl.textContent = `${totalItems} ${totalItems === 1 ? 'item adicionado' : 'itens adicionados'}`;
  totalEl.textContent = `R$ ${totalValue.toFixed(2).replace('.', ',')}`;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center text-slate-400 py-10">
        <div class="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-3xl mb-3">🛒</div>
        <p class="text-base font-semibold text-slate-600">Seu carrinho está vazio</p>
        <p class="text-xs md:text-sm max-w-xs mt-1">Toque nos produtos ao lado para simular a leitura pelo leitor de código de barras</p>
      </div>
    `;
    btnCheckout.disabled = true;
    btnCheckout.className = 'w-full py-5 rounded-2xl font-extrabold text-lg md:text-xl transition flex items-center justify-center gap-3 bg-slate-200 text-slate-400 cursor-not-allowed';
  } else {
    container.innerHTML = cart.map(item => `
      <div class="flex items-center justify-between bg-slate-50 border border-slate-200/80 px-4 py-3.5 rounded-2xl">
        <div class="min-w-0 pr-3">
          <p class="text-sm md:text-base font-bold text-slate-900 truncate">${item.name}</p>
          <p class="text-xs text-slate-400">EAN: ${item.ean} • Unit: R$ ${item.price.toFixed(2).replace('.', ',')}</p>
        </div>
        <div class="flex items-center gap-4 shrink-0">
          <div class="flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden">
            <button onclick="updateQty('${item.ean}', -1)" class="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100 font-bold text-base cursor-pointer">-</button>
            <span class="px-3 text-sm font-extrabold text-slate-900">${item.qty}</span>
            <button onclick="updateQty('${item.ean}', 1)" class="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100 font-bold text-base cursor-pointer">+</button>
          </div>
          <p class="w-24 text-right text-base font-extrabold text-slate-900">
            R$ ${(item.price * item.qty).toFixed(2).replace('.', ',')}
          </p>
        </div>
      </div>
    `).join('');

    btnCheckout.disabled = false;
    btnCheckout.className = 'w-full py-5 rounded-2xl font-extrabold text-lg md:text-xl transition flex items-center justify-center gap-3 bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 shadow-lg shadow-emerald-500/20 cursor-pointer';
  }
}

function goToPixScreen() {
  if (cart.length === 0) return;
  const total = getCartTotal();
  document.getElementById('pix-amount').textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
  goToScreen('pix');
  startPixCountdown(299);
}

function startPixCountdown(seconds) {
  if (pixInterval) clearInterval(pixInterval);
  let remaining = seconds;
  const timerEl = document.getElementById('pix-timer');
  pixInterval = setInterval(() => {
    remaining--;
    if (remaining <= 0) {
      clearInterval(pixInterval);
      timerEl.textContent = '00:00';
      return;
    }
    const m = String(Math.floor(remaining / 60)).padStart(2, '0');
    const s = String(remaining % 60).padStart(2, '0');
    timerEl.textContent = `${m}:${s}`;
  }, 1000);
}

function simulatePixConfirmed() {
  playBeepSound();
  const total = getCartTotal();
  const cpfText = customerCpf ? ` • CPF: ${customerCpf}` : '';
  document.getElementById('success-summary').textContent = `Pix de R$ ${total.toFixed(2).replace('.', ',')} recebido com sucesso${cpfText}.`;
  goToScreen('success');
}

function sendWhatsAppReceipt() {
  const phone = document.getElementById('whatsapp-input').value.trim();
  if (!phone) return;
  document.getElementById('zap-feedback').classList.remove('hidden');
}

function toggleCpfModal() {
  const modal = document.getElementById('cpf-modal');
  modal.classList.toggle('hidden');
  if (!modal.classList.contains('hidden')) {
    document.getElementById('cpf-input').focus();
  }
}

function saveCpf() {
  const val = document.getElementById('cpf-input').value.trim();
  customerCpf = val;
  document.getElementById('cpf-badge').textContent = val ? `CPF: ${val}` : '+ CPF na Nota';
  toggleCpfModal();
}

function updateClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('clock').textContent = `${hh}:${mm}`;
}

initStoreHeader();
initQuickButtons();
renderCart();
goToScreen('welcome');
updateClock();
setInterval(updateClock, 15000);
