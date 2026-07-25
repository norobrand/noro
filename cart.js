const cartContainer = document.getElementById("cart-items");

function loadCart() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cartContainer.innerHTML = "";

    if (cart.length === 0) {
        cartContainer.innerHTML = "<h3>السلة فارغة حالياً.</h3>";
        document.getElementById("subtotal").textContent = "0";
        document.getElementById("shippingTotal").textContent = "0";
        document.getElementById("total").textContent = "0";
        return;
    }

    let subtotal = 0;
    let shipping = 0;

    cart.forEach((product, index) => {
        subtotal += Number(product.price);
        shipping += Number(product.shippingCost) || 0;

        cartContainer.innerHTML += `
            <div class="cart-item">
                <img src="${product.image}">
                <div class="cart-info">
                    <h4>${product.name}</h4>
                    <p>السعر: ${product.price} ج.م</p>
                    <p><small>تكلفة الشحن: ${product.shippingCost} ج.م</small></p>
                </div>
                <button class="remove-btn" onclick="removeItem(${index})">حذف</button>
            </div>
        `;
    });

    document.getElementById("subtotal").textContent = subtotal;
    document.getElementById("shippingTotal").textContent = shipping;
    document.getElementById("total").textContent = subtotal + shipping;
}

function removeItem(index) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    loadCart();
}

document.getElementById("checkoutBtn").onclick = function () {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    if (cart.length === 0) {
        alert("السلة فارغة!");
        return;
    }
    window.location.href = "checkout.html";
};

loadCart();
