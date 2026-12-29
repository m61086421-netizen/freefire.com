const nameInput = document.getElementById("nameInput");
const finalOutput = document.getElementById("finalOutput");
const charCounter = document.getElementById("charCounter");
const limitWarning = document.getElementById("limitWarning");
const decoratedList = document.getElementById("decoratedList");
const bracketsGrid = document.getElementById("bracketsGrid");
const colorsGrid = document.getElementById("colorsGrid");
const categoryTabs = document.getElementById("categoryTabs");
const symbolsGrid = document.getElementById("symbolsGrid");
const loadMoreBtn = document.getElementById("loadMoreBtn");
const symbolSearch = document.getElementById("symbolSearch");
const totalSymbolsCount = document.getElementById("totalSymbolsCount");
const favSection = document.getElementById("favSection");
const favList = document.getElementById("favList");
const toast = document.getElementById("toast");

const ALL_CATEGORIES = {
  "🔥 النخبة والمشاهير": FF_SYMBOLS.elite,
  "🔠 حروف صغيرة مرتفعة": FF_SYMBOLS.superscripts_ready,
  "🔫 أسلحة وجماجم": FF_SYMBOLS.weapons,
  "👑 تيجان ونجوم": FF_SYMBOLS.stars_crowns,
  "➤ أسهم وأشكال": FF_SYMBOLS.arrows_shapes,
  "🔢 أرقام مزخرفة": FF_SYMBOLS.numbers,
  ...FF_GENERATED_SYMBOLS
};

let currentCategory = Object.keys(ALL_CATEGORIES)[0];
let displayedCount = 0;
let maxLimit = 14;
let historyStack = ["『亗』RØCKS『亗』"];
let favorites = JSON.parse(localStorage.getItem("ff_favs") || "[]");
const BATCH_SIZE = 250;

const totalCount = Object.values(ALL_CATEGORIES).reduce((acc, arr) => acc + arr.length, 0);
totalSymbolsCount.textContent = totalCount.toLocaleString();

