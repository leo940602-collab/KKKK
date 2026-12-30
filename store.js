const form = document.querySelector("#customizer-form");
const modelSelect = document.querySelector("#phone-model");
const photoInput = document.querySelector("#photo-upload");
const uploadedImage = document.querySelector("#uploaded-image");
const uploadStatus = document.querySelector("#upload-status");
const previewPlaceholder = document.querySelector(".preview-placeholder");
const previewCase = document.querySelector(".preview-case");
const customTextInput = document.querySelector("#custom-text");
const previewCustomText = document.querySelector("#preview-custom-text");
const clearPhotoBtn = document.querySelector("#clear-photo-btn");
const materialButtons = document.querySelectorAll(".material-choice");
const selectedMaterialLabel = document.querySelector("#selected-material-label");
const selectedPriceEl = document.querySelector("#selected-price");
const collectionLinks = document.querySelectorAll(".collection-link");
const cartPanel = document.querySelector("#cart-panel");
const cartBackdrop = document.querySelector("#cart-backdrop");
const cartItems = document.querySelector(".cart-items");
const toast = document.querySelector(".store-toast");
const cartButtons = document.querySelectorAll(".store-cart-button");
const cartClose = document.querySelector(".cart-close");
const colorButtons = document.querySelectorAll(".color-choice");

const cart = [];
let currentImageUrl = "";
let toastTimeout;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function setCartOpen(isOpen) {
  cartPanel.classList.toggle("is-open", isOpen);
  cartPanel.setAttribute("aria-hidden", String(!isOpen));
  cartBackdrop.hidden = !isOpen;
  document.body.classList.toggle("cart-open", isOpen);
  cartButtons.forEach((button) => button.setAttribute("aria-expanded", String(isOpen)));
  if (isOpen) cartClose.focus();
}

function updateCart() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  document.querySelectorAll(".cart-count").forEach((badge) => {
    badge.textContent = String(count);
  });

  if (!cart.length) {
    cartItems.innerHTML =
      '<p class="cart-empty">購物袋還是空的。<br />做一個專屬於你的手機殼吧。</p>';
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item) => `
    <article class="cart-line">
      <div class="cart-thumb" style="background:${item.color}" aria-hidden="true">✳</div>
      <div>
        <h3>${item.material}</h3>
        <p>${item.model} · ${item.colorName}${item.customText ? ` · 「${item.customText}」` : ""} · 數量 ${item.quantity}</p>
      </div>
      <strong>NT$ ${item.price * item.quantity}</strong>
    </article>
  `
    )
    .join("");
}

// 1. 專屬文字即時預覽
if (customTextInput && previewCustomText) {
  customTextInput.addEventListener("input", () => {
    const text = customTextInput.value.trim();
    if (text) {
      previewCustomText.textContent = text;
      previewCustomText.hidden = false;
    } else {
      previewCustomText.textContent = "";
      previewCustomText.hidden = true;
    }
  });
}

// 2. 選擇型號時，切換預覽殼的鏡頭外觀
if (modelSelect && previewCase) {
  modelSelect.addEventListener("change", () => {
    const model = modelSelect.value.toLowerCase();
    previewCase.classList.remove("is-iphone", "is-samsung", "is-pixel");
    if (model.includes("samsung") || model.includes("galaxy")) {
      previewCase.classList.add("is-samsung");
    } else if (model.includes("pixel")) {
      previewCase.classList.add("is-pixel");
    } else {
      previewCase.classList.add("is-iphone");
    }
  });
}

// 3. 材質選擇與價格連動
materialButtons.forEach((button) => {
  button.addEventListener("click", () => {
    materialButtons.forEach((choice) => {
      choice.classList.remove("is-selected");
      choice.setAttribute("aria-pressed", "false");
    });
    button.classList.add("is-selected");
    button.setAttribute("aria-pressed", "true");
    if (selectedMaterialLabel) selectedMaterialLabel.textContent = button.dataset.material;
    if (selectedPriceEl) selectedPriceEl.textContent = `NT$ ${button.dataset.price}`;
  });
});

