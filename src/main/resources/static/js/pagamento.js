
document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ANO ATUAL
       ===================================================== */

    document.querySelectorAll("[data-current-year]").forEach((item) => {
        item.textContent = new Date().getFullYear();
    });


    /* =====================================================
       CONFIGURAÇÕES
       ===================================================== */

    const CART_KEY = "komorebi_pedido";
    const PAYMENT_KEY = "komorebi_pagamento";
    const FINAL_ORDER_KEY = "komorebi_pedido_final";

    // Taxa de entrega fixa
    const DELIVERY_FEE = 10;

    const paymentForm = document.querySelector("#payment-form");
    const paymentOptions = document.querySelectorAll('input[name="pagamento"]');

    const pixDetails = document.querySelector("#pix-details");
    const cardDetails = document.querySelector("#card-details");

    const cardTitle = document.querySelector("#card-details-title");
    const cardDescription = document.querySelector("#card-details-description");

    const cardHolder = document.querySelector("#card-holder");
    const cardNumber = document.querySelector("#card-number");
    const cardExpiry = document.querySelector("#card-expiry");
    const cardCvv = document.querySelector("#card-cvv");

    const installmentField = document.querySelector("#installment-field");
    const installmentsSelect = document.querySelector("#card-installments");

    const itemsContainer = document.querySelector("#payment-items");
    const subtotalElement = document.querySelector("#payment-subtotal");
    const deliveryElement = document.querySelector("#payment-delivery");
    const totalElement = document.querySelector("#payment-total");

    const feedback = document.querySelector("#payment-feedback");


    /* =====================================================
       FORMATAÇÃO DE MOEDA
       ===================================================== */

    function formatCurrency(value) {
        return Number(value).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }


    /* =====================================================
       RECUPERAR CARRINHO
       ===================================================== */

    function getCart() {
        try {
            const savedCart = localStorage.getItem(CART_KEY);

            if (!savedCart) {
                return [];
            }

            const cart = JSON.parse(savedCart);

            if (!Array.isArray(cart)) {
                return [];
            }

            return cart
                .filter((item) => {
                    return item &&
                        typeof item.name === "string" &&
                        item.name.trim() !== "" &&
                        Number.isFinite(Number(item.price)) &&
                        Number(item.price) >= 0;
                })
                .map((item) => ({
                    name: item.name,
                    price: Number(item.price),
                    quantity: Math.max(1, parseInt(item.quantity, 10) || 1)
                }));

        } catch (error) {
            console.error("Erro ao recuperar pedido:", error);
            return [];
        }
    }


    /* =====================================================
       CALCULAR SUBTOTAL E TOTAL
       ===================================================== */

    function calculateSubtotal(cart) {
        return cart.reduce((total, item) => {
            return total + item.price * item.quantity;
        }, 0);
    }

    function calculateTotal(subtotal) {
        return subtotal + DELIVERY_FEE;
    }


    /* =====================================================
       EXIBIR PRODUTOS
       ===================================================== */

    function renderItems(cart) {
        if (!itemsContainer) return;

        itemsContainer.replaceChildren();

        if (cart.length === 0) {
            const message = document.createElement("p");
            message.textContent = "Nenhum produto foi selecionado.";
            itemsContainer.appendChild(message);
            return;
        }

        cart.forEach((item) => {
            const row = document.createElement("div");
            row.className = "summary-row";

            const name = document.createElement("span");
            name.textContent = `${item.name} (${item.quantity}x)`;

            const price = document.createElement("strong");
            price.textContent = formatCurrency(item.price * item.quantity);

            row.appendChild(name);
            row.appendChild(price);

            itemsContainer.appendChild(row);
        });
    }


    /* =====================================================
       ATUALIZAR RESUMO
       ===================================================== */

    function updateSummary() {
        const cart = getCart();
        const subtotal = calculateSubtotal(cart);
        const total = cart.length > 0 ? calculateTotal(subtotal) : 0;

        renderItems(cart);

        if (subtotalElement) {
            subtotalElement.textContent = formatCurrency(subtotal);
        }

        if (deliveryElement) {
            deliveryElement.textContent = formatCurrency(
                cart.length > 0 ? DELIVERY_FEE : 0
            );
        }

        if (totalElement) {
            totalElement.textContent = formatCurrency(total);
        }

        return cart;
    }


    /* =====================================================
       GERAR QR CODE DEMONSTRATIVO
       ===================================================== */

    function generatePixQRCode() {
        if (!pixDetails) return;

        const cart = getCart();

        if (cart.length === 0) {
            return;
        }

        const subtotal = calculateSubtotal(cart);
        const total = calculateTotal(subtotal);

        // Conteúdo demonstrativo, não é uma cobrança Pix real.
        const demoPayload = [
            "KOMOREBI-DEMONSTRACAO",
            `VALOR=${total.toFixed(2)}`,
            `ITENS=${cart.reduce((quantity, item) => quantity + item.quantity, 0)}`,
            `ENTREGA=${DELIVERY_FEE.toFixed(2)}`
        ].join("|");

        let qrContainer = document.querySelector("#pix-qr-container");

        if (!qrContainer) {
            qrContainer = document.createElement("div");
            qrContainer.id = "pix-qr-container";
            qrContainer.className = "pix-qr-container";

            pixDetails.appendChild(qrContainer);
        }

        qrContainer.replaceChildren();

        const heading = document.createElement("h4");
        heading.className = "pix-qr-title";
        heading.textContent = "Seu QR Code demonstrativo";

        const description = document.createElement("p");
        description.className = "pix-qr-description";
        description.textContent =
            "O código abaixo representa uma simulação de pagamento. " +
            "Não é possível realizar uma transferência com ele.";

        const image = document.createElement("img");
        image.className = "pix-qr-image";
        image.alt = "QR Code demonstrativo do pedido Komorebi";
        image.width = 220;
        image.height = 220;
        image.loading = "lazy";
        image.referrerPolicy = "no-referrer";

        const qrUrl =
            "https://api.qrserver.com/v1/create-qr-code/" +
            "?size=220x220&data=" +
            encodeURIComponent(demoPayload);

        image.src = qrUrl;

        image.addEventListener("error", () => {
            image.remove();

            const errorMessage = document.createElement("p");
            errorMessage.className = "pix-qr-error";
            errorMessage.textContent =
                "Não foi possível carregar o QR Code. Verifique sua conexão.";

            qrContainer.appendChild(errorMessage);
        });

        const amount = document.createElement("strong");
        amount.className = "pix-qr-amount";
        amount.textContent = `Total: ${formatCurrency(total)}`;

        qrContainer.appendChild(heading);
        qrContainer.appendChild(description);
        qrContainer.appendChild(image);
        qrContainer.appendChild(amount);
    }


    /* =====================================================
       HABILITAR OU DESABILITAR CAMPOS DO CARTÃO
       ===================================================== */

    function setCardFieldsEnabled(enabled) {
        const fields = [
            cardHolder,
            cardNumber,
            cardExpiry,
            cardCvv
        ];

        fields.forEach((field) => {
            if (!field) return;

            field.disabled = !enabled;
            field.required = enabled;
        });
    }


    /* =====================================================
       ATUALIZAR FORMA DE PAGAMENTO
       ===================================================== */

    function updatePaymentDetails() {
        const selected = document.querySelector(
            'input[name="pagamento"]:checked'
        );

        const method = selected ? selected.value : "";

        const isPix = method === "PIX";
        const isCredit = method === "CARTAO_CREDITO";
        const isDebit = method === "CARTAO_DEBITO";
        const isCard = isCredit || isDebit;

        if (pixDetails) {
            pixDetails.hidden = !isPix;
        }

        if (cardDetails) {
            cardDetails.hidden = !isCard;
        }

        setCardFieldsEnabled(isCard);

        // Parcelamento aparece exclusivamente no crédito.
        if (installmentField) {
            installmentField.hidden = !isCredit;
        }

        if (installmentsSelect) {
            installmentsSelect.disabled = !isCredit;
            installmentsSelect.required = isCredit;

            if (!isCredit) {
                installmentsSelect.value = "1";
            }
        }

        if (isCredit) {
            if (cardTitle) {
                cardTitle.textContent = "Dados do cartão de crédito";
            }

            if (cardDescription) {
                cardDescription.textContent =
                    "Preencha os dados fictícios e escolha a quantidade de parcelas.";
            }

        } else if (isDebit) {
            if (cardTitle) {
                cardTitle.textContent = "Dados do cartão de débito";
            }

            if (cardDescription) {
                cardDescription.textContent =
                    "Preencha os dados fictícios. O pagamento no débito é sempre à vista.";
            }
        }

        // Gera o QR Code quando Pix é selecionado.
        if (isPix) {
            generatePixQRCode();
        }

        if (feedback) {
            feedback.hidden = true;
        }
    }


    /* =====================================================
       FORMATAÇÃO DOS CAMPOS
       ===================================================== */

    if (cardNumber) {
        cardNumber.addEventListener("input", () => {
            let value = cardNumber.value
                .replace(/\D/g, "")
                .slice(0, 16);

            value = value.replace(/(\d{4})(?=\d)/g, "$1 ");

            cardNumber.value = value;
        });
    }

    if (cardExpiry) {
        cardExpiry.addEventListener("input", () => {
            let value = cardExpiry.value
                .replace(/\D/g, "")
                .slice(0, 4);

            if (value.length >= 3) {
                value = value.slice(0, 2) + "/" + value.slice(2);
            }

            cardExpiry.value = value;
        });
    }

    if (cardCvv) {
        cardCvv.addEventListener("input", () => {
            cardCvv.value = cardCvv.value
                .replace(/\D/g, "")
                .slice(0, 4);
        });
    }


    /* =====================================================
       VALIDAR VALIDADE DO CARTÃO
       ===================================================== */

    function validateExpiry() {
        if (!cardExpiry) return false;

        const value = cardExpiry.value.trim();

        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) {
            return false;
        }

        const [month, year] = value.split("/").map(Number);

        const now = new Date();
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear() % 100;

        if (year < currentYear) {
            return false;
        }

        if (year === currentYear && month < currentMonth) {
            return false;
        }

        return true;
    }


    /* =====================================================
       VALIDAR DADOS FICTÍCIOS DO CARTÃO
       ===================================================== */

    function validateCard() {
        if (!cardHolder || !cardNumber || !cardExpiry || !cardCvv) {
            showFeedback("Não foi possível localizar os campos do cartão.");
            return false;
        }

        const holder = cardHolder.value.trim();
        const number = cardNumber.value.replace(/\D/g, "");
        const cvv = cardCvv.value.trim();

        if (holder.length < 3) {
            showFeedback("Informe o nome fictício do titular do cartão.");
            cardHolder.focus();
            return false;
        }

        if (number.length < 13 || number.length > 16) {
            showFeedback("Confira o número fictício do cartão.");
            cardNumber.focus();
            return false;
        }

        if (!validateExpiry()) {
            showFeedback("Informe uma validade correta para a simulação.");
            cardExpiry.focus();
            return false;
        }

        if (!/^\d{3,4}$/.test(cvv)) {
            showFeedback("Confira o código de segurança fictício.");
            cardCvv.focus();
            return false;
        }

        return true;
    }


    /* =====================================================
       NOME DA FORMA DE PAGAMENTO
       ===================================================== */

    function getPaymentName(value) {
        const methods = {
            PIX: "Pix",
            CARTAO_CREDITO: "Cartão de crédito",
            CARTAO_DEBITO: "Cartão de débito"
        };

        return methods[value] || "Não informado";
    }


    /* =====================================================
       SELECIONAR FORMA DE PAGAMENTO
       ===================================================== */

    paymentOptions.forEach((option) => {
        option.addEventListener("change", () => {
            updatePaymentDetails();

            try {
                localStorage.setItem(PAYMENT_KEY, option.value);
            } catch (error) {
                console.error("Erro ao salvar forma de pagamento:", error);
            }
        });
    });


    /* =====================================================
       RECUPERAR FORMA DE PAGAMENTO
       ===================================================== */

    function restorePaymentMethod() {
        try {
            const savedPayment = localStorage.getItem(PAYMENT_KEY);

            if (!savedPayment) {
                return;
            }

            const option = Array.from(paymentOptions).find(
                (item) => item.value === savedPayment
            );

            if (option) {
                option.checked = true;
                updatePaymentDetails();
            }

        } catch (error) {
            console.error("Erro ao recuperar forma de pagamento:", error);
        }
    }


    /* =====================================================
       VALIDAR FORMA DE PAGAMENTO
       ===================================================== */

    function validatePayment() {
        const selected = document.querySelector(
            'input[name="pagamento"]:checked'
        );

        if (!selected) {
            showFeedback("Selecione uma forma de pagamento.");
            return false;
        }

        const validMethods = [
            "PIX",
            "CARTAO_CREDITO",
            "CARTAO_DEBITO"
        ];

        if (!validMethods.includes(selected.value)) {
            showFeedback("Forma de pagamento inválida.");
            return false;
        }

        if (
            selected.value === "CARTAO_CREDITO" ||
            selected.value === "CARTAO_DEBITO"
        ) {
            return validateCard();
        }

        return true;
    }


    /* =====================================================
       FEEDBACK
       ===================================================== */

    function showFeedback(message) {
        if (!feedback) return;

        feedback.textContent = message;
        feedback.hidden = false;

        feedback.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }


    /* =====================================================
       CONFIRMAR PEDIDO
       ===================================================== */

    if (paymentForm) {
        paymentForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const cart = getCart();

            if (cart.length === 0) {
                showFeedback(
                    "Seu pedido está vazio. Volte ao delivery e adicione produtos."
                );
                return;
            }

            if (!validatePayment()) {
                return;
            }

            const selected = document.querySelector(
                'input[name="pagamento"]:checked'
            );

            const subtotal = calculateSubtotal(cart);
            const deliveryFee = DELIVERY_FEE;
            const total = calculateTotal(subtotal);

            const orderData = {
                products: cart,
                subtotal: subtotal,
                deliveryFee: deliveryFee,
                total: total,
                paymentMethod: selected.value,
                paymentName: getPaymentName(selected.value),
                installments: selected.value === "CARTAO_CREDITO"
                    ? Number(installmentsSelect.value)
                    : 1,
                status: "AGUARDANDO_PAGAMENTO"
            };

            try {
                localStorage.setItem(PAYMENT_KEY, selected.value);

                // Não salvar número, validade ou CVV do cartão.
                localStorage.setItem(
                    FINAL_ORDER_KEY,
                    JSON.stringify(orderData)
                );

            } catch (error) {
                console.error("Erro ao salvar pedido:", error);
                showFeedback("Não foi possível salvar seu pedido.");
                return;
            }

            switch (selected.value) {
                case "PIX":
                    generatePixQRCode();

                    showFeedback(
                        "QR Code demonstrativo gerado! " +
                        "Esta simulação não realiza transferências Pix reais."
                    );
                    break;

                case "CARTAO_CREDITO": {
                    const parcelas = Number(installmentsSelect.value);

                    showFeedback(
                        `Cartão de crédito selecionado! ` +
                        `Simulação em ${parcelas}x. ` +
                        `O processamento dependerá de uma integração segura.`
                    );
                    break;
                }

                case "CARTAO_DEBITO":
                    showFeedback(
                        "Cartão de débito selecionado! " +
                        "Pagamento à vista registrado na simulação. " +
                        "O processamento dependerá de uma integração segura."
                    );
                    break;
            }

            // Limpa os campos após a confirmação.
            if (
                selected.value === "CARTAO_CREDITO" ||
                selected.value === "CARTAO_DEBITO"
            ) {
                [cardHolder, cardNumber, cardExpiry, cardCvv].forEach((field) => {
                    if (field) {
                        field.value = "";
                    }
                });
            }
        });
    }


    /* =====================================================
       INICIALIZAÇÃO
       ===================================================== */

    setCardFieldsEnabled(false);

    updateSummary();
    restorePaymentMethod();

});
