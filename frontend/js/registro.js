// login.js
// Valida el formulario de inicio de sesión y compara las credenciales
// con los usuarios guardados en localStorage.
//
// Formato esperado en localStorage:
// clave "usuarios" -> arreglo de objetos { email: "...", password: "..." }
// La contraseña debe estar codificada con Base64 al guardarla.

//Inicio Redirección a la página de inicio
function redirigirAInicio() {
    window.location.href = "index.html";
}
//Fin Redirección a la página de inicio
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("login-form");
    if (!form) return;

    const usuario = document.getElementById("login-email");
    const password = document.getElementById("login-password");
    const contenedorAlerta = document.getElementById("login-alert-container");

    // Se usa validación personalizada en lugar de la del navegador.
    form.setAttribute("novalidate", "");

    // Muestra avisos de Bootstrap en el contenedor preparado en el HTML.
    const mostrarAlerta = (mensaje, tipo = "danger") => {
        contenedorAlerta.innerHTML = `
            <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
                ${mensaje}
                <button type="button" class="btn-close" data-bs-dismiss="alert"
                    aria-label="Cerrar"></button>
            </div>`;
    };

    // Quita los avisos anteriores y los estados visuales de los campos.
    const limpiarEstado = () => {
        contenedorAlerta.innerHTML = "";
        [usuario, password].forEach((campo) => {
            campo.classList.remove("is-valid", "is-invalid");
        });
    };

    // Busca el usuario y compara la contraseña codificada en Base64.
    const credencialesValidas = (correoIngresado, passwordIngresada) => {
        let usuarios = [];

        try {
            usuarios = JSON.parse(localStorage.getItem("usuarios") || "[]");
        } catch (error) {
            // Si el contenido guardado no es JSON válido, se rechaza el acceso.
            console.error("No se pudieron leer los usuarios guardados.", error);
            return false;
        }

        if (!Array.isArray(usuarios)) return false;

        // btoa codifica en Base64; esta codificación no cifra ni protege contraseñas.
        const passwordCodificada = btoa(unescape(encodeURIComponent(passwordIngresada)));

        return usuarios.some((cuenta) =>
            cuenta &&
            typeof cuenta.email === "string" &&
            typeof cuenta.password === "string" &&
            cuenta.email.trim().toLowerCase() === correoIngresado.toLowerCase() &&
            cuenta.password === passwordCodificada
        );
    };

    // Procesa el envío del formulario.
    form.addEventListener("submit", (evento) => {
        evento.preventDefault();
        limpiarEstado();

        const correoIngresado = usuario.value.trim().toLowerCase();
        const passwordIngresada = password.value;
        let formularioValido = true;

        // Valida que el nombre de usuario (correo) no esté vacío.
        if (correoIngresado === "") {
            usuario.classList.add("is-invalid");
            formularioValido = false;
        } else {
            usuario.classList.add("is-valid");
        }

        // Valida que la contraseña no esté vacía.
        if (passwordIngresada.trim() === "") {
            password.classList.add("is-invalid");
            formularioValido = false;
        } else {
            password.classList.add("is-valid");
        }

        if (!formularioValido) {
            mostrarAlerta("Ingresa tu correo electrónico y contraseña.");
            (!correoIngresado ? usuario : password).focus();
            return;
        }

        // Comprueba las credenciales contra los datos guardados.
        if (!credencialesValidas(correoIngresado, passwordIngresada)) {
            usuario.classList.remove("is-valid");
            password.classList.remove("is-valid");
            usuario.classList.add("is-invalid");
            password.classList.add("is-invalid");
            mostrarAlerta("Nombre de usuario o contraseña inválidos.");
            password.focus();
            return;
        }

        // Credenciales correctas: muestra una confirmación.
        usuario.classList.remove("is-invalid");
        password.classList.remove("is-invalid");
        usuario.classList.add("is-valid");
        password.classList.add("is-valid");
        mostrarAlerta("Inicio de sesión correcto.", "success");
        alert("¡Cuenta creada con éxito!");
        form.reset();
        form.querySelectorAll(".is-valid, .is-invalid").forEach((el) =>
            el.classList.remove("is-valid", "is-invalid")
        );

        redirigirAInicio();
    });

    // Al editar un campo, se quita su marca de error y el aviso anterior.
    [usuario, password].forEach((campo) => {
        campo.addEventListener("input", () => {
            campo.classList.remove("is-invalid", "is-valid");
            contenedorAlerta.innerHTML = "";
        });
    });

    // Configura el botón para mostrar u ocultar la contraseña.
    const botonOjo = document.getElementById("toggle-password");
    const iconoOjo = document.getElementById("toggle-password-icon");

    if (botonOjo && iconoOjo) {
        botonOjo.addEventListener("click", () => {
            const mostrar = password.type === "password";
            password.type = mostrar ? "text" : "password";
            iconoOjo.classList.toggle("fa-eye", mostrar);
            iconoOjo.classList.toggle("fa-eye-slash", !mostrar);
        });
    }
});
