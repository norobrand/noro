document.addEventListener("DOMContentLoaded", () => {
    // تحميل البيانات التلقائي عند فتح الصفحة
    loadSettings();
    renderProducts();

    // ربط نماذج الإدخال
    const productForm = document.getElementById("productForm");
    const settingsForm = document.getElementById("settingsForm");

    if (productForm) {
        productForm.addEventListener("submit", handleProductFormSubmit);
    }

    if (settingsForm) {
        settingsForm.addEventListener("submit", handleSettingsSubmit);
    }
});

// --- ⚙️ 1. إدارة إعدادات المتجر ---
function loadSettings() {
    const settings = JSON.parse(localStorage.getItem("storeSettings")) || {
        whatsappNumber: "",
        walletNumber: "",
        enableCOD: true,
        enableWallet: true,
        shippingFee: 0
    };

    if (document.getElementById("whatsappNumber")) {
        document.getElementById("whatsappNumber").value = settings.whatsappNumber || "";
    }
    if (document.getElementById("walletNumber")) {
        document.getElementById("walletNumber").value = settings.walletNumber || "";
    }
    if (document.getElementById("enableCOD")) {
        document.getElementById("enableCOD").checked = settings.enableCOD !== false;
    }
    if (document.getElementById("enableWallet")) {
        document.getElementById("enableWallet").checked = settings.enableWallet !== false;
    }
    if (document.getElementById("shippingFee")) {
        document.getElementById("shippingFee").value = settings.shippingFee || 0;
    }
}

function handleSettingsSubmit(e) {
    e.preventDefault();

    const settings = {
        whatsappNumber: document.getElementById("whatsappNumber").value.trim(),
        walletNumber: document.getElementById("walletNumber").value.trim(),
        enableCOD: document.getElementById("enableCOD").checked,
        enableWallet: document.getElementById("enableWallet").checked,
        shippingFee: parseFloat(document.getElementById("shippingFee").value) || 0
    };

    localStorage.setItem("storeSettings", JSON.stringify(settings));
    alert("تم حفظ إعدادات المتجر بنجاح! ✅");
}

// --- 📦 2. إدارة المنتجات ---
function renderProducts() {
    const productsList = document.getElementById("productsList");
    const products = JSON.parse(localStorage.getItem("products")) || [];

    if (!productsList) return;

    if (products.length === 0) {
        productsList.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #64748b; padding: 20px;">لا توجد منتجات مضافة حالياً.</p>`;
        return;
    }

    productsList.innerHTML = "";

    products.forEach((product, index) => {
        const imageUrl = product.image || "https://via.placeholder.com/200?text=No+Image";
        
        productsList.innerHTML += `
            <div class="admin-product-card">
                <div class="img-container">
                    <img src="${imageUrl}" alt="${product.name}" class="product-img">
                </div>
                <div class="card-details">
                    <h4>${product.name}</h4>
                    <p class="price">${product.price} جنيه</p>
                </div>
                <div class="card-actions">
                    <button type="button" onclick="editProduct(${index})" class="edit-btn">✏️ تعديل</button>
                    <button type="button" onclick="deleteProduct(${index})" class="delete-btn">🗑️ حذف</button>
                </div>
            </div>
        `;
    });
}

function handleProductFormSubmit(e) {
    e.preventDefault();

    const editIndex = document.getElementById("editIndex") ? document.getElementById("editIndex").value : "";
    const name = document.getElementById("productName").value.trim();
    const price = parseFloat(document.getElementById("productPrice").value) || 0;
    const image = document.getElementById("productImage").value.trim();

    let products = JSON.parse(localStorage.getItem("products")) || [];

    if (editIndex !== "") {
        // تعديل منتج قائم
        products[editIndex] = { name, price, image };
        alert("تم تعديل المنتج بنجاح! ✏️");
        if (document.getElementById("editIndex")) {
            document.getElementById("editIndex").value = "";
        }
        document.getElementById("submitBtn").innerText = "إضافة المنتج";
    } else {
        // إضافة منتج جديد
        products.push({ name, price, image });
        alert("تم إضافة المنتج بنجاح! ✅");
    }

    localStorage.setItem("products", JSON.stringify(products));
    document.getElementById("productForm").reset();
    renderProducts();
}

function editProduct(index) {
    const products = JSON.parse(localStorage.getItem("products")) || [];
    const product = products[index];

    if (!product) return;

    document.getElementById("productName").value = product.name;
    document.getElementById("productPrice").value = product.price;
    document.getElementById("productImage").value = product.image || "";

    if (document.getElementById("editIndex")) {
        document.getElementById("editIndex").value = index;
    }

    const submitBtn = document.getElementById("submitBtn");
    if (submitBtn) {
        submitBtn.innerText = "حفظ التعديلات";
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteProduct(index) {
    if (confirm("هل أنت تأكد من رغبتك في حذف هذا المنتج؟")) {
        let products = JSON.parse(localStorage.getItem("products")) || [];
        products.splice(index, 1);
        localStorage.setItem("products", JSON.stringify(products));
        renderProducts();
    }
}
