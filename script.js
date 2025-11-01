let cart = [];
const menu = document.getElementById("menu");
const cartBtn = document.getElementById("cart-btn");
const cartModal = document.getElementById("cart-modal");
const cartItemsContainer = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn");
const closeModalBtn = document.getElementById("close-modal-btn");
const cartCounter = document.getElementById("cart-count");
const addressInput = document.getElementById("address");
const addressWarn = document.getElementById("address-warn");
const formaPagamento = document.querySelector(
  'input[name="forma-pagamento"]:checked'
)?.nextElementSibling?.textContent;
const nameCliente = document.getElementById("name-cliente");
const troco = document.getElementById("troco");

// ABRIR O MODAL DO CARRINHO
cartBtn.addEventListener("click", function () {
  cartModal.style.display = "flex";
});

// FECHAR O MODAL QUANDO CLICAR FORA
cartModal.addEventListener("click", function (event) {
  if (event.target === cartModal) {
    cartModal.style.display = "none";
  }
});

closeModalBtn.addEventListener("click", function () {
  cartModal.style.display = "none";
});

// CARRINHO
menu.addEventListener("click", function (event) {
  let parentButton = event.target.closest(".add-to-cart-btn");

  if (parentButton) {
    const name = parentButton.getAttribute("data-name");
    const price = parseFloat(parentButton.getAttribute("data-price"));

    addToCart(name, price);
  }
});

// FUNÇÃO PARA ADICIONAR NO CARRINHO
function addToCart(name, price) {
  const existingItem = cart.find((item) => item.name === name);

  if (existingItem) {
    // SE O ITEM JÁ EXISTE, AUMENTA APENAS A QUANTIDADE +1
    existingItem.quantity += 1;
  } else {
    cart.push({
      name,
      price,
      quantity: 1,
    });
  }

  updateCartModal();
}

// ATUALIZAR CARRINHO
function updateCartModal() {
  cartItemsContainer.innerHTML = "";
  let total = 0;

  cart.forEach((item) => {
    const cartItemElement = document.createElement("div");
    cartItemElement.classList.add(
      "flex",
      "justify-between",
      "mb-4",
      "flex-col"
    );

    cartItemElement.innerHTML = `
      <div class="flex items-center justify-between">
        <div>
          <p class="font-medium">${item.name}</p>
          <p>Qtd: ${item.quantity}</p>
          <p class="font-medium mt-2">Preço: R$ ${item.price.toFixed(2)}</p>
        </div>
        <button class="remove-from-cart-btn" data-name="${
          item.name
        }">Remover</button>
      </div>
    `;

    total += item.price * item.quantity;

    cartItemsContainer.appendChild(cartItemElement);
  });

  cartTotal.textContent = total.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
  cartCounter.innerHTML = cart.length;
}

// REMOVENDO ITENS
cartItemsContainer.addEventListener("click", function (event) {
  if (event.target.classList.contains("remove-from-cart-btn")) {
    const name = event.target.getAttribute("data-name");

    removeItemCart(name);
  }
});

function removeItemCart(name) {
  const index = cart.findIndex((item) => item.name === name);

  if (index !== -1) {
    const item = cart[index];

    if (item.quantity > 1) {
      item.quantity -= 1;
      updateCartModal();
      return;
    }
    cart.splice(index, 1);
    updateCartModal();
  }
}

addressInput.addEventListener("input", function () {
  if (addressInput.value !== "") {
    addressInput.classList.remove("border-red-500");
    addressWarn.classList.add("hidden");
  }
});

// Função para resetar o contador se for um novo dia ou horário fora da janela
function resetPedidoNumberIfNeeded() {
  const now = new Date();
  const savedData = localStorage.getItem("pedidoData");

  if (!savedData) {
    // Inicializa se não existir
    localStorage.setItem(
      "pedidoData",
      JSON.stringify({ date: now.toDateString(), number: 0 })
    );
    return 0;
  }

  const pedidoData = JSON.parse(savedData);
  const isDifferentDay = pedidoData.date !== now.toDateString();
  const hour = now.getHours();
  const isClosedHours = hour >= 22 || hour < 18;

  if (isDifferentDay || isClosedHours) {
    localStorage.setItem(
      "pedidoData",
      JSON.stringify({ date: now.toDateString(), number: 0 })
    );
    return 0;
  }

  return pedidoData.number;
}

