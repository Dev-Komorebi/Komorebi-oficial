
document.addEventListener("DOMContentLoaded", () => {

  /* =====================================================
     ANO ATUAL
     ===================================================== */

  document.querySelectorAll("[data-current-year]").forEach((item) => {
    item.textContent = new Date().getFullYear();
  });


  /* =====================================================
     CONFIGURAÇÃO DO CARRINHO
     ===================================================== */

  const STORAGE_KEY = "komorebi_pedido";

  const cartCount = document.querySelector("#cart-count");
  const orderItems = document.querySelector("#order-items");
  const cartTotal = document.querySelector("#cart-total");
  const checkoutButton = document.querySelector("#checkout-button");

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
      const savedCart = localStorage.getItem(STORAGE_KEY);
      const parsedCart = savedCart ? JSON.parse(savedCart) : [];

      if (!Array.isArray(parsedCart)) {
        return [];
      }

      return parsedCart
          .filter((item) =>
              item &&
              typeof item.name === "string" &&
              Number.isFinite(Number(item.price)) &&
              Number(item.price) >= 0
          )
          .map((item) => ({
            name: item.name,
            price: Number(item.price),
            quantity: Math.max(1, Math.floor(Number(item.quantity) || 1))
          }));

    } catch (error) {
      console.error("Erro ao recuperar o pedido:", error);
      return [];
    }
  }


  /* =====================================================
     SALVAR CARRINHO
     ===================================================== */

  function saveCart(cart) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
      return true;

    } catch (error) {
      console.error("Erro ao salvar o pedido:", error);
      alert("Não foi possível salvar seu pedido neste navegador.");
      return false;
    }
  }


  /* =====================================================
     CALCULAR VALORES
     ===================================================== */

  function calculateSubtotal(cart) {
    return cart.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  }

  function calculateItemCount(cart) {
    return cart.reduce((total, item) => {
      return total + item.quantity;
    }, 0);
  }


  /* =====================================================
     RENDERIZAR CARRINHO
     ===================================================== */

  function renderCart() {
    if (!orderItems || !cartCount || !cartTotal) {
      return;
    }

    const cart = getCart();

    orderItems.replaceChildren();

    const totalItems = calculateItemCount(cart);
    const subtotal = calculateSubtotal(cart);

    cartCount.textContent = totalItems;
    cartTotal.textContent = formatCurrency(subtotal);

    /* CARRINHO VAZIO */

    if (cart.length === 0) {
      const emptyMessage = document.createElement("p");

      emptyMessage.className = "cart-empty";
      emptyMessage.textContent =
          "Seu carrinho está vazio. Escolha seus pratos favoritos!";

      orderItems.appendChild(emptyMessage);

    } else {

      cart.forEach((item, index) => {

        const itemContainer = document.createElement("div");
        itemContainer.className = "cart-item";

        /* INFORMAÇÕES DO PRODUTO */

        const itemInfo = document.createElement("div");
        itemInfo.className = "cart-item-info";

        const itemName = document.createElement("strong");
        itemName.className = "cart-item-name";
        itemName.textContent = item.name;

        const itemPrice = document.createElement("span");
        itemPrice.className = "cart-item-price";
        itemPrice.textContent = formatCurrency(item.price);

        itemInfo.appendChild(itemName);
        itemInfo.appendChild(itemPrice);


        /* CONTROLES DE QUANTIDADE */

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";

        const quantityControls = document.createElement("div");
        quantityControls.className = "quantity-controls";

        const decreaseButton = document.createElement("button");
        decreaseButton.type = "button";
        decreaseButton.className = "quantity-button";
        decreaseButton.textContent = "−";
        decreaseButton.dataset.action = "decrease";
        decreaseButton.dataset.index = index;
        decreaseButton.setAttribute(
            "aria-label",
            "Diminuir quantidade de " + item.name
        );

        const quantity = document.createElement("span");
        quantity.className = "cart-item-quantity";
        quantity.textContent = item.quantity;

        const increaseButton = document.createElement("button");
        increaseButton.type = "button";
        increaseButton.className = "quantity-button";
        increaseButton.textContent = "+";
        increaseButton.dataset.action = "increase";
        increaseButton.dataset.index = index;
        increaseButton.setAttribute(
            "aria-label",
            "Aumentar quantidade de " + item.name
        );

        quantityControls.appendChild(decreaseButton);
        quantityControls.appendChild(quantity);
        quantityControls.appendChild(increaseButton);


        /* REMOVER PRODUTO */

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-item";
        removeButton.textContent = "Remover";
        removeButton.dataset.action = "remove";
        removeButton.dataset.index = index;

        controls.appendChild(quantityControls);
        controls.appendChild(removeButton);


        /* SUBTOTAL DO PRODUTO */

        const itemSubtotal = document.createElement("strong");
        itemSubtotal.className = "cart-item-subtotal";
        itemSubtotal.textContent = formatCurrency(
            item.price * item.quantity
        );

        itemContainer.appendChild(itemInfo);
        itemContainer.appendChild(controls);
        itemContainer.appendChild(itemSubtotal);

        orderItems.appendChild(itemContainer);

      });

    }


    /* BOTÃO DE FINALIZAÇÃO */

    if (checkoutButton) {
      checkoutButton.setAttribute(
          "aria-disabled",
          cart.length === 0 ? "true" : "false"
      );

      checkoutButton.classList.toggle(
          "disabled",
          cart.length === 0
      );
    }

  }


  /* =====================================================
     ADICIONAR PRODUTOS
     ===================================================== */

  document.querySelectorAll(".add-item").forEach((button) => {

    button.addEventListener("click", () => {

      const product = button.closest(".product-item");

      if (!product) {
        return;
      }

      const name = product.dataset.product;
      const price = Number(product.dataset.price);

      if (
          !name ||
          !Number.isFinite(price) ||
          price < 0
      ) {
        alert("Não foi possível adicionar este produto.");
        return;
      }

      const cart = getCart();

      const existingItem = cart.find((item) =>
          item.name === name && item.price === price
      );

      if (existingItem) {
        existingItem.quantity += 1;

      } else {
        cart.push({
          name: name,
          price: price,
          quantity: 1
        });
      }

      if (!saveCart(cart)) {
        return;
      }

      renderCart();

      /* FEEDBACK VISUAL */

      button.classList.add("added");
      button.textContent = "✓";

      setTimeout(() => {
        button.classList.remove("added");
        button.textContent = "+";
      }, 600);

    });

  });


  /* =====================================================
     ALTERAR QUANTIDADE E REMOVER PRODUTOS
     ===================================================== */

  if (orderItems) {

    orderItems.addEventListener("click", (event) => {

      const button = event.target.closest("button[data-action]");

      if (!button) {
        return;
      }

      const index = Number(button.dataset.index);
      const action = button.dataset.action;

      const cart = getCart();

      if (
          !Number.isInteger(index) ||
          index < 0 ||
          index >= cart.length
      ) {
        return;
      }

      if (action === "increase") {

        cart[index].quantity += 1;

      } else if (action === "decrease") {

        cart[index].quantity -= 1;

        if (cart[index].quantity <= 0) {
          cart.splice(index, 1);
        }

      } else if (action === "remove") {

        cart.splice(index, 1);

      } else {
        return;
      }

      if (saveCart(cart)) {
        renderCart();
      }

    });

  }


  /* =====================================================
     BUSCA DE PRODUTOS
     ===================================================== */

  const searchInput = document.querySelector("#product-search");
  const products = document.querySelectorAll(".product-item");
  const sections = document.querySelectorAll(".product-section");

  if (searchInput) {

    searchInput.addEventListener("input", () => {

      const search = searchInput.value
          .trim()
          .toLocaleLowerCase("pt-BR");

      products.forEach((product) => {

        const name = product.dataset.product || "";

        const description =
            product.querySelector("p")?.textContent || "";

        const content = (name + " " + description)
            .toLocaleLowerCase("pt-BR");

        product.hidden = !content.includes(search);

      });


      /* ESCONDER CATEGORIAS SEM RESULTADOS */

      sections.forEach((section) => {

        const visibleProducts = section.querySelectorAll(
            ".product-item:not([hidden])"
        );

        section.hidden = visibleProducts.length === 0;

      });

    });

  }


  /* =====================================================
     NAVEGAÇÃO ENTRE CATEGORIAS
     ===================================================== */

  const categoryLinks = document.querySelectorAll(".category-tabs a");

  categoryLinks.forEach((link) => {

    link.addEventListener("click", () => {

      categoryLinks.forEach((item) => {
        item.classList.remove("active");
      });

      link.classList.add("active");

    });

  });


  /* =====================================================
     IR PARA PAGAMENTO
     ===================================================== */

  if (checkoutButton) {

    checkoutButton.addEventListener("click", (event) => {

      const cart = getCart();

      if (cart.length === 0) {
        event.preventDefault();

        alert("Adicione pelo menos um produto antes de continuar.");
      }

    });

  }


  /* =====================================================
     INICIALIZAÇÃO
     ===================================================== */

  renderCart();

});
