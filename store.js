const form = document.querySelector("#customizer-form");
const modelSelect = document.querySelector("#phone-model");
const photoInput = document.querySelector("#photo-upload");
const uploadedImage = document.querySelector("#uploaded-image");
const uploadStatus = document.querySelector("#upload-status");
const previewCase = document.querySelector(".preview-case");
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
    cartItems.innerHTML = '<p class="cart-empty">購物袋還是空的。<br />做一個專屬於你的手機殼吧。</p>';
    return;
  }

  cartItems.innerHTML = cart.map((item) => `
    <article class="cart-line">
      <div class="cart-thumb" style="background:${item.color}" aria-hidden="true">✳</div>
      <div><h3>客製化手機殼</h3><p>${item.model} · ${item.colorName} · 數量 ${item.quantity}</p></div>
      <strong>NT$ ${590 * item.quantity}</strong>
    </article>
  `).join("");
}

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
  document.querySelector(".preview-placeholder").hidden = true;
  uploadStatus.textContent = file.name;
});

colorButtons.forEach((button) => {
  button.addEventListener("click", () => {
    colorButtons.forEach((choice) => {
      choice.classList.remove("is-selected");
      choice.setAttribute("aria-pressed", "false");
    });
    button.classList.add("is-selected");
    button.setAttribute("aria-pressed", "true");
    previewCase.style.backgroundColor = button.dataset.color;
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const selectedColor = document.querySelector(".color-choice.is-selected");
  const model = modelSelect.value;
  const color = selectedColor.dataset.color;
  const colorName = selectedColor.getAttribute("aria-label");
  const existingItem = cart.find((item) => item.model === model && item.color === color);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ model, color, colorName, quantity: 1 });
  }

  updateCart();
  setCartOpen(true);
  showToast("已加入購物袋，這是示意購物流程。");
});

cartButtons.forEach((button) => button.addEventListener("click", () => setCartOpen(true)));
cartClose.addEventListener("click", () => setCartOpen(false));
cartBackdrop.addEventListener("click", () => setCartOpen(false));
document.querySelector(".cart-footer .store-button").addEventListener("click", () => setCartOpen(false));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartPanel.classList.contains("is-open")) {
    setCartOpen(false);
    cartButtons[0].focus();
  }
});

window.addEventListener("beforeunload", () => {
  if (currentImageUrl) URL.revokeObjectURL(currentImageUrl);
});