//FINALIZAR PEDIDO - atualizado para funcionar o pagamento e número de pedido
checkoutBtn.addEventListener("click", function () {
  if (!checkRestaurantOpen()) {
    showToast("Ops, o restaurante está fechado!", "#ef4444");
    return;
  }

  if (cart.length === 0) {
    showToast("Seu carrinho está vazio!", "#ef4444");
    return;
  }

  //F
  if (!validateAddress()) return; //AQUI---------
  if (!validatePagamento()) return;

  const numeroPedido = gerarNumeroPedido();
  const resumoCarrinho = gerarResumoCarrinho();
  const formaPagamento = getFormaPagamento();

  const valorFormatado = cartTotal.textContent
    .replace("R$", "")
    .replace(/\s/g, "")
    .replace(",", ".");

  const valorTotal = parseFloat(valorFormatado).toFixed(2).replace(".", ",");

  const mensagem = encodeURIComponent(
    `*Pedido nº ${numeroPedido}:*
    \n${resumoCarrinho}
    \n*Endereço:* ${addressInput.value} 
    \n*Cliente:* ${cliente.value}
    \n*Telefone:* ${numero.value} 
    \n*Pagamento:* ${formaPagamento}
    \n*Troco:* ${troco.value}
\n\n*Valor total:* R$ ${valorTotal}
    
  
   `
  );

  mensagem = mensagem.replace(/ /g, "%20").replace(/\n/g, "%0A");

  const telefone = "8197903043";
  window.open(`https://wa.me/${telefone}?text=${mensagem}`, "_blank");

  cart = [];
  updateCartModal();
});

// VERIFICAR A HORA E MANIPULAR O CAR HORARIO funcionar a númeração de pedido
function checkRestaurantOpen() {
  const data = new Date();
  const hora = data.getHours();
  return hora >= 18 && hora < 22; //true restaurante está aberto
}

const spanItem = document.getElementById("date-span");
const isOpen = checkRestaurantOpen();

if (isOpen) {
  spanItem.classList.remove("bg-red-500");
  spanItem.classList.add("bg-green-600");
} else {
  spanItem.classList.remove("bg-green-600");
  spanItem.classList.add("bg-red-500");
}

// pra funcionar a forma de pagamento
function showToast(texto, cor) {
  Toastify({
    text: texto,
    duration: 3000,
    close: true,
    gravity: "top",
    position: "left",
    stopOnFocus: true,
    style: { background: cor },
  }).showToast();
}

function validateAddress() {
  if (addressInput.value.trim() === "") {
    addressWarn.classList.remove("hidden");
    addressInput.classList.add("border-red-500");
    showToast("Digite o endereço de entrega!", "#f97316");
    return false;
  }

  addressWarn.classList.add("hidden");
  addressInput.classList.remove("border-red-500");
  return true;
}

function validatePagamento() {
  const pagamento = document.querySelector(
    'input[name="forma-pagamento"]:checked'
  );
  if (!pagamento) {
    showToast("Selecione uma forma de pagamento!", "#f97316");
    return false;
  }
  return true;
}

function getFormaPagamento() {
  const pagamento = document.querySelector(
    'input[name="forma-pagamento"]:checked'
  );
  return pagamento?.nextElementSibling?.textContent || "Não informado";
}

function gerarNumeroPedido() {
  const now = new Date();
  let dataSalva = localStorage.getItem("pedidoData");

  if (!dataSalva) {
    localStorage.setItem(
      "pedidoData",
      JSON.stringify({ date: now.toDateString(), number: 0 })
    );
    return 1;
  }

  let pedidoData = JSON.parse(dataSalva);
  const novoDia = pedidoData.date !== now.toDateString();
  const foraDoHorario = now.getHours() < 18 || now.getHours() >= 22;

  if (novoDia || foraDoHorario) {
    pedidoData = { date: now.toDateString(), number: 0 };
  }

  pedidoData.number++;
  localStorage.setItem("pedidoData", JSON.stringify(pedidoData));

  return pedidoData.number;
}

function gerarResumoCarrinho() {
  return cart
    .map(
      (item) =>
        `${item.name} (Qtd: ${item.quantity}) - R$${item.price.toFixed(2)}`
    )
    .join(" | ");
}

// pra funcionar troco (DINHEIRO)
function mostrarTroco(mostrar) {
  const campoTroco = document.getElementById("campo-troco");
  if (mostrar) {
    campoTroco.classList.remove("hidden");
  } else {
    campoTroco.classList.add("hidden");
  }
}
