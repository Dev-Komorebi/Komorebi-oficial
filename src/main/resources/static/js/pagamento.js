
/* =========================================================
   KOMOREBI - PAGAMENTO
   Sistema demonstrativo para projeto acadêmico
   Integração com Spring Boot e MySQL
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

    const submitButton = paymentForm?.querySelector(".btn-payment");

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
        if (!paymentFeedback) {
            alert(message);
            return;
        }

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
            }));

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

        paymentItems.replaceChildren();

        let subtotal = 0;

        if (cart.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.textContent = "Seu carrinho está vazio.";
            paymentItems.appendChild(emptyMessage);
        }

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;

            const row = document.createElement("div");
            row.className = "payment-item";

            const name = document.createElement("span");
            name.textContent = `${item.quantity}x ${item.name}`;

            const price = document.createElement("span");
            price.textContent = formatCurrency(itemTotal);

            row.appendChild(name);
            row.appendChild(price);

            paymentItems.appendChild(row);
        });

        const delivery = cart.length > 0 ? DELIVERY_FEE : 0;
        const total = subtotal + delivery;

        if (paymentSubtotal) {
            paymentSubtotal.textContent = formatCurrency(subtotal);
        }

        if (paymentDelivery) {
            paymentDelivery.textContent = formatCurrency(delivery);
        }

        if (paymentTotal) {
            paymentTotal.textContent = formatCurrency(total);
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
                existingScript.addEventListener("load", resolve, { once: true });
                existingScript.addEventListener("error", reject, { once: true });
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

        pixQrContainer.replaceChildren();

        const message = document.createElement("p");

        message.textContent =
            "QR Code demonstrativo. Não representa uma cobrança Pix real.";

        pixQrContainer.appendChild(message);

        const qrElement = document.createElement("div");
        qrElement.className = "pix-qr-code";

        pixQrContainer.appendChild(qrElement);

        try {
            await loadQrLibrary();

            new window.QRCode(qrElement, {
                text: "KOMOREBI-DEMONSTRACAO-PIX-NAO-PAGAVEL",
                width: 180,
                height: 180,
                correctLevel: window.QRCode.CorrectLevel.M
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

            if (!isCredit) {
                cardInstallments.value = "1";
            }
        }

        const cardTitle = document.getElementById("card-details-title");

        if (cardTitle && isCredit) {
            cardTitle.textContent = "Dados do cartão de crédito";
        }

        if (cardTitle && isDebit) {
            cardTitle.textContent = "Dados do cartão de débito";
        }

        if (isPix) {
            generatePixQrCode();
        }
    }

    // =====================================================
    // MÁSCARAS DOS CAMPOS
    // =====================================================

    if (cardNumber) {
        cardNumber.addEventListener("input", () => {
            let value = cardNumber.value.replace(/\D/g, "");

            value = value.substring(0, 16);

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
    // VALIDAÇÃO DOS CAMPOS DO CARTÃO
    // =====================================================

    function validateCard(method) {
        if (!cardHolder || !cardNumber || !cardExpiry || !cardCvv) {
            showFeedback("Os campos do cartão não foram encontrados.");
            return false;
        }

        if (!cardHolder.value.trim()) {
            showFeedback("Informe o nome fictício do titular.");
            cardHolder.focus();
            return false;
        }

        const number = cardNumber.value.replace(/\D/g, "");

        if (number.length < 13 || number.length > 16) {
            showFeedback("Informe um número fictício de cartão válido.");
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
            showFeedback("Informe um código de segurança fictício válido.");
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

        paymentForm?.querySelectorAll(
            'input:not([type="hidden"]), select'
        ).forEach(field => {
            field.disabled = true;
        });

        renderSummary();
        return;
    }

    renderSummary();
    updatePaymentMethod();

    // =====================================================
    // ENVIO DO PEDIDO AO SPRING BOOT
    // =====================================================

    paymentForm?.addEventListener("submit", async event => {

        event.preventDefault();
        event.stopPropagation();

        hideFeedback();

        const method = getSelectedPayment();

        if (!method) {
            showFeedback("Selecione uma forma de pagamento.");
            return;
        }

        if (!["PIX", "CARTAO_CREDITO", "CARTAO_DEBITO"].includes(method)) {
            showFeedback("Forma de pagamento inválida.");
            return;
        }

        if (cart.length === 0) {
            showFeedback("Seu carrinho está vazio.");
            return;
        }

        // Valida os IDs, preços e quantidades do carrinho.
        const cartValid = cart.every(item =>
            Number.isInteger(item.id) &&
            item.id > 0 &&
            Number.isFinite(item.price) &&
            item.price >= 0 &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0
        );

        if (!cartValid) {
            console.error("Carrinho inválido:", cart);

            showFeedback(
                "Há produtos com ID, preço ou quantidade inválidos. Volte ao cardápio e adicione os produtos novamente."
            );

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

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Registrando pedido...";
        }

        try {
            // TOKEN CSRF DO SPRING SECURITY
            const csrfToken = document.querySelector(
                'meta[name="_csrf"]'
            )?.content;

            const csrfHeader = document.querySelector(
                'meta[name="_csrf_header"]'
            )?.content;

            const headers = {
                "Content-Type": "application/json"
            };

            if (csrfToken && csrfHeader) {
                headers[csrfHeader] = csrfToken;
            }

            // Dados enviados ao Java.
            // Os preços e o total são calculados no servidor.
            const pedidoRequest = {
                itens: cart.map(item => ({
                    produtoId: item.id,
                    quantidade: item.quantity
                })),

                formaPagamento: method
            };

            console.log("Enviando pedido:", pedidoRequest);

            const response = await fetch("/pedidos", {
                method: "POST",
                headers: headers,
                credentials: "same-origin",
                body: JSON.stringify(pedidoRequest)
            });

            const responseText = await response.text();

            let dados;

            try {
                dados = JSON.parse(responseText);
            } catch {
                throw new Error(
                    "O servidor não retornou JSON. Verifique sua sessão de login e o terminal do IntelliJ."
                );
            }

            if (!response.ok) {
                throw new Error(
                    dados.erro ||
                    dados.message ||
                    `Erro ao registrar pedido. Código HTTP: ${response.status}`
                );
            }

            if (!dados.pedidoId) {
                throw new Error(
                    "O servidor não retornou o número do pedido."
                );
            }

            // CONFIRMAÇÃO RETORNADA PELO BANCO
            const dataConclusao = new Date().toISOString();

            const finalOrder = {
                pedidoId: dados.pedidoId,
                formaPagamento: method,
                status: dados.status,
                total: Number(dados.total),
                data: dataConclusao
            };

            // Salva somente informações da confirmação.
            // Nenhum dado de cartão é armazenado.
            try {
                localStorage.setItem(
                    FINAL_ORDER_KEY,
                    JSON.stringify(finalOrder)
                );

                localStorage.setItem(
                    PAYMENT_KEY,
                    JSON.stringify({
                        pedidoId: dados.pedidoId,
                        formaPagamento: method,
                        status: dados.status,
                        data: dataConclusao
                    })
                );

                localStorage.removeItem(CART_KEY);

            } catch (storageError) {
                console.error(
                    "Erro ao atualizar o armazenamento local:",
                    storageError
                );
            }

            cart = [];

            renderSummary();

            paymentForm.reset();
            updatePaymentMethod();
            updateCardFields(false);

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Pedido registrado!";
            }

            showFeedback(
                `Pedido #${dados.pedidoId} registrado! Total: ${formatCurrency(dados.total)}. Status: ${dados.status}.`,
                "success"
            );

            console.log("Pedido registrado no banco:", dados);

        } catch (error) {
            console.error("Erro ao registrar pedido:", error);

            showFeedback(
                error.message ||
                "Não foi possível registrar o pedido. Tente novamente."
            );

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Confirmar forma de pagamento";
            }
        }
    });

});
