window.addEventListener('scroll', function () {
  let element = document.getElementById('scroll-content');
  let screenSize = window.innerHeight;

  if (element.getBoundingClientRect().top < screenSize) {
    element.classList.add('visible');
  } else {
    element.classList.remove('visible');
  }
});

window.addEventListener('scroll', function () {
  let elements = document.getElementsByClassName('scroll-content');
  let screenSize = window.innerHeight;

  for (var i = 0; i < elements.length; i++) {
    let element = elements[i];

    if (element.getBoundingClientRect().top < screenSize) {
      element.classList.add('visible');
    } else {
      element.classList.remove('visible');
    }
  }
});



/*carritoooooo */

function obtenerProducto(tarjeta) {
  const id = tarjeta.dataset.productId;
  const nombre = tarjeta.querySelector(".card-title").textContent.trim();
  const imagen = tarjeta.querySelector("img").getAttribute("src");
  const precioTexto = tarjeta.querySelector(".precio-producto").textContent;

  const precio = Number(
    precioTexto.replace("$", "").trim()
  );

  return {
    id,
    nombre,
    imagen,
    precio
  };
}



function obtenerCarrito() {
  return JSON.parse(localStorage.getItem("carrito")) || [];
}

function guardarCarrito(carrito) {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}


function agregarAlCarrito(producto) {
  const carrito = obtenerCarrito();

  const productoExistente = carrito.find(
    item => item.id === producto.id
  );

  if (productoExistente) {
    productoExistente.cantidad++;
  } else {
    carrito.push({
      ...producto,
      cantidad: 1
    });
  }

  guardarCarrito(carrito);
}


document.addEventListener("click", function (event) {
  const boton = event.target.closest("[data-product-action]");

  if (!boton) return;

  const tarjeta = boton.closest("[data-product-id]");

  if (!tarjeta) return;

  const producto = obtenerProducto(tarjeta);

  agregarAlCarrito(producto);

  if (boton.dataset.productAction === "buy") {
    window.location.href = "mi_carrito.html";
  }
});



function actualizarContador(carrito) {
  const contador = document.querySelector("[data-cart-count]");

  if (!contador) return;

  const cantidadTotal = carrito.reduce(
    (total, producto) => total + producto.cantidad,
    0
  );

  contador.textContent = cantidadTotal;
}

actualizarContador(obtenerCarrito());


$(function () {
  // Ruta actual (ej: "/quienes-somos.html" o "/el-club.html")
  var currentPath = window.location.pathname;

  // Por si estás en la raíz "/" o index.html
  if (currentPath === "" || currentPath === "/") {
    currentPath = "/";
  }

  $("#navbar .nav-link").each(function () {
    var linkPath = $(this).attr("href");

    // Limpia posibles barras finales para evitar falsos negativos
    var cleanCurrent = currentPath.replace(/\/+$/, "") || "/";
    var cleanLink = (linkPath || "").replace(/\/+$/, "") || "/";

    if (cleanCurrent === cleanLink) {
      $(this).style.color("#F4A261");
    }
  });
});