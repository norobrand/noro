// ==========================================
// 1. دالة حفظ الطلب في Firebase وتحويل للواتساب
// ==========================================
function confirmOrder(event) {
    event.preventDefault();

    // جلب بيانات العميل من المدخلات
    const customerName = document.getElementById("customerName")?.value.trim() || "";
    const customerPhone = document.getElementById("customerPhone")?.value.trim() || "";
    const customerAddress = document.getElementById("customerAddress")?.value.trim() || "";
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value || "الدفع عند الاستلام";

    // جلب السلة والإعدادات من LocalStorage
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const settings = JSON.parse(localStorage.getItem("storeSettings")) || {};

    if (cart.length === 0) {
        alert("سلة التسوق فارغة!");
        return;
    }

    if (!customerName || !customerPhone || !customerAddress) {
        alert("يرجى إكمال جميع البيانات المطلوب إدخالها.");
        return;
    }

    // حساب الإجمالي
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shippingFee = parseFloat(settings.shippingFee) || 0;
    const totalAmount = subtotal + shippingFee;

    // تجهيز كائن الطلب
    const orderData = {
        orderId: "ORD-" + Date.now().toString().slice(-6),
        customerName: customerName,
        customerPhone: customerPhone,
        customerAddress: customerAddress,
        paymentMethod: paymentMethod,
        items: cart,
        totalAmount: totalAmount,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        status: "جديد"
    };

    // 2. حفظ الطلب في قاعدة بيانات Firestore
    db.collection("orders").add(orderData)
    .then((docRef) => {
        console.log("تم تسجيل الطلب برقم ID: ", docRef.id);
        
        // مسح السلة بعد النجاح
        localStorage.removeItem("cart");

        // تحويل العميل للواتساب
        sendWhatsAppMessage(orderData, settings.whatsappNumber || "201000000000");
    })
    .catch((error) => {
        console.error("خطأ في حفظ الطلب: ", error);
        alert("حدث خطأ أثناء حفظ الطلب، يرجى المحاولة مرة أخرى.");
    });
}

// ==========================================
// 2. دالة تجهيز نص الواتساب وفتحه
// ==========================================
function sendWhatsAppMessage(order, phone) {
    let itemsText = order.items.map(item => `• ${item.name} (الكمية: ${item.quantity}) - ${item.price * item.quantity} ج.م`).join('\n');

    let message = `مرحباً، أود تأكيد الطلب التالي من متجر NORO:\n\n` +
                  `📋 *رقم الطلب:* ${order.orderId}\n` +
                  `👤 *الاسم:* ${order.customerName}\n` +
                  `📱 *الهاتف:* ${order.customerPhone}\n` +
                  `📍 *العنوان:* ${order.customerAddress}\n\n` +
                  `🛍️ *المنتجات:*\n${itemsText}\n\n` +
                  `💵 *الإجمالي الشامل:* ${order.totalAmount} جنيه\n` +
                  `💳 *طريقة الدفع:* ${order.paymentMethod}`;

    let encodedMessage = encodeURIComponent(message);
    let whatsappUrl = `https://wa.me/${phone}?text=${encodedMessage}`;

    // فتح الواتساب في نافذة جديدة
    window.open(whatsappUrl, '_blank');
}