function showToast(msg = "تم النسخ بنجاح! ✅") {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

function copyText(text) {
  navigator.clipboard.writeText(text).then(() => showToast(`تم نسخ: ${text}`));
}

function saveHistory(val) {
  if (historyStack[historyStack.length - 1] !== val) {
    historyStack.push(val);
    if (historyStack.length > 30) historyStack.shift();
  }
}

function updateCounter() {
  const len = [...finalOutput.value].length;
  charCounter.textContent = `${len} / ${maxLimit} خانة`;
  if (len > maxLimit) {
    charCounter.className = "counter warn";
    limitWarning.textContent = `⚠️ تنبيه: تجاوزت الحد المسموح (${maxLimit} خانة) في اللعبة.`;
  } else {
    charCounter.className = "counter ok";
    limitWarning.textContent = "";
  }
}

function applyFont(text, fontMap) {
  return [...text].map(ch => fontMap[ch] || ch).join("");
}

function decorateArabic(text) {
  return [
    text.split("").join("ـ"),
    `꧁${text}꧂`,
    `『亗』${text}『亗』`,
    `么${text}么`,
    `★彡${text}彡★`,
    `乡${text}乡`,
    text.split("").map(c => c + "ٰ").join("")
  ];
}

function renderDecoratedNames() {
  const raw = nameInput.value.trim() || "RØCKS";
  decoratedList.innerHTML = "";
  const results = [];

  if (/[a-zA-Z]/.test(raw)) {
    Object.values(FF_FONTS).forEach(fontMap => results.push(applyFont(raw, fontMap)));
    results.push(`『亗』${applyFont(raw, FF_FONTS.slashed)}『亗』`);
    results.push(`꧁${applyFont(raw, FF_FONTS.smallCaps)}꧂`);
    results.push(`${applyFont(raw, FF_FONTS.smallCaps)}ᴳᵃᵐᵉʳ`);
    results.push(`么${applyFont(raw, FF_FONTS.smallCaps)}么`);
  }

  decorateArabic(raw).forEach(item => results.push(item));

  [...new Set(results)].forEach(styled => {
    const div = document.createElement("div");
    div.className = "deco-item";
    div.innerHTML = `<span>${styled}</span> <small style="color:#ff9800">نسخ</small>`;
    div.onclick = () => {
      saveHistory(finalOutput.value);
      finalOutput.value = styled;
      updateCounter();
      copyText(styled);
    };
    decoratedList.appendChild(div);
  });
}

function renderBrackets() {
  bracketsGrid.innerHTML = "";
  FF_SYMBOLS.brackets.forEach(([left, right]) => {
    const btn = document.createElement("button");
    btn.className = "sym-btn bracket-btn";
    btn.textContent = `${left} اسمك ${right}`;
    btn.onclick = () => {
      saveHistory(finalOutput.value);
      const current = finalOutput.value.trim() || nameInput.value.trim() || "RØCKS";
      finalOutput.value = `${left}${current}${right}`;
      updateCounter();
    };
    bracketsGrid.appendChild(btn);
  });
}

function renderColors() {
  if (!colorsGrid) return;

  if (typeof FF_COLORS === "undefined" || !Array.isArray(FF_COLORS)) {
    colorsGrid.innerHTML = `<p style="color:#f87171">⚠️ لم يتم تحميل ملف colors_ff.js — تأكد من اسمه ورفعه على GitHub.</p>`;
    return;
  }

  colorsGrid.innerHTML = "";
  FF_COLORS.forEach(item => {
    const card = document.createElement("div");
    card.className = "color-card";
    card.title = `إضافة ${item.code} ونسخه`;
    card.innerHTML = `
      <span class="color-swatch" style="background-color:${item.hex};"></span>
      <div class="color-meta">
        <span class="color-code">${item.code}</span>
        <span class="color-name">${item.name}</span>
      </div>
    `;
    card.onclick = () => {
      saveHistory(finalOutput.value);
      const base = finalOutput.value.trim();
      finalOutput.value = base ? `${item.code}${base}` : item.code;
      updateCounter();
      copyText(finalOutput.value);
    };
    colorsGrid.appendChild(card);
  });
}

function renderTabs(filterText = "") {
  categoryTabs.innerHTML = "";
  const keys = Object.keys(ALL_CATEGORIES).filter(k =>
    k.toLowerCase().includes(filterText.toLowerCase())
  );

  if (keys.length && !keys.includes(currentCategory)) {
    currentCategory = keys[0];
  }

  keys.forEach(cat => {
    const btn = document.createElement("button");
    btn.className = `tab-btn ${cat === currentCategory ? "active" : ""}`;
    btn.textContent = `${cat} (${ALL_CATEGORIES[cat].length})`;
    btn.onclick = () => {
      currentCategory = cat;
      renderTabs(symbolSearch.value);
      renderSymbols(true);
    };
    categoryTabs.appendChild(btn);
  });
}

function renderSymbols(reset = false) {
  if (reset) {
    symbolsGrid.innerHTML = "";
    displayedCount = 0;
  }

  const query = symbolSearch.value.trim();
  let list = ALL_CATEGORIES[currentCategory] || [];

  if (query && !Object.keys(ALL_CATEGORIES).some(k => k.includes(query))) {
    list = Object.values(ALL_CATEGORIES).flat().filter(sym => sym.includes(query));
  }

  const nextBatch = list.slice(displayedCount, displayedCount + BATCH_SIZE);

  nextBatch.forEach(sym => {
    const btn = document.createElement("button");
    btn.className = "sym-btn";
    btn.textContent = sym;
    btn.onclick = () => {
      saveHistory(finalOutput.value);
      finalOutput.value += sym;
      updateCounter();
    };
    symbolsGrid.appendChild(btn);
  });

  displayedCount += nextBatch.length;
  loadMoreBtn.style.display = displayedCount < list.length ? "block" : "none";
}

function renderFavorites() {
  if (!favorites.length) {
    favSection.style.display = "none";
    return;
  }
  favSection.style.display = "block";
  favList.innerHTML = "";
  favorites.forEach((fav, idx) => {
    const div = document.createElement("div");
    div.className = "deco-item";
    div.innerHTML = `<span>${fav}</span> <small style="color:#f87171" data-idx="${idx}">حذف</small>`;
    div.onclick = (e) => {
      if (e.target.dataset.idx !== undefined) {
        favorites.splice(idx, 1);
        localStorage.setItem("ff_favs", JSON.stringify(favorites));
        renderFavorites();
      } else {
        finalOutput.value = fav;
        updateCounter();
        copyText(fav);
      }
    };
    favList.appendChild(div);
  });
}

nameInput.addEventListener("input", () => {
  finalOutput.value = nameInput.value;
  updateCounter();
  renderDecoratedNames();
});

finalOutput.addEventListener("input", updateCounter);

document.getElementById("clearBtn").onclick = () => {
  saveHistory(finalOutput.value);
  nameInput.value = "";
  finalOutput.value = "";
  updateCounter();
  renderDecoratedNames();
};

document.getElementById("copyMainBtn").onclick = () => {
  if (finalOutput.value) copyText(finalOutput.value);
};

document.getElementById("favBtn").onclick = () => {
  const val = finalOutput.value.trim();
  if (val && !favorites.includes(val)) {
    favorites.unshift(val);
    localStorage.setItem("ff_favs", JSON.stringify(favorites));
    renderFavorites();
    showToast("تم الحفظ في المفضلة! ⭐");
  }
};

document.getElementById("clearFavBtn").onclick = () => {
  favorites = [];
  localStorage.removeItem("ff_favs");
  renderFavorites();
};

document.getElementById("undoBtn").onclick = () => {
  if (historyStack.length > 0) {
    finalOutput.value = historyStack.pop();
    updateCounter();
  }
};

document.getElementById("addSpaceBtn").onclick = () => {
  saveHistory(finalOutput.value);
  finalOutput.value += "ㅤ";
  updateCounter();
  showToast("تمت إضافة مسافة مخفية! ␣");
};

document.getElementById("randomComboBtn").onclick = () => {
  saveHistory(finalOutput.value);
  const base = nameInput.value.trim() || "RØCKS";
  const [l, r] = FF_SYMBOLS.brackets[Math.floor(Math.random() * FF_SYMBOLS.brackets.length)];
  const icon = FF_SYMBOLS.elite[Math.floor(Math.random() * FF_SYMBOLS.elite.length)];
  const fontKeys = Object.keys(FF_FONTS);
  const randomFont = FF_FONTS[fontKeys[Math.floor(Math.random() * fontKeys.length)]];
  finalOutput.value = `${l}${icon}${applyFont(base, randomFont)}${r}`;
  updateCounter();
};

document.querySelectorAll(".mode-btn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".mode-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    maxLimit = parseInt(btn.dataset.limit, 10);
    updateCounter();
  };
});

symbolSearch.addEventListener("input", () => {
  renderTabs(symbolSearch.value);
  renderSymbols(true);
});

loadMoreBtn.onclick = () => renderSymbols(false);

renderBrackets();
renderColors();
renderTabs();
renderSymbols(true);
renderDecoratedNames();
renderFavorites();
updateCounter();
