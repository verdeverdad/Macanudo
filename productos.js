(() => {
    const cartKey = "macanudo-carrito";
    const directPurchaseKey = "macanudo-compra-directa";

    function readCart() {
        try {
            return JSON.parse(localStorage.getItem(cartKey)) || [];
        } catch (error) {
            return [];
        }
    }

    function saveCart(cart) {
        localStorage.setItem(cartKey, JSON.stringify(cart));
    }

    function updateCartCount() {
        const count = readCart().reduce((sum, item) => sum + item.quantity, 0);
        document.querySelectorAll("[data-cart-count]").forEach((badge) => {
            badge.textContent = count;
        });
    }

    function productFromLink(link) {
        const overlay = link.closest(".card-img-overlay");
        const card = link.closest(".card");
        const name = overlay.querySelector(".card-title").textContent.trim().replace(/\s+/g, " ");
        const priceText = overlay.querySelector(".precio-prod5").textContent;
        const price = Number(priceText.replace(/[^\d]/g, ""));
        const image = card.querySelector(".card-img").getAttribute("src");

        return { id: name.toLowerCase(), name, price, image, quantity: 1 };
    }

    function handleProductActions() {
        document.querySelectorAll("#productos .card-img-overlay a").forEach((link) => {
            const isBuyButton = link.getAttribute("href") === "mi_carrito.html";
            const isCartButton = link.getAttribute("href") === "favoritos" && link.querySelector(".bi-cart2");

            if (!isBuyButton && !isCartButton) return;

            link.addEventListener("click", (event) => {
                event.preventDefault();
                const product = productFromLink(link);

                if (isBuyButton) {
                    sessionStorage.setItem(directPurchaseKey, JSON.stringify(product));
                    window.location.href = "mi_carrito.html?comprar=directo";
                    return;
                }

                const cart = readCart();
                const existingProduct = cart.find((item) => item.id === product.id);
                if (existingProduct) {
                    existingProduct.quantity += 1;
                } else {
                    cart.push(product);
                }
                saveCart(cart);
                updateCartCount();
                link.setAttribute("aria-label", `${product.name} agregado al carrito`);
            });
        });
    }

    function renderCart() {
        const container = document.getElementById("cart-items");
        if (!container) return;

        const directPurchase = new URLSearchParams(window.location.search).get("comprar") === "directo";
        let cart = directPurchase
            ? [JSON.parse(sessionStorage.getItem(directPurchaseKey) || "null")].filter(Boolean)
            : readCart();

        function refreshCheckoutSummary() {
            const itemsContainer = document.getElementById("checkout-items");
            if (!itemsContainer) return;

            itemsContainer.replaceChildren();
            cart.forEach((item) => {
                const row = document.createElement("div");
                row.className = "d-flex justify-content-between py-2 border-bottom";
                const description = document.createElement("span");
                description.textContent = `${item.name} x ${item.quantity}`;
                const price = document.createElement("strong");
                price.textContent = `$${item.price * item.quantity}`;
                row.append(description, price);
                itemsContainer.appendChild(row);
            });

            const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
            const shippingMethod = document.querySelector('input[name="local"]:checked');
            const shipping = subtotal > 0 && shippingMethod ? Number(shippingMethod.value || 0) : 0;
            const shippingLabel = shippingMethod?.closest("li")?.textContent.trim().replace(/\s+/g, " ") || "Envío";
            document.getElementById("checkout-subtotal").textContent = subtotal;
            document.getElementById("checkout-shipping").textContent = shipping;
            document.getElementById("checkout-shipping-name").textContent = shippingLabel.split("$")[0].trim();
            document.getElementById("checkout-total").textContent = subtotal + shipping;
            document.getElementById("checkout-payment-total").textContent = subtotal + shipping;
        }

        function updateTotals() {
            const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
            document.querySelectorAll("#totalSub").forEach((element) => {
                element.textContent = subtotal;
            });

            const shippingMethod = document.querySelector('input[name="local"]:checked');
            const shipping = subtotal > 0 && shippingMethod ? Number(shippingMethod.value || 0) : 0;
            document.querySelectorAll("#envio").forEach((element) => {
                element.textContent = shipping;
            });

            document.querySelectorAll("#total").forEach((element) => {
                element.textContent = subtotal + shipping;
            });
            const finalSummary = document.querySelector("#pago .float-right");
            if (finalSummary) {
                finalSummary.innerHTML = `<p>SubTotal: ${subtotal} $ UYU</p><p>Envío: ${shipping} $ UYU</p><p>Descuento: 0 %</p><p class="h5">Total: ${subtotal + shipping} $ UYU</p>`;
            }
            refreshCheckoutSummary();
        }

        function renderSummary() {
            ["#confirmar table", "#pago table"].forEach((selector) => {
                const table = document.querySelector(selector);
                if (!table) return;

                table.querySelectorAll("tbody").forEach((tableBody) => tableBody.remove());
                const tableBody = table.createTBody();
                cart.forEach((item) => {
                    const row = document.createElement("tr");
                    [item.name, `${item.price} $`, item.quantity, `${item.price * item.quantity} $`].forEach((value) => {
                        const cell = document.createElement("td");
                        cell.textContent = value;
                        row.appendChild(cell);
                    });
                    tableBody.appendChild(row);
                });
            });
        }

        function setupCheckout() {
            const modal = document.getElementById("exampleModal6");
            const modalBody = modal?.querySelector(".modal-body");
            if (!modal || !modalBody) return;

            modalBody.innerHTML = `
                <div class="d-flex justify-content-between mb-4" aria-label="Progreso de compra">
                    <span data-checkout-progress="summary">1. Resumen</span>
                    <span data-checkout-progress="payment">2. Pago</span>
                    <span data-checkout-progress="success">3. Finalizado</span>
                </div>
                <section data-checkout-step="summary">
                    <h3 class="h4 mb-3">Revisá tu pedido</h3>
                    <div id="checkout-items" class="mb-3"></div>
                    <div class="border-top pt-3">
                        <p class="d-flex justify-content-between mb-2"><span>Productos</span><strong>$<span id="checkout-subtotal">0</span></strong></p>
                        <p class="d-flex justify-content-between mb-2"><span id="checkout-shipping-name">Envío</span><strong>$<span id="checkout-shipping">0</span></strong></p>
                        <p class="d-flex justify-content-between h5"><span>Total</span><strong>$<span id="checkout-total">0</span></strong></p>
                    </div>
                    <div class="d-flex justify-content-between mt-4">
                        <button type="button" class="btn btn-outline-secondary" data-checkout-close>Volver al carrito</button>
                        <button type="button" class="btn btn-primary" id="checkout-continue">Continuar al pago</button>
                    </div>
                </section>
                <section data-checkout-step="payment" hidden>
                    <div class="p-3 mb-4 text-white" style="background-color:#009ee3; border-radius:6px;">
                        <strong style="font-size:1.25rem;">mercado pago</strong>
                        <div>Checkout seguro</div>
                    </div>
                    <h3 class="h4">Elegí cómo pagar</h3>
                    <p class="text-muted">Simulación de pago: no ingreses datos reales, no se realizará ningún cobro.</p>
                    <label class="d-flex align-items-center border rounded p-3 mb-2">
                        <input type="radio" name="checkout-payment" value="credit" checked>
                        <span class="ml-2"><strong>Tarjeta de crédito o débito</strong><br><small>Procesamiento simulado por Mercado Pago</small></span>
                    </label>
                    <label class="d-flex align-items-center border rounded p-3">
                        <input type="radio" name="checkout-payment" value="balance">
                        <span class="ml-2"><strong>Dinero en cuenta</strong><br><small>Pago de demostración</small></span>
                    </label>
                    <p class="d-flex justify-content-between border-top pt-3 mt-3 h5"><span>Total a pagar</span><strong>$<span id="checkout-payment-total">0</span></strong></p>
                    <div class="d-flex justify-content-between mt-4">
                        <button type="button" class="btn btn-outline-secondary" id="checkout-back">Volver</button>
                        <button type="button" class="btn btn-primary" id="checkout-pay">Pagar ahora</button>
                    </div>
                </section>
                <section data-checkout-step="success" class="text-center py-4" hidden>
                    <div class="mx-auto mb-3 d-flex align-items-center justify-content-center" style="width:56px;height:56px;border-radius:50%;background:#d4edda;color:#155724;font-size:30px;">&#10003;</div>
                    <h3 class="h3">¡Gracias por tu compra!</h3>
                    <p class="mb-1">El pago de demostración fue aprobado.</p>
                    <p class="text-muted">Pedido <strong id="checkout-order-number"></strong></p>
                    <p class="h5">Total: $<span id="checkout-success-total">0</span></p>
                    <a class="btn btn-primary mt-3" href="productos.html">Seguir comprando</a>
                </section>`;

            function showStep(step) {
                modalBody.querySelectorAll("[data-checkout-step]").forEach((panel) => {
                    panel.hidden = panel.dataset.checkoutStep !== step;
                });
                modalBody.querySelectorAll("[data-checkout-progress]").forEach((label) => {
                    label.classList.toggle("font-weight-bold", label.dataset.checkoutProgress === step);
                });
            }

            function closeModal() {
                modal.classList.remove("show");
                modal.style.display = "none";
                modal.setAttribute("aria-hidden", "true");
                modal.removeAttribute("aria-modal");
                document.body.classList.remove("modal-open");
                document.querySelector(".checkout-backdrop")?.remove();
            }

            function openModal() {
                showStep("summary");
                refreshCheckoutSummary();
                modal.style.display = "block";
                modal.classList.add("show");
                modal.removeAttribute("aria-hidden");
                modal.setAttribute("aria-modal", "true");
                document.body.classList.add("modal-open");
                if (!document.querySelector(".checkout-backdrop")) {
                    const backdrop = document.createElement("div");
                    backdrop.className = "modal-backdrop fade show checkout-backdrop";
                    backdrop.addEventListener("click", closeModal);
                    document.body.appendChild(backdrop);
                }
            }

            document.querySelectorAll('[data-target="#exampleModal6"]').forEach((trigger) => {
                trigger.removeAttribute("data-toggle");
                trigger.addEventListener("click", (event) => {
                    event.preventDefault();
                    if (cart.length === 0) {
                        window.alert("Agregá un producto antes de confirmar la compra.");
                        return;
                    }
                    if (!document.querySelector('input[name="local"]:checked')) {
                        window.alert("Seleccioná un método de envío para continuar.");
                        return;
                    }
                    openModal();
                });
            });

            modal.querySelectorAll('[data-dismiss="modal"], [data-checkout-close]').forEach((button) => {
                button.removeAttribute("data-dismiss");
                button.addEventListener("click", closeModal);
            });
            modal.addEventListener("click", (event) => {
                if (event.target === modal) closeModal();
            });
            document.addEventListener("keydown", (event) => {
                if (event.key === "Escape" && modal.classList.contains("show")) closeModal();
            });

            modalBody.querySelector("#checkout-continue").addEventListener("click", () => showStep("payment"));
            modalBody.querySelector("#checkout-back").addEventListener("click", () => showStep("summary"));
            modalBody.querySelector("#checkout-pay").addEventListener("click", (event) => {
                const button = event.currentTarget;
                button.disabled = true;
                button.textContent = "Procesando pago...";
                window.setTimeout(() => {
                    const orderNumber = `MAC-${Date.now().toString().slice(-7)}`;
                    const completedTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
                        + Number(document.querySelector('input[name="local"]:checked')?.value || 0);
                    document.getElementById("checkout-order-number").textContent = orderNumber;
                    document.getElementById("checkout-success-total").textContent = completedTotal;
                    if (directPurchase) {
                        sessionStorage.removeItem(directPurchaseKey);
                    } else {
                        saveCart([]);
                    }
                    cart = [];
                    updateCartCount();
                    drawCart();
                    button.disabled = false;
                    button.textContent = "Pagar ahora";
                    showStep("success");
                }, 500);
            });

            showStep("summary");
        }

        function persistCart() {
            if (directPurchase) {
                sessionStorage.setItem(directPurchaseKey, JSON.stringify(cart[0] || null));
            } else {
                saveCart(cart);
            }
        }

        function drawCart() {
            container.replaceChildren();

            if (cart.length === 0) {
                container.innerHTML = '<p class="text-light">Tu carrito está vacío. <a href="productos.html">Ver productos</a></p>';
                renderSummary();
                updateTotals();
                return;
            }

            cart.forEach((item) => {
                const row = document.createElement("div");
                row.className = "card mb-4";
                row.style.backgroundColor = "#e1e1e1";
                row.innerHTML = `
                    <div class="row g-0 align-items-center">
                        <div class="col-4"><img src="${item.image}" class="img-fluid" alt="${item.name}"></div>
                        <div class="col-8"><div class="card-body">
                            <h5 class="card-title">${item.name}</h5>
                            <p>Precio: $${item.price}</p>
                            <label for="cantidad-${item.id}">Cantidad:</label>
                            <input id="cantidad-${item.id}" type="number" min="1" value="${item.quantity}" class="form-control cart-quantity" style="width: 4rem; min-width: 4rem; text-align: center;" data-id="${item.id}">
                            <p class="mt-2 mb-0">Subtotal: $<span>${item.price * item.quantity}</span></p>
                            <button type="button" class="btn btn-link text-danger p-0 mt-2 cart-remove" data-id="${item.id}">Eliminar</button>
                        </div></div>
                    </div>`;
                container.appendChild(row);
            });

            container.querySelectorAll(".cart-quantity").forEach((input) => {
                input.addEventListener("change", () => {
                    const item = cart.find((product) => product.id === input.dataset.id);
                    item.quantity = Math.max(1, Number(input.value) || 1);
                    persistCart();
                    updateCartCount();
                    drawCart();
                });
            });

            container.querySelectorAll(".cart-remove").forEach((button) => {
                button.addEventListener("click", () => {
                    cart = cart.filter((item) => item.id !== button.dataset.id);
                    persistCart();
                    updateCartCount();
                    drawCart();
                });
            });

            renderSummary();
            updateTotals();
        }

        document.querySelectorAll('input[name="local"]').forEach((input) => {
            input.addEventListener("change", updateTotals);
        });

        setupCheckout();
        drawCart();
    }

    function initialize() {
        handleProductActions();
        updateCartCount();
        renderCart();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize);
    } else {
        initialize();
    }
})();
