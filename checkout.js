// =====================================
// RECUPERAR DATOS
// =====================================

const carrito = obtenerCarrito();

const datosEntrega = JSON.parse(
    localStorage.getItem("datosEntrega")
);

const formCheckout = document.querySelector("#form-checkout");


// Verificar que exista una compra y un método de entrega

if (carrito.length === 0 || !datosEntrega) {
    window.location.href = "mi_carrito.html";
}



// RESUMEN DE COMPRA


function calcularSubtotal(carrito) {
    return carrito.reduce(
        (total, producto) =>
            total + producto.precio * producto.cantidad,
        0
    );
}


function mostrarResumen() {

    const contenedor = document.querySelector("#checkout-productos");

    contenedor.replaceChildren();

    carrito.forEach(producto => {

        const fila = document.createElement("p");

        fila.textContent =
            `${producto.nombre} x ${producto.cantidad} — $${producto.precio * producto.cantidad} `;

        contenedor.appendChild(fila);

    });

    const subtotal = calcularSubtotal(carrito);
    const envio = datosEntrega.costo;
    const total = subtotal + envio;

    document.querySelector("#checkout-subtotal").textContent = `$${subtotal} `;
    document.querySelector("#checkout-envio").textContent = `$${envio} `;
    document.querySelector("#checkout-total").textContent = `$${total} `;

}

mostrarResumen();


// =====================================
// INFORMACIÓN DE ENTREGA
// =====================================

function mostrarEntrega() {

    const contenedor = document.querySelector("#checkout-entrega");
    const direccion = document.querySelector("#datos-direccion");

    const localidad = document.querySelector("#localidad");
    const calle = document.querySelector("#direccion");

    let mensaje = "";
    const requiereDireccion = datosEntrega.metodo !== "retiro";

    direccion.hidden = !requiereDireccion;
    localidad.required = requiereDireccion;
    calle.required = requiereDireccion;

    if (datosEntrega.metodo === "maldonado") {

        mensaje = "Envío a Maldonado. Primer y tercer viernes de cada mes.";

    } else if (datosEntrega.metodo === "montevideo") {

        mensaje = "Envío a Montevideo, Ciudad de la Costa o Costa de Oro. Todos los jueves.";

    } else if (datosEntrega.metodo === "retiro") {

        mensaje = "Retiro en un Punto Macanudo. Sin costo.";

        direccion.hidden = true;

        localidad.required = false;
        calle.required = false;

    }

    contenedor.textContent = mensaje;

}

mostrarEntrega();


// =====================================
// MÉTODO DE PAGO
// =====================================

const radioTarjeta = document.querySelector("#pago-tarjeta");
const radioEntrega = document.querySelector("#pago-entrega");

const datosTarjeta = document.querySelector("#datos-tarjeta");

const titular = document.querySelector("#titular");
const numeroTarjeta = document.querySelector("#numero-tarjeta");
const vencimiento = document.querySelector("#vencimiento");
const cvv = document.querySelector("#cvv");

const tipoTarjeta = document.querySelector("#tipo-tarjeta");


function actualizarMetodoPago() {

    const pagarConTarjeta = radioTarjeta.checked;

    datosTarjeta.hidden = !pagarConTarjeta;

    titular.required = pagarConTarjeta;
    numeroTarjeta.required = pagarConTarjeta;
    vencimiento.required = pagarConTarjeta;
    cvv.required = pagarConTarjeta;

    if (!pagarConTarjeta) {
        tipoTarjeta.textContent = "Visa / Mastercard";
    }

}

radioTarjeta.addEventListener("change", actualizarMetodoPago);
radioEntrega.addEventListener("change", actualizarMetodoPago);


// =====================================
// IDENTIFICAR TARJETA
// =====================================

numeroTarjeta.addEventListener("input", function () {

    let numero = this.value.replace(/\D/g, "").slice(0, 16);

    this.value = numero.replace(/(.{4})/g, "$1 ").trim();

    if (numero.startsWith("4")) {

        tipoTarjeta.textContent = "VISA";

    } else if (/^5[1-5]/.test(numero)) {

        tipoTarjeta.textContent = "MASTERCARD";

    } else {

        tipoTarjeta.textContent = "Visa / Mastercard";

    }

});


// =====================================
// FORMATO DE VENCIMIENTO
// =====================================

vencimiento.addEventListener("input", function () {

    let valor = this.value.replace(/\D/g, "").slice(0, 4);

    if (valor.length >= 3) {
        valor = valor.slice(0, 2) + "/" + valor.slice(2);
    }

    this.value = valor;

});


// =====================================
// CÓDIGO DE SEGURIDAD
// =====================================

cvv.addEventListener("input", function () {

    this.value = this.value.replace(/\D/g, "").slice(0, 3);

});


// =====================================
// VALIDAR TARJETA DE PRUEBA
// =====================================

