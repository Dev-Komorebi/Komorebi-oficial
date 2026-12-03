
document.addEventListener("DOMContentLoaded", () => {
    const CART_KEY = "komorebi_pedido";
    const PAYMENT_KEY = "komorebi_pagamento";
    const FINAL_ORDER_KEY = "komorebi_pedido_final";
    const DELIVERY_FEE = 10;

    const form = document.getElementById("payment-form");
    const feedback = document.getElementById("payment-feedback");

    const itemsContainer = document.getElementById("payment-items");
    const subtotalElement = document.getElementById("payment-subtotal");
    const deliveryElement = document.getElementById("payment-delivery");
    const totalElement = document.getElementById("payment-total");

    const pixDetails = document.getElementById("pix-details");
    const pixQrContainer = document.getElementById("pix-qr-container");
    const cardDetails = document.getElementById("card-details");
    const installmentField = document.getElementById("installment-field");

    const cardHolder = document.getElementById("card-holder");
    const cardNumber = document.getElementById("card-number");
    const cardExpiry = document.getElementById("card-expiry");
    const cardCvv = document.getElementById("card-cvv");
    const installments = document.getElementById("card-installments");

    const csrfToken = document.querySelector('meta[name="_csrf"]')?.content;
    const csrfHeader = document.querySelector('meta[name="_csrf_header"]')?.content;

    const money = value =>
        Number(value).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

    function showFeedback(message, type = "error") {
        if (!feedback) return;

        feedback.textContent = message;
        feedback.className = `payment-feedback ${type}`;
        feedback.style.display = "block";
    }

    function getCart() {
        try {
            const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");

            if (!Array.isArray(saved)) return [];

            return saved.map(item => ({
                id: Number(item.id),
                name: String(item.name || item.nome || "Produto"),
                price: Number(item.price || item.preco),
                quantity: Number(item.quantity || item.quantidade)
            })).filter(item =>
                Number.isInteger(item.id) &&
                item.id > 0 &&
                Number.isFinite(item.price) &&
                item.price >= 0 &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
            );
        } catch {
            return [];
        }
    }

    let cart = getCart();

    function calculateSubtotal() {
        return cart.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );
    }

    function renderSummary() {
        if (!itemsContainer || !subtotalElement ||
            !deliveryElement || !totalElement) return;

        itemsContainer.innerHTML = "";

        cart.forEach(item => {
            const row = document.createElement("div");
            row.className = "payment-item";

            const name = document.createElement("span");
            name.textContent = `${item.quantity}x ${item.name}`;

            const price = document.createElement("span");
            price.textContent = money(item.price * item.quantity);

            row.append(name, price);
            itemsContainer.appendChild(row);
        });

        const subtotal = calculateSubtotal();
        const total = subtotal + DELIVERY_FEE;

        subtotalElement.textContent = money(subtotal);
        deliveryElement.textContent = money(DELIVERY_FEE);
        totalElement.textContent = money(total);
    }

    function getSelectedPayment() {
        return document.querySelector(
            'input[name="pagamento"]:checked'
        )?.value || "";
    }

    function updatePaymentMethod() {
        const method = getSelectedPayment();

        if (pixDetails) {
            pixDetails.style.display = method === "PIX" ? "block" : "none";
        }

        if (pixQrContainer) {
            pixQrContainer.style.display = method === "PIX" ? "block" : "none";
        }

        if (cardDetails) {
            cardDetails.style.display =
                method === "CARTAO_CREDITO" ||
                method === "CARTAO_DEBITO"
                    ? "block"
                    : "none";
        }

        if (installmentField) {
            installmentField.style.display =
                method === "CARTAO_CREDITO" ? "block" : "none";
        }

        if (installments && method === "CARTAO_DEBITO") {
            installments.value = "1";
        }
    }

    function validateCard(method) {
        if (method === "PIX") return true;

        const holder = cardHolder?.value.trim() || "";
        const number = (cardNumber?.value || "").replace(/\D/g, "");
        const expiry = cardExpiry?.value.trim() || "";
        const cvv = (cardCvv?.value || "").replace(/\D/g, "");

        if (!holder || number.length < 13 || number.length > 19 ||
            !expiry || cvv.length < 3 || cvv.length > 4) {
            showFeedback("Confira os dados do cartão.");
            return false;
        }

        if (method === "CARTAO_CREDITO") {
            const count = Number(installments?.value || 1);

            if (!Number.isInteger(count) || count < 1 || count > 12) {
                showFeedback("Selecione uma quantidade válida de parcelas.");
                return false;
            }
        }

        return true;
    }

    function getPaymentName(method) {
        const names = {
            PIX: "Pix",
            CARTAO_CREDITO: "Cartão de crédito",
            CARTAO_DEBITO: "Cartão de débito"
        };

        return names[method] || "Não informado";
    }

    async function saveOrder(method) {
        const payload = {
            itens: cart.map(item => ({
                produtoId: item.id,
                quantidade: item.quantity
            })),
            formaPagamento: method
        };

        const headers = {
            "Content-Type": "application/json"
        };

        if (csrfToken && csrfHeader) {
            headers[csrfHeader] = csrfToken;
        }

        const response = await fetch("/pedidos", {
            method: "POST",
            headers,
            credentials: "same-origin",
            body: JSON.stringify(payload)
        });

        let result = {};

        try {
            result = await response.json();
        } catch {
            // A resposta pode não conter JSON.
        }

        if (!response.ok) {
            throw new Error(
                result.erro ||
                result.message ||
                `Não foi possível registrar o pedido. Código ${response.status}.`
            );
        }

        return result;
    }

    if (document.querySelectorAll('input[name="pagamento"]').length) {
        document.querySelectorAll('input[name="pagamento"]').forEach(radio => {
            radio.addEventListener("change", updatePaymentMethod);
        });
    }

    if (cardNumber) {
        cardNumber.addEventListener("input", () => {
            const digits = cardNumber.value.replace(/\D/g, "").slice(0, 19);
            cardNumber.value = digits.replace(/(.{4})/g, "$1 ").trim();
        });
    }

    if (cardExpiry) {
        cardExpiry.addEventListener("input", () => {
            let value = cardExpiry.value.replace(/\D/g, "").slice(0, 4);

            if (value.length > 2) {
                value = value.slice(0, 2) + "/" + value.slice(2);
            }

            cardExpiry.value = value;
        });
    }

    if (cardCvv) {
        cardCvv.addEventListener("input", () => {
            cardCvv.value = cardCvv.value.replace(/\D/g, "").slice(0, 4);
        });
    }

    if (!cart.length) {
        showFeedback("Seu carrinho está vazio. Volte ao delivery e escolha seus produtos.");
        if (form) {
            form.querySelectorAll("button, input, select").forEach(element => {
                element.disabled = true;
            });
        }
        renderSummary();
        return;
    }

    renderSummary();
    updatePaymentMethod();

    if (form) {
        form.addEventListener("submit", async event => {
            event.preventDefault();

            if (!cart.length) {
                showFeedback("Seu carrinho está vazio.");
                return;
            }

            const method = getSelectedPayment();

            if (!method) {
                showFeedback("Selecione uma forma de pagamento.");
                return;
            }

            if (!validateCard(method)) return;

            if (!csrfToken || !csrfHeader) {
                showFeedback("Token de segurança não encontrado. Atualize a página e tente novamente.");
                return;
            }

            const submitButton = form.querySelector(
                'button[type="submit"], input[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.dataset.originalText =
                    submitButton.textContent || submitButton.value || "";
                if (submitButton.tagName === "INPUT") {
                    submitButton.value = "Registrando pedido...";
                } else {
                    submitButton.textContent = "Registrando pedido...";
                }
            }

            try {
                const result = await saveOrder(method);

                const orderData = {
                    pedidoId: result.pedidoId,
                    itens: cart,
                    subtotal: calculateSubtotal(),
                    taxaEntrega: DELIVERY_FEE,
                    total: calculateSubtotal() + DELIVERY_FEE,
                    formaPagamento: method,
                    nomePagamento: getPaymentName(method),
                    status: result.status || "AGUARDANDO_PAGAMENTO"
                };

                localStorage.setItem(
                    FINAL_ORDER_KEY,
                    JSON.stringify(orderData)
                );

                localStorage.setItem(
                    PAYMENT_KEY,
                    JSON.stringify({
                        formaPagamento: method,
                        pedidoId: result.pedidoId
                    })
                );

                localStorage.removeItem(CART_KEY);

                showFeedback(
                    `Pedido #${result.pedidoId} registrado com sucesso!`,
                    "success"
                );

                form.reset();

                if (submitButton) {
                    submitButton.disabled = true;
                    if (submitButton.tagName === "INPUT") {
                        submitButton.value = "Pedido registrado";
                    } else {
                        submitButton.textContent = "Pedido registrado";
                    }
                }

                cart = [];
                renderSummary();

                // Não armazenamos número, validade ou CVV do cartão.
            } catch (error) {
                showFeedback(error.message || "Erro ao registrar o pedido.");

                if (submitButton) {
                    submitButton.disabled = false;
                    if (submitButton.tagName === "INPUT") {
                        submitButton.value = submitButton.dataset.originalText;
                    } else {
                        submitButton.textContent = submitButton.dataset.originalText;
                    }
                }
            }
        });
    }
});
