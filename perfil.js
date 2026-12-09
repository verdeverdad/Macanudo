"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const loginPanel = document.getElementById("login-panel");
    const perfilPanel = document.getElementById("perfil-panel");
    const formLogin = document.getElementById("form-login");
    const emailLogin = document.getElementById("email-login");
    const passwordLogin = document.getElementById("password-login");
    const loginMensaje = document.getElementById("login-mensaje");
    const perfilNombre = document.getElementById("perfil-nombre");
    const perfilEmail = document.getElementById("perfil-email");
    const perfilTelefono = document.getElementById("perfil-telefono");
    const modalRegistro = document.getElementById("modal-registro");
    const formRegistro = document.getElementById("form-registro");
    const nombreRegistro = document.getElementById("nombre-registro");
    const emailRegistro = document.getElementById("email-registro");
    const telefonoRegistro = document.getElementById("telefono-registro");
    const passwordRegistro = document.getElementById("password-registro");
    const confirmarPasswordRegistro = document.getElementById("confirmar-password-registro");
    const registroMensaje = document.getElementById("registro-mensaje");

    let usuarioRegistrado = null;

    function mostrarMensaje(elemento, mensaje) {
        elemento.textContent = mensaje;
        elemento.hidden = !mensaje;
    }

    function abrirRegistro() {
        mostrarMensaje(registroMensaje, "");
        modalRegistro.showModal();
        nombreRegistro.focus();
    }

    function cerrarRegistro() {
        modalRegistro.close();
        document.getElementById("abrir-registro").focus();
    }

    document.getElementById("abrir-registro").addEventListener("click", (evento) => {
        evento.preventDefault();
        abrirRegistro();
    });

    document.getElementById("cerrar-registro").addEventListener("click", cerrarRegistro);
    document.getElementById("volver-login").addEventListener("click", cerrarRegistro);

    modalRegistro.addEventListener("click", (evento) => {
        if (evento.target === modalRegistro) {
            cerrarRegistro();
        }
    });

    formRegistro.addEventListener("submit", (evento) => {
        evento.preventDefault();
        mostrarMensaje(registroMensaje, "");

        if (!formRegistro.checkValidity()) {
            formRegistro.reportValidity();
            return;
        }

        if (passwordRegistro.value !== confirmarPasswordRegistro.value) {
            mostrarMensaje(registroMensaje, "Las contraseñas no coinciden.");
            confirmarPasswordRegistro.focus();
            return;
        }

        usuarioRegistrado = {
            nombre: nombreRegistro.value.trim(),
            email: emailRegistro.value.trim(),
            telefono: telefonoRegistro.value.trim()
        };

        formLogin.reset();
        emailLogin.value = usuarioRegistrado.email;
        formRegistro.reset();
        modalRegistro.close();
        mostrarMensaje(loginMensaje, "Registro simulado. Iniciá sesión con tus datos.");
        emailLogin.focus();
    });

    formLogin.addEventListener("submit", (evento) => {
        evento.preventDefault();
        mostrarMensaje(loginMensaje, "");

        if (!formLogin.checkValidity()) {
            formLogin.reportValidity();
            return;
        }

        const email = emailLogin.value.trim();
        const usuario = usuarioRegistrado && usuarioRegistrado.email.toLowerCase() === email.toLowerCase()
            ? usuarioRegistrado
            : {
                nombre: email.split("@")[0].replace(/[._-]+/g, " "),
                email,
                telefono: ""
            };

        perfilNombre.textContent = usuario.nombre || "Usuario Macanudo";
        perfilEmail.textContent = usuario.email;
        perfilTelefono.textContent = usuario.telefono;
        loginPanel.hidden = true;
        perfilPanel.hidden = false;
        passwordLogin.value = "";
    });

    document.getElementById("cerrar-sesion").addEventListener("click", () => {
        perfilPanel.hidden = true;
        loginPanel.hidden = false;
        formLogin.reset();
        mostrarMensaje(loginMensaje, "");
        emailLogin.focus();
    });
});