// Solamente aceptamos números ficticios de prueba.
// No se procesan ni almacenan tarjetas reales.

const tarjetasDemo = [
    "4242424242424242",
    "5555555555554444"
];


function validarTarjeta() {

    const numero = numeroTarjeta.value.replace(/\s/g, "");

    if (!tarjetasDemo.includes(numero)) {
        alert("Ingresá una tarjeta de prueba Visa o Mastercard.");
        return false;
    }

    const fecha = vencimiento.value;
    const formatoFecha = /^(0[1-9]|1[0-2])\/\d{2}$/;

    if (!formatoFecha.test(fecha)) {
        alert("Ingresá una fecha de vencimiento válida (MM/AA).");
        return false;
    }

    const [mes, anio] = fecha.split("/").map(Number);

    const hoy = new Date();

    const fechaActual = new Date(
        2000 + anio,
        mes - 1
    );

    const primerDiaMesActual = new Date(
        hoy.getFullYear(),
        hoy.getMonth()
    );

    if (fechaActual < primerDiaMesActual) {
        alert("La tarjeta está vencida.");
        return false;
    }

    // Si pasó todas las validaciones:
    return true;
}
// =====================================
// CONFIRMAR COMPRA
// =====================================

const estadoProcesamiento = document.querySelector("#estado-procesamiento");
const confirmacion = document.querySelector("#confirmacion-pedido");

formCheckout.addEventListener("submit", function (event) {

    event.preventDefault();

    if (!formCheckout.checkValidity()) {
        formCheckout.reportValidity();
        return;
    }

    if (!radioTarjeta.checked && !radioEntrega.checked) {
        alert("Seleccioná un método de pago.");
        return;
    }

    if (radioTarjeta.checked && !validarTarjeta()) {
        return;
    }

    registrarPedido();

});


// =====================================
// REGISTRAR PEDIDO
// =====================================

function registrarPedido() {

    // Copiamos los datos antes de vaciar el carrito

    const pedido = {
        nombre: document.querySelector("#nombre").value.trim(),
        email: document.querySelector("#email").value.trim(),
        telefono: document.querySelector("#telefono").value.trim(),

        localidad: document.querySelector("#localidad").value.trim(),
        direccion: document.querySelector("#direccion").value.trim(),

        productos: carrito.map(producto => ({ ...producto })),

        subtotal: calcularSubtotal(carrito),
        envio: datosEntrega.costo,
        total: calcularSubtotal(carrito) + datosEntrega.costo,

        metodoEntrega: datosEntrega.metodo,

        metodoPago: radioTarjeta.checked
            ? "Tarjeta"
            : "Pago al recibir"
    };

    // No guardamos ningún dato de la tarjeta.

    formCheckout.hidden = true;

    if (radioTarjeta.checked) {
        procesarPago(pedido);
    } else {
        registrarPedidoSinPago(pedido);
    }

}

// =====================================
// REGISTRAR PEDIDO SIN PAGO ONLINE
// =====================================

function registrarPedidoSinPago(pedido) {

    estadoProcesamiento.hidden = false;

    document.querySelector("#spinner-pago").innerHTML = `
        <div class="spinner-border text-light mb-4"
             role="status"
             aria-label="Registrando pedido">
        </div>

        <h2>Registrando tu pedido...</h2>
        <p>Estamos preparando la confirmación de tu compra.</p>
    `;

    setTimeout(function () {

        estadoProcesamiento.hidden = true;

        mostrarConfirmacion(pedido);

    }, 3000);

}

// =====================================
// SIMULAR PROCESAMIENTO DE PAGO
// =====================================

function procesarPago(pedido) {

    estadoProcesamiento.hidden = false;

    // Simulamos el tiempo de procesamiento
    // de una pasarela de pago.

    setTimeout(function () {

        estadoProcesamiento.hidden = true;

        pedido.estadoPago = "Pago exitoso";

        mostrarConfirmacion(pedido);

    }, 12000);

}


// =====================================
// CALCULAR PRÓXIMA ENTREGA
// =====================================

