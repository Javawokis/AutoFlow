// login.js

document.addEventListener("DOMContentLoaded", () => {
    // Obtener los elementos del formulario por sus IDs del HTML.
    const formulario = document.getElementById("login-form");
    const campoCorreo = document.getElementById("login-email");
    const campoPassword = document.getElementById("login-password");
    const contenedorAlertas = document.getElementById("login-alert-container");
    const botonMostrarPassword = document.getElementById("toggle-password");
    const iconoPassword = document.getElementById("toggle-password-icon");

    // Si esta página no tiene el formulario, no ejecutar el resto del código.
    if (!formulario) return;

    // Credenciales de demostración.
    // La codificación Base64 solo oculta el texto a simple vista; no cifra
    // la contraseña ni es adecuada para proteger credenciales reales.
    const usuarioPrueba = {
        correoCodificado: btoa("demo@autoflow.com"),
        passwordCodificado: btoa("AutoFlow123"),
    };

    const CLAVE_USUARIOS = "autoflowUsuarios";

    // Guardar el usuario de prueba en localStorage solo si aún no existe.
    // Esto permite probar el formulario sin tener que registrarse primero.
    try {
        const usuariosGuardados = JSON.parse(
            localStorage.getItem(CLAVE_USUARIOS) || "[]"
        );

        const usuarioExiste = usuariosGuardados.some(
            (usuario) => usuario.correoCodificado === usuarioPrueba.correoCodificado
        );

        if (!usuarioExiste) {
            usuariosGuardados.push(usuarioPrueba);
            localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(usuariosGuardados));
        }
    } catch (error) {
        console.error("No se pudo preparar el usuario de prueba:", error);
    }

    // Mostrar una alerta de Bootstrap con el mensaje indicado.
    const mostrarAlerta = (mensaje, tipo = "danger") => {
        contenedorAlertas.innerHTML = `
            <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
                ${mensaje}
                <button type="button" class="btn-close" data-bs-dismiss="alert"
                    aria-label="Cerrar"></button>
            </div>
        `;
    };

    // Quitar las alertas anteriores antes de mostrar otra.
    const limpiarAlerta = () => {
        contenedorAlertas.innerHTML = "";
    };

    // Revisar el formato de correo y los requisitos básicos de la contraseña.
    const validarCampo = (campo) => {
        const valor = campo.value.trim();
        let valido = false;

        if (campo === campoCorreo) {
            // Exige texto antes y después de @, y un dominio con punto.
            valido = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor);
        } else if (campo === campoPassword) {
            // Exige 8 caracteres como mínimo, una letra y un número.
            valido =
                valor.length >= 8 &&
                /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(valor) &&
                /[0-9]/.test(valor);
        }

        campo.classList.toggle("is-invalid", !valido);
        campo.classList.toggle("is-valid", valido);

        return valido;
    };

    // Validar al salir de cada campo.
    campoCorreo.addEventListener("blur", () => validarCampo(campoCorreo));
    campoPassword.addEventListener("blur", () => validarCampo(campoPassword));

    // Si el campo ya tiene error, volver a validarlo mientras se escribe.
    [campoCorreo, campoPassword].forEach((campo) => {
        campo.addEventListener("input", () => {
            if (campo.classList.contains("is-invalid")) {
                validarCampo(campo);
            }
            limpiarAlerta();
        });
    });

    // Al enviar el formulario, validar campos y credenciales.
formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    limpiarAlerta();

    // Leer los campos de forma segura y quitar espacios al inicio y al final.
    const correo = String(campoCorreo?.value ?? "").trim().toLowerCase();
    const password = String(campoPassword?.value ?? "");

    // Marcar campos vacíos o con formato incorrecto.
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo);
    const passwordValido =
        password.length >= 8 &&
        /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(password) &&
        /[0-9]/.test(password);

    campoCorreo.classList.toggle("is-invalid", !correoValido);
    campoCorreo.classList.toggle("is-valid", correoValido);
    campoPassword.classList.toggle("is-invalid", !passwordValido);
    campoPassword.classList.toggle("is-valid", passwordValido);

    if (!correo || !password) {
        mostrarAlerta("Completa el correo electrónico y la contraseña.");
        return;
    }

    if (!correoValido || !passwordValido) {
        mostrarAlerta("Revisa el formato del correo y los requisitos de la contraseña.");
        return;
    }

    // Comparar con los usuarios almacenados en el navegador.
    try {
        const usuarios = JSON.parse(
            localStorage.getItem(CLAVE_USUARIOS) || "[]"
        );

        const correoCodificado = btoa(correo);
        const passwordCodificado = btoa(password);

        const usuarioValido = usuarios.some(
            (usuario) =>
                usuario.correoCodificado === correoCodificado &&
                usuario.passwordCodificado === passwordCodificado
        );

        if (usuarioValido) {
            mostrarAlerta("Inicio de sesión correcto. ¡Bienvenido!", "success");
        } else {
            campoCorreo.classList.add("is-invalid");
            campoPassword.classList.add("is-invalid");
            mostrarAlerta("Nombre de usuario o contraseña inválidos.");
        }
    } catch (error) {
        console.error("Error al leer usuarios de localStorage:", error);
        mostrarAlerta("No se pudieron verificar los datos guardados.");
    }
});

    // Permitir mostrar u ocultar la contraseña con el botón del formulario.
    if (botonMostrarPassword && campoPassword) {
        botonMostrarPassword.addEventListener("click", () => {
            const mostrar = campoPassword.type === "password";
            campoPassword.type = mostrar ? "text" : "password";

            if (iconoPassword) {
                iconoPassword.classList.toggle("fa-eye", mostrar);
                iconoPassword.classList.toggle("fa-eye-slash", !mostrar);
            }
        });
    }
});
/*
Comportamiento de la página login:
- Al abrirla: el JavaScript guarda en localStorage un usuario de prueba si todavía no está guardado: demo@autoflow.com con contraseña AutoFlow123.
- Al salir de un campo: revisa el correo y la contraseña. El correo debe tener formato de dirección electrónica; la contraseña debe tener al menos 8 caracteres, una letra y un número. Si no cumplen, el campo se marca en rojo; si cumplen el formato, en verde.
- Al pulsar “Iniciar sesión”: si falta algún dato, aparece el aviso para completar los campos. Si el formato no es válido, pide revisarlo. Si el formato es válido, compara lo escrito con los usuarios guardados en localStorage.
- Si las credenciales coinciden: muestra un mensaje de acceso correcto. Si no coinciden, muestra “Nombre de usuario o contraseña inválidos”.
La palomita verde confirma que el formato es aceptable; no que la cuenta exista. Las credenciales se verifican al enviar el formulario.


*/