// 4. 上傳照片與清除照片
photoInput.addEventListener("change", () => {
  const file = photoInput.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    photoInput.value = "";
    uploadStatus.textContent = "請選擇圖片檔案（JPG、PNG 等）";
    showToast("檔案格式不支援，請選擇圖片。");
    return;
  }

  if (currentImageUrl) URL.revokeObjectURL(currentImageUrl);
  currentImageUrl = URL.createObjectURL(file);
  uploadedImage.src = currentImageUrl;
  uploadedImage.hidden = false;
  if (previewPlaceholder) previewPlaceholder.hidden = true;
  if (clearPhotoBtn) clearPhotoBtn.hidden = false;
  uploadStatus.textContent = file.name;
});

if (clearPhotoBtn) {
  clearPhotoBtn.addEventListener("click", () => {
    if (currentImageUrl) URL.revokeObjectURL(currentImageUrl);
    currentImageUrl = "";
    photoInput.value = "";
    uploadedImage.src = "";
    uploadedImage.hidden = true;
    if (previewPlaceholder) previewPlaceholder.hidden = false;
    clearPhotoBtn.hidden = true;
    uploadStatus.textContent = "支援 JPG、PNG，建議解析度 1000px 以上";
  });
}

// 5. 底色切換
function selectColorButton(targetBtn) {
  colorButtons.forEach((choice) => {
    choice.classList.remove("is-selected");
    choice.setAttribute("aria-pressed", "false");
  });
  targetBtn.classList.add("is-selected");
  targetBtn.setAttribute("aria-pressed", "true");
  previewCase.style.backgroundColor = targetBtn.dataset.color;
}

colorButtons.forEach((button) => {
  button.addEventListener("click", () => selectColorButton(button));
});

// 6. 人氣款式「用這個風格開始」一鍵套用
collectionLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const presetColor = link.dataset.presetColor;
    const presetText = link.dataset.presetText;

    if (presetColor) {
      const matchBtn = Array.from(colorButtons).find(
        (btn) => btn.dataset.color.toLowerCase() === presetColor.toLowerCase()
      );
      if (matchBtn) selectColorButton(matchBtn);
    }

    if (presetText && customTextInput && previewCustomText) {
      customTextInput.value = presetText;
      previewCustomText.textContent = presetText;
      previewCustomText.hidden = false;
    }

    showToast("已套用推薦風格，你可以再上傳喜歡的照片！");
  });
});

// 7. 加入購物袋
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const selectedColor = document.querySelector(".color-choice.is-selected");
  const selectedMaterial = document.querySelector(".material-choice.is-selected");
  const model = modelSelect.value;
  const color = selectedColor.dataset.color;
  const colorName = selectedColor.getAttribute("aria-label");
  const material = selectedMaterial ? selectedMaterial.dataset.material : "防摔霧面殼";
  const price = selectedMaterial ? Number(selectedMaterial.dataset.price) : 590;
  const customText = customTextInput ? customTextInput.value.trim() : "";

  const existingItem = cart.find(
    (item) =>
      item.model === model &&
      item.color === color &&
      item.material === material &&
      item.customText === customText
  );

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ model, color, colorName, material, price, customText, quantity: 1 });
  }

  updateCart();
  setCartOpen(true);
  showToast("已加入購物袋，這是示意購物流程。");
});

cartButtons.forEach((button) => button.addEventListener("click", () => setCartOpen(true)));
cartClose.addEventListener("click", () => setCartOpen(false));
cartBackdrop.addEventListener("click", () => setCartOpen(false));
document
  .querySelector(".cart-footer .store-button")
  .addEventListener("click", () => setCartOpen(false));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartPanel.classList.contains("is-open")) {
    setCartOpen(false);
    cartButtons[0].focus();
  }
});

window.addEventListener("beforeunload", () => {
  if (currentImageUrl) URL.revokeObjectURL(currentImageUrl);
});
