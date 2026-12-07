
function renderizarCarrito() {
    const carrito = obtenerCarrito();
    const contenedor = document.querySelector("#carrito-container");
    const template = document.querySelector("#carrito-producto-template");
    const carritoVacio = document.querySelector("#carrito-vacio");

    carritoVacio.hidden = carrito.length > 0;

    if (!contenedor || !template || !carritoVacio) return;

    contenedor.replaceChildren();

    carrito.forEach(producto => {
        const tarjeta = template.content.cloneNode(true);
        tarjeta.querySelector(".producto-carrito").dataset.productId = producto.id;
        tarjeta.querySelector(".producto-titulo").textContent = producto.nombre;
        tarjeta.querySelector(".producto-imagen").src = producto.imagen;
        tarjeta.querySelector(".producto-imagen").alt = producto.nombre;
        tarjeta.querySelector(".producto-precio").textContent = `$${producto.precio}`;

        tarjeta.querySelector(".cantidad").textContent = producto.cantidad;

        tarjeta.querySelector(".subtotal-producto").textContent =
            `$${producto.precio * producto.cantidad}`;

        contenedor.appendChild(tarjeta);
    });
    actualizarResumen();
}
renderizarCarrito();


function modificarCantidad(id, cambio) {
    const carrito = obtenerCarrito();

    const producto = carrito.find(item => item.id === id);

    if (!producto) return;

    producto.cantidad += cambio;

    const carritoActualizado = carrito.filter(
        item => item.cantidad > 0
    );

    guardarCarrito(carritoActualizado);
    actualizarContador(carritoActualizado);
    renderizarCarrito();
}



function eliminarProducto(id) {
    const carrito = obtenerCarrito();

    const carritoActualizado = carrito.filter(
        producto => producto.id !== id
    );

    guardarCarrito(carritoActualizado);
    actualizarContador(carritoActualizado);
    renderizarCarrito();
}


document.querySelector("#carrito-container").addEventListener("click", function (event) {
    const boton = event.target.closest(".btn-sumar, .btn-restar, .btn-eliminar");

    if (!boton) return;

    const tarjeta = boton.closest(".producto-carrito");

    if (!tarjeta) return;

    const id = tarjeta.dataset.productId;

    if (boton.classList.contains("btn-sumar")) {
        modificarCantidad(id, 1);
    }

    if (boton.classList.contains("btn-restar")) {
        modificarCantidad(id, -1);
    }

    if (boton.classList.contains("btn-eliminar")) {
        eliminarProducto(id);
    }
});



function calcularSubtotal(carrito) {
    return carrito.reduce(
        (total, producto) => total + producto.precio * producto.cantidad,
        0
    );
}


function actualizarResumen() {
    const carrito = obtenerCarrito();
    const subtotal = calcularSubtotal(carrito);
    const envio = obtenerCostoEnvio();
    const total = subtotal + envio;

    document.querySelector("#totalSub").textContent = `$${subtotal}`;
    document.querySelector("#envio").textContent = `$${envio}`;
    document.querySelector("#total").textContent = `$${total}`;

    actualizarBotonConfirmar();
}



function obtenerCostoEnvio() {
    const metodoSeleccionado = document.querySelector(
        'input[name="metodo-envio"]:checked'
    );

    if (!metodoSeleccionado) return 0;

    return Number(metodoSeleccionado.value);
}
document.querySelectorAll('input[name="metodo-envio"]').forEach(radio => {
    radio.addEventListener("change", actualizarResumen);
});


function actualizarBotonConfirmar() {
    const carrito = obtenerCarrito();
    const boton = document.querySelector("#btn-confirmar");

    boton.disabled = carrito.length === 0;
}

document.querySelector("#btn-confirmar").addEventListener("click", function () {

    const metodoSeleccionado = document.querySelector(
        'input[name="metodo-envio"]:checked'
    );

    if (!metodoSeleccionado) {
        alert("Seleccioná tu método de entrega para continuar.");
        return;
    }

    if (obtenerCarrito().length === 0) return;

    guardarDatosEntrega();

    window.location.href = "checkout.html";
});

actualizarContador(obtenerCarrito());

function mostrarToastCarrito(mensaje = "Producto agregado al carrito") {
    const textoEl = document.getElementById("toastCarritoTexto");
    if (!textoEl || typeof window.jQuery === "undefined") return;

    textoEl.textContent = mensaje;
    $("#toastCarrito").toast("show");
    $(document).on("click", "#cerrarToast", function () {
        $("#toastCarrito").toast("hide");
    });
}

function guardarDatosEntrega() {
    const seleccionado = document.querySelector(
        'input[name="metodo-envio"]:checked'
    );

    if (!seleccionado) return false;

    const datosEntrega = {
        metodo: seleccionado.dataset.metodo,
        costo: Number(seleccionado.value)
    };

    localStorage.setItem(
        "datosEntrega",
        JSON.stringify(datosEntrega)
    );

    return true;
}