function proximaEntrega(metodo) {

    const hoy = new Date();
    let fecha = new Date(hoy);

    if (metodo === "retiro") {
        return "A coordinar con Macanudo.";
    }

    if (metodo === "montevideo") {

        let dias = (4 - hoy.getDay() + 7) % 7;

        // Si hoy es jueves, corresponde al siguiente jueves.
        if (dias === 0) dias = 7;

        fecha.setDate(hoy.getDate() + dias);

    }

    if (metodo === "maldonado") {

        // Primer y tercer viernes de cada mes.
        for (let i = 1; i <= 35; i++) {

            const candidata = new Date(hoy);
            candidata.setDate(hoy.getDate() + i);

            const esViernes = candidata.getDay() === 5;
            const esPrimero = candidata.getDate() <= 7;
            const esTercero =
                candidata.getDate() >= 15 &&
                candidata.getDate() <= 21;

            if (esViernes && (esPrimero || esTercero)) {
                fecha = candidata;
                break;
            }

        }

    }

    return fecha.toLocaleDateString("es-UY", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

}


// =====================================
// MOSTRAR CONFIRMACIÓN
// =====================================

function mostrarConfirmacion(pedido) {

    const fechaEntrega = proximaEntrega(pedido.metodoEntrega);

    const metodoEntregaTexto = {
        maldonado: "Envío a Maldonado",
        montevideo: "Envío a Montevideo, Ciudad de la Costa o Costa de Oro",
        retiro: "Retiro en planta"
    };

    // Construimos la pantalla

    confirmacion.replaceChildren();

    const encabezado = document.createElement("div");
    encabezado.className = "text-center mb-5";

    const titulo = document.createElement("h1");
    titulo.className = "gris";
    titulo.textContent = pedido.estadoPago
        ? "¡Pago exitoso!"
        : "¡Muchas gracias por tu compra!";

    const mensaje = document.createElement("p");
    mensaje.className = "lead";
    mensaje.textContent =
        `¡Muchas gracias, ${pedido.nombre}! Tu pedido fue registrado correctamente.`;

    encabezado.append(titulo, mensaje);

    confirmacion.appendChild(encabezado);

    // Detalle de productos

    const detalle = document.createElement("section");
    detalle.className = "card mb-4";

    const detalleHeader = document.createElement("div");
    detalleHeader.className = "card-header";
    detalleHeader.textContent = "Detalle de tu compra";

    const detalleBody = document.createElement("div");
    detalleBody.className = "card-body";

    pedido.productos.forEach(producto => {

        const fila = document.createElement("p");

        fila.textContent =
            `${producto.nombre} x ${producto.cantidad} — $${producto.precio * producto.cantidad}`;

        detalleBody.appendChild(fila);

    });

    const importes = document.createElement("hr");
    detalleBody.appendChild(importes);

    const subtotal = document.createElement("p");
    subtotal.textContent = `Subtotal: $${pedido.subtotal}`;

    const envio = document.createElement("p");
    envio.textContent = `Envío: $${pedido.envio}`;

    const total = document.createElement("h4");
    total.textContent = `Total: $${pedido.total}`;

    detalleBody.append(subtotal, envio, total);
    detalle.append(detalleHeader, detalleBody);

    confirmacion.appendChild(detalle);

    // Datos de entrega

    const entrega = document.createElement("section");
    entrega.className = "card mb-4";

    const entregaHeader = document.createElement("div");
    entregaHeader.className = "card-header";
    entregaHeader.textContent = "Información de entrega";

    const entregaBody = document.createElement("div");
    entregaBody.className = "card-body";

    const modalidad = document.createElement("p");
    modalidad.textContent =
        metodoEntregaTexto[pedido.metodoEntrega];

    const domicilio = document.createElement("p");

    if (pedido.metodoEntrega === "retiro") {
        domicilio.textContent = "Retiro en planta: coordinar con Macanudo.";
    } else {
        domicilio.textContent =
            `${pedido.direccion}, ${pedido.localidad}`;
    }

    const fecha = document.createElement("p");
    fecha.textContent = `Fecha estimada: ${fechaEntrega}`;

    entregaBody.append(modalidad, domicilio, fecha);
    entrega.append(entregaHeader, entregaBody);

    confirmacion.appendChild(entrega);

    // Datos de pago

    const pago = document.createElement("section");
    pago.className = "card mb-4";

    const pagoHeader = document.createElement("div");
    pagoHeader.className = "card-header";
    pagoHeader.textContent = "Información de pago";

    const pagoBody = document.createElement("div");
    pagoBody.className = "card-body";

    const metodoPago = document.createElement("p");
    metodoPago.textContent = pedido.metodoPago;

    const estado = document.createElement("p");
    estado.textContent = pedido.estadoPago
        ? "Estado: Pago exitoso"
        : "Estado: Pago pendiente de realizar al recibir o retirar.";

    pagoBody.append(metodoPago, estado);
    pago.append(pagoHeader, pagoBody);

    confirmacion.appendChild(pago);

    // Mensaje final

    const agradecimiento = document.createElement("p");
    agradecimiento.className = "text-center lead mt-5";
    agradecimiento.textContent = "¡Gracias por elegir Macanudo!";

    confirmacion.appendChild(agradecimiento);

    const volver = document.createElement("div");
    volver.className = "text-center";

    volver.innerHTML = `
        <a href="index.html" class="btn btn-light mt-3">
            Volver al inicio
        </a>
    `;

    confirmacion.appendChild(volver);

    // Mostrar confirmación

    confirmacion.hidden = false;

    // Vaciar carrito después de completar el proceso

    localStorage.removeItem("carrito");
    localStorage.removeItem("datosEntrega");

    if (typeof actualizarContador === "function") {
        actualizarContador([]);
    }

}