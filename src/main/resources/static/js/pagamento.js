
/* =========================================================
   KOMOREBI - PAGAMENTO
   Sistema de pagamento demonstrativo para projeto acadêmico
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    // CHAVES DO LOCAL STORAGE
    const CART_KEY = "komorebi_pedido";
    const PAYMENT_KEY = "komorebi_pagamento";
    const FINAL_ORDER_KEY = "komorebi_pedido_final";

    const DELIVERY_FEE = 10;

    // ELEMENTOS DO HTML
    const paymentForm = document.getElementById("payment-form");

    const pixDetails = document.getElementById("pix-details");
    const pixQrContainer = document.getElementById("pix-qr-container");

    const cardDetails = document.getElementById("card-details");
    const installmentField = document.getElementById("installment-field");

    const paymentFeedback = document.getElementById("payment-feedback");

    const paymentItems = document.getElementById("payment-items");
    const paymentSubtotal = document.getElementById("payment-subtotal");
    const paymentDelivery = document.getElementById("payment-delivery");
    const paymentTotal = document.getElementById("payment-total");

    const cardHolder = document.getElementById("card-holder");
    const cardNumber = document.getElementById("card-number");
    const cardExpiry = document.getElementById("card-expiry");
    const cardCvv = document.getElementById("card-cvv");

    const cardInstallments = document.getElementById("card-installments");

    const submitButton = paymentForm?.querySelector(
        ".btn-payment"
    );

    // =====================================================
    // FUNÇÕES AUXILIARES
    // =====================================================

    function formatCurrency(value) {
        return Number(value || 0).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    function showFeedback(message, type = "error") {
        if (!paymentFeedback) return;

        paymentFeedback.textContent = message;
        paymentFeedback.hidden = false;

        paymentFeedback.classList.remove(
            "success",
            "error",
            "feedback-success",
            "feedback-error"
        );

        paymentFeedback.classList.add(
            type === "success" ? "success" : "error"
        );
    }

    function hideFeedback() {
        if (!paymentFeedback) return;

        paymentFeedback.textContent = "";
        paymentFeedback.hidden = true;
    }

    function setVisible(element, visible) {
        if (!element) return;

        element.hidden = !visible;
        element.style.display = visible ? "" : "none";
    }

    function getSelectedPayment() {
        return document.querySelector(
            'input[name="pagamento"]:checked'
        )?.value || null;
    }

    // =====================================================
    // CARRINHO
    // =====================================================

    function getCart() {
        try {
            const savedCart = JSON.parse(
                localStorage.getItem(CART_KEY) || "[]"
            );

            if (!Array.isArray(savedCart)) {
                return [];
            }

            return savedCart.map(item => ({
                id: Number(
                    item.id ??
                    item.produtoId ??
                    item.productId
                ),

                name:
                    item.name ||
                    item.nome ||
                    item.produto ||
                    "Produto",

                price: Number(
                    item.price ??
                    item.preco ??
                    0
                ),

                quantity: Number(
                    item.quantity ??
                    item.quantidade ??
                    1
                )
            })).filter(item =>
                Number.isFinite(item.price) &&
                item.price >= 0 &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
            );

        } catch (error) {
            console.error("Erro ao carregar carrinho:", error);
            return [];
        }
    }

    let cart = getCart();

    // =====================================================
    // RESUMO DO PEDIDO
    // =====================================================

    function renderSummary() {
        if (!paymentItems) return;

        paymentItems.innerHTML = "";

        let subtotal = 0;

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;

            const row = document.createElement("div");
            row.className = "payment-item";

            const name = document.createElement("span");
            name.textContent =
                `${item.quantity}x ${item.name}`;

            const price = document.createElement("span");
            price.textContent = formatCurrency(itemTotal);

            row.appendChild(name);
            row.appendChild(price);

            paymentItems.appendChild(row);
        });

        const total = subtotal + DELIVERY_FEE;

        if (paymentSubtotal) {
            paymentSubtotal.textContent =
                formatCurrency(subtotal);
        }

        if (paymentDelivery) {
            paymentDelivery.textContent =
                formatCurrency(DELIVERY_FEE);
        }

        if (paymentTotal) {
            paymentTotal.textContent =
                formatCurrency(total);
        }
    }

    // =====================================================
    // CAMPOS DO CARTÃO
    // =====================================================

    function updateCardFields(enabled) {
        const fields = [
            cardHolder,
            cardNumber,
            cardExpiry,
            cardCvv
        ];

        fields.forEach(field => {
            if (field) {
                field.disabled = !enabled;
                field.required = enabled;
            }
        });
    }

    // =====================================================
    // QR CODE DEMONSTRATIVO
    // =====================================================

    function loadQrLibrary() {
        return new Promise((resolve, reject) => {

            if (window.QRCode) {
                resolve();
                return;
            }

            const existingScript = document.querySelector(
                'script[data-komorebi-qrcode]'
            );

            if (existingScript) {
                existingScript.addEventListener("load", resolve);
                existingScript.addEventListener("error", reject);
                return;
            }

            const script = document.createElement("script");

            script.src =
                "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";

            script.dataset.komorebiQrcode = "true";

            script.onload = resolve;

            script.onerror = () => {
                reject(
                    new Error("Não foi possível carregar o gerador de QR Code.")
                );
            };

            document.head.appendChild(script);
        });
    }

    async function generatePixQrCode() {
        if (!pixQrContainer) return;

        pixQrContainer.innerHTML = "";

        const message = document.createElement("p");
        message.textContent =
            "QR Code demonstrativo. Não representa uma cobrança Pix real.";

        pixQrContainer.appendChild(message);

        const qrElement = document.createElement("div");
        qrElement.className = "pix-qr-code";

        pixQrContainer.appendChild(qrElement);

        try {
            await loadQrLibrary();

            new QRCode(qrElement, {
                text: "KOMOREBI-DEMONSTRACAO-PIX-NAO-PAGAVEL",
                width: 180,
                height: 180,
                correctLevel: QRCode.CorrectLevel.M
            });

        } catch (error) {
            console.error("Erro ao gerar QR Code:", error);

            qrElement.textContent =
                "Não foi possível carregar o QR Code demonstrativo.";
        }
    }

    // =====================================================
    // ATUALIZAÇÃO DA FORMA DE PAGAMENTO
    // =====================================================

    function updatePaymentMethod() {
        const method = getSelectedPayment();

        hideFeedback();

        const isPix = method === "PIX";

        const isCredit = method === "CARTAO_CREDITO";

        const isDebit = method === "CARTAO_DEBITO";

        const isCard = isCredit || isDebit;

        setVisible(pixDetails, isPix);
        setVisible(cardDetails, isCard);
        setVisible(installmentField, isCredit);

        updateCardFields(isCard);

        if (cardInstallments) {
            cardInstallments.disabled = !isCredit;
            cardInstallments.required = isCredit;

            if (isDebit || isPix) {
                cardInstallments.value = "1";
            }
        }

        if (isPix) {
            generatePixQrCode();
        }

        const cardTitle = cardDetails?.querySelector("h2, h3");

        if (cardTitle && isCredit) {
            cardTitle.textContent = "Dados do cartão de crédito";
        }

        if (cardTitle && isDebit) {
            cardTitle.textContent = "Dados do cartão de débito";
        }
    }

    // =====================================================
    // MÁSCARAS DOS CAMPOS
    // =====================================================

    if (cardNumber) {
        cardNumber.addEventListener("input", () => {
            let value = cardNumber.value.replace(/\D/g, "");

            value = value.substring(0, 19);

            cardNumber.value = value.replace(
                /(\d{4})(?=\d)/g,
                "$1 "
            );
        });
    }

    if (cardExpiry) {
        cardExpiry.addEventListener("input", () => {
            let value = cardExpiry.value.replace(/\D/g, "");

            value = value.substring(0, 4);

            if (value.length >= 3) {
                value =
                    value.substring(0, 2) +
                    "/" +
                    value.substring(2);
            }

            cardExpiry.value = value;
        });
    }

    if (cardCvv) {
        cardCvv.addEventListener("input", () => {
            cardCvv.value = cardCvv.value
                .replace(/\D/g, "")
                .substring(0, 4);
        });
    }

    // =====================================================
    // VALIDAÇÃO DO CARTÃO
    // =====================================================

    function validateCard(method) {
        if (!cardHolder || !cardNumber || !cardExpiry || !cardCvv) {
            showFeedback(
                "Os campos do cartão não foram encontrados."
            );
            return false;
        }

        if (!cardHolder.value.trim()) {
            showFeedback("Informe o nome do titular do cartão.");
            cardHolder.focus();
            return false;
        }

        const number = cardNumber.value.replace(/\D/g, "");

        if (number.length < 13 || number.length > 19) {
            showFeedback("Informe um número de cartão válido para a simulação.");
            cardNumber.focus();
            return false;
        }

        const expiry = cardExpiry.value.trim();

        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
            showFeedback("Informe a validade no formato MM/AA.");
            cardExpiry.focus();
            return false;
        }

        const cvv = cardCvv.value.trim();

        if (!/^\d{3,4}$/.test(cvv)) {
            showFeedback("Informe um código de segurança válido.");
            cardCvv.focus();
            return false;
        }

        if (method === "CARTAO_CREDITO") {
            const installments = Number(cardInstallments?.value);

            if (
                !Number.isInteger(installments) ||
                installments < 1 ||
                installments > 12
            ) {
                showFeedback("Selecione uma quantidade de parcelas válida.");
                cardInstallments?.focus();
                return false;
            }
        }

        return true;
    }

    // =====================================================
    // ENVIO DO PEDIDO
    // =====================================================

    async function saveOrder(method) {

        const invalidItem = cart.find(item =>
            !Number.isInteger(item.id) || item.id <= 0
        );

        if (invalidItem) {
            throw new Error(
                "Um ou mais produtos não possuem um ID válido no banco de dados."
            );
        }

        const payload = {
            itens: cart.map(item => ({
                produtoId: item.id,
                quantidade: item.quantity
            })),

            formaPagamento: method
        };

        const response = await fetch("/pedidos", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "same-origin",

            body: JSON.stringify(payload)
        });

        const responseText = await response.text();

        let data = {};

        try {
            data = responseText ? JSON.parse(responseText) : {};
        } catch {
            data = {};
        }

        if (!response.ok) {
            throw new Error(
                data.message ||
                data.mensagem ||
                `Não foi possível registrar o pedido. Erro ${response.status}.`
            );
        }

        return data;
    }

    // =====================================================
    // ALTERAÇÃO DA FORMA DE PAGAMENTO
    // =====================================================

    document.querySelectorAll('input[name="pagamento"]').forEach(radio => {
        radio.addEventListener("change", updatePaymentMethod);
    });

    // =====================================================
    // VERIFICAÇÃO DO CARRINHO
    // =====================================================

    if (cart.length === 0) {
        showFeedback(
            "Seu carrinho está vazio. Volte ao cardápio e adicione produtos."
        );

        if (submitButton) {
            submitButton.disabled = true;
        }

        paymentForm?.querySelectorAll("input, select").forEach(field => {
            field.disabled = true;
        });

        renderSummary();
        return;
    }

    renderSummary();
    updatePaymentMethod();

    // =====================================================
    // FINALIZAÇÃO DO PAGAMENTO SIMULADO
    // =====================================================

    paymentForm?.addEventListener("submit", async event => {

        event.preventDefault();

        hideFeedback();

        const method = getSelectedPayment();

        if (!method) {
            showFeedback("Selecione uma forma de pagamento.");
            return;
        }

        if (
            method !== "PIX" &&
            method !== "CARTAO_CREDITO" &&
            method !== "CARTAO_DEBITO"
        ) {
            showFeedback("Forma de pagamento inválida.");
            return;
        }

        if (
            method === "CARTAO_CREDITO" ||
            method === "CARTAO_DEBITO"
        ) {
            if (!validateCard(method)) {
                return;
            }
        }

        const originalButtonText = submitButton?.textContent;

        try {
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Processando pedido...";
            }

            const order = await saveOrder(method);

            const finalOrder = {
                pedido: order,
                itens: cart,
                formaPagamento: method,
                data: new Date().toISOString(),
                total: cart.reduce(
                    (total, item) =>
                        total + item.price * item.quantity,
                    DELIVERY_FEE
                ),
                status: "SIMULADO"
            };

            localStorage.setItem(
                FINAL_ORDER_KEY,
                JSON.stringify(finalOrder)
            );

            localStorage.setItem(
                PAYMENT_KEY,
                JSON.stringify({
                    formaPagamento: method,
                    status: "SIMULADO"
                })
            );

            localStorage.removeItem(CART_KEY);

            cart = [];

            renderSummary();

            showFeedback(
                "Pedido registrado com sucesso! Pagamento realizado apenas em modo de demonstração.",
                "success"
            );

            paymentForm.reset();

            updatePaymentMethod();

            updateCardFields(false);

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Pedido registrado!";
            }

        } catch (error) {
            console.error("Erro ao finalizar pedido:", error);

            showFeedback(
                error.message ||
                "Ocorreu um erro ao registrar seu pedido."
            );

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent =
                    originalButtonText || "Finalizar pedido";
            }
        }
    });

});
