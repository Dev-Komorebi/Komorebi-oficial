
document.addEventListener("DOMContentLoaded", () => {

  /* =====================================================
     ANO ATUAL
     ===================================================== */

  document.querySelectorAll("[data-current-year]").forEach(item => {
    item.textContent = new Date().getFullYear();
  });


  /* =====================================================
     CONFIGURAÇÕES
     ===================================================== */

  const STORAGE_KEY = "komorebi_pedido";

  const cartCount = document.querySelector("#cart-count");
  const orderItems = document.querySelector("#order-items");
  const cartTotal = document.querySelector("#cart-total");
  const checkoutButton = document.querySelector("#checkout-button");

  const searchInput = document.querySelector("#product-search");

  const products = document.querySelectorAll(".product-item");
  const sections = document.querySelectorAll(".product-section");


  /* =====================================================
     FORMATAÇÃO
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
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];

      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.filter(item =>
          item &&
          Number.isInteger(Number(item.id)) &&
          Number(item.id) > 0 &&
          typeof item.name === "string" &&
          Number.isFinite(Number(item.price)) &&
          Number(item.price) >= 0 &&
          Number.isInteger(Number(item.quantity)) &&
          Number(item.quantity) > 0
      ).map(item => ({
        id: Number(item.id),
        name: item.name,
        price: Number(item.price),
        quantity: Number(item.quantity)
      }));

    } catch (error) {
      console.error("Erro ao recuperar carrinho:", error);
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
      console.error("Erro ao salvar carrinho:", error);
      alert("Não foi possível salvar seu pedido.");
      return false;
    }
  }


  /* =====================================================
     CÁLCULOS
     ===================================================== */

  function calculateSubtotal(cart) {
    return cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );
  }

  function calculateItemCount(cart) {
    return cart.reduce(
        (total, item) => total + item.quantity,
        0
    );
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

    cartCount.textContent = calculateItemCount(cart);

    cartTotal.textContent = formatCurrency(
        calculateSubtotal(cart)
    );

    if (cart.length === 0) {

      const empty = document.createElement("p");

      empty.className = "cart-empty";
      empty.textContent =
          "Seu carrinho está vazio. Escolha seus pratos favoritos!";

      orderItems.appendChild(empty);

    } else {

      cart.forEach((item, index) => {

        const container = document.createElement("div");
        container.className = "cart-item";

        const info = document.createElement("div");
        info.className = "cart-item-info";

        const name = document.createElement("strong");
        name.className = "cart-item-name";
        name.textContent = item.name;

        const price = document.createElement("span");
        price.className = "cart-item-price";
        price.textContent = formatCurrency(item.price);

        info.append(name, price);

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";

        const quantityControls = document.createElement("div");
        quantityControls.className = "quantity-controls";

        const decrease = document.createElement("button");
        decrease.type = "button";
        decrease.className = "quantity-button";
        decrease.textContent = "−";
        decrease.dataset.action = "decrease";
        decrease.dataset.index = index;

        const quantity = document.createElement("span");
        quantity.className = "cart-item-quantity";
        quantity.textContent = item.quantity;

        const increase = document.createElement("button");
        increase.type = "button";
        increase.className = "quantity-button";
        increase.textContent = "+";
        increase.dataset.action = "increase";
        increase.dataset.index = index;

        quantityControls.append(
            decrease,
            quantity,
            increase
        );

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "remove-item";
        remove.textContent = "Remover";
        remove.dataset.action = "remove";
        remove.dataset.index = index;

        controls.append(quantityControls, remove);

        const subtotal = document.createElement("strong");
        subtotal.className = "cart-item-subtotal";

        subtotal.textContent = formatCurrency(
            item.price * item.quantity
        );

        container.append(info, controls, subtotal);

        orderItems.appendChild(container);
      });
    }

    if (checkoutButton) {
      const emptyCart = cart.length === 0;

      checkoutButton.setAttribute(
          "aria-disabled",
          emptyCart ? "true" : "false"
      );

      checkoutButton.classList.toggle("disabled", emptyCart);
    }
  }


  /* =====================================================
     ADICIONAR PRODUTOS
     ===================================================== */

  document.querySelectorAll(".add-item").forEach(button => {

    button.addEventListener("click", () => {

      const product = button.closest(".product-item");

      if (!product) {
        alert("Não foi possível identificar este produto.");
        return;
      }

      const id = Number(product.dataset.id);
      const name = product.dataset.product;
      const price = Number(product.dataset.price);

      if (
          !Number.isInteger(id) ||
          id <= 0 ||
          !name ||
          !Number.isFinite(price) ||
          price < 0
      ) {
        console.error("Dados inválidos do produto:", {
          id: product.dataset.id,
          nome: name,
          preco: product.dataset.price,
          elemento: product
        });

        alert(
            "Este produto não está vinculado corretamente ao banco de dados."
        );

        return;
      }

      const cart = getCart();

      const existing = cart.find(item => item.id === id);

      if (existing) {
        existing.quantity++;

      } else {
        cart.push({
          id,
          name,
          price,
          quantity: 1
        });
      }

      if (!saveCart(cart)) {
        return;
      }

      renderCart();

      const originalText = button.textContent;

      button.classList.add("added");
      button.textContent = "✓";

      setTimeout(() => {
        button.classList.remove("added");
        button.textContent = originalText || "+";
      }, 600);
    });
  });


  /* =====================================================
     ALTERAR QUANTIDADE E REMOVER PRODUTOS
     ===================================================== */

  if (orderItems) {

    orderItems.addEventListener("click", event => {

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

        cart[index].quantity++;

      } else if (action === "decrease") {

        cart[index].quantity--;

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
     BUSCAR PRODUTOS
     ===================================================== */

  if (searchInput) {

    searchInput.addEventListener("input", () => {

      const search = searchInput.value
          .trim()
          .toLocaleLowerCase("pt-BR");

      products.forEach(product => {

        const name = product.dataset.product || "";

        const description =
            product.querySelector("p")?.textContent || "";

        const content = (name + " " + description)
            .toLocaleLowerCase("pt-BR");

        product.hidden = !content.includes(search);
      });

      sections.forEach(section => {

        const visible = section.querySelectorAll(
            ".product-item:not([hidden])"
        );

        section.hidden = visible.length === 0;
      });
    });
  }


  /* =====================================================
     NAVEGAÇÃO DAS CATEGORIAS
     ===================================================== */

  const categoryLinks = document.querySelectorAll(
      ".category-tabs a"
  );

  categoryLinks.forEach(link => {

    link.addEventListener("click", () => {

      categoryLinks.forEach(item => {
        item.classList.remove("active");
      });

      link.classList.add("active");
    });
  });


  /* =====================================================
     FINALIZAR PEDIDO
     ===================================================== */

  if (checkoutButton) {

    checkoutButton.addEventListener("click", event => {

      if (getCart().length === 0) {

        event.preventDefault();

        alert(
            "Adicione pelo menos um produto antes de continuar."
        );
      }
    });
  }


  /* =====================================================
     INICIALIZAÇÃO
     ===================================================== */

  renderCart();

});
