// login.js

document.addEventListener("DOMContentLoaded", () => {

    // Obtener los elementos del formulario
    const form = document.getElementById("login-form");
    const email = document.getElementById("login-email");
    const password = document.getElementById("login-password");
    const alertContainer = document.getElementById("login-alert-container");

    if (!form) return;


    /* ---------- USUARIO DE PRUEBA ---------- */

    // Consultar los usuarios almacenados
    let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    // Definir usuario de prueba
    const usuarioPrueba = {
        nombreCompleto: "Usuario Prueba",
        telefono: "8112345678",
        email: "prueba@autoflow.com",
        password: "Prueba123"
    };

    // Comprobar si el usuario de prueba ya existe
    const existeUsuarioPrueba = usuarios.some(
        usuario => usuario.email === usuarioPrueba.email
    );

    // Si no existe, almacenarlo
    if (!existeUsuarioPrueba) {
        usuarios.push(usuarioPrueba);

        localStorage.setItem(
            "usuarios",
            JSON.stringify(usuarios)
        );
    }


    /* ---------- MOSTRAR ALERTAS ---------- */

    const mostrarAlerta = (mensaje, tipo) => {

        alertContainer.innerHTML = `
            <div class="alert alert-${tipo} alert-dismissible fade show"
                 role="alert">

                ${mensaje}

                <button type="button"
                        class="btn-close"
                        data-bs-dismiss="alert">
                </button>

            </div>
        `;
    };


    /* ---------- AUTENTICACIÓN ---------- */

    form.addEventListener("submit", (e) => {

        e.preventDefault();

        // Obtener los valores ingresados
        const correoIngresado = email.value.trim().toLowerCase();
        const passwordIngresada = password.value;

        // Recuperar los usuarios almacenados
        const usuariosGuardados = JSON.parse(
            localStorage.getItem("usuarios")
        ) || [];

        // Buscar coincidencia de correo y contraseña
        const usuarioEncontrado = usuariosGuardados.find(
            usuario =>
                usuario.email === correoIngresado &&
                usuario.password === passwordIngresada
        );

        // Verificar resultado de autenticación
        if (usuarioEncontrado) {

            mostrarAlerta(
                `¡Bienvenido ${usuarioEncontrado.nombreCompleto}!`,
                "success"
            );

            console.log("Inicio de sesión exitoso:", usuarioEncontrado);

        } else {

            mostrarAlerta(
                "Correo electrónico o contraseña incorrectos.",
                "danger"
            );

        }

    });

});
