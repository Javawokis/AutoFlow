-- =====================================================================
-- AutoFlow | Script 1: esquema de la base de datos (MySQL 8.x), 10 tablas
-- Basado en las pantallas del Figma: Registro, Productos, Carrito,
-- Checkout, Contacto y Administración.
-- OJO: la primera línea BORRA la base si ya existe. Úsalo solo en desarrollo.
-- =====================================================================

DROP DATABASE IF EXISTS autoflow;

-- utf8mb4 permite acentos, ñ y emojis sin problemas
CREATE DATABASE autoflow
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE autoflow;

-- ROL: roles del sistema (ADMIN, CLIENTE)
CREATE TABLE rol (
    id      BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre  VARCHAR(30) NOT NULL,
    CONSTRAINT uq_rol_nombre UNIQUE (nombre)
) ENGINE = InnoDB;

-- USUARIO: personas que se registran (pantalla "Crea tu cuenta").
-- El email es el nombre de usuario, por eso es UNIQUE.
-- Solo se guarda el hash de la contraseña, nunca la contraseña.
CREATE TABLE usuario (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo  VARCHAR(120) NOT NULL,
    telefono         VARCHAR(15)  NOT NULL,
    email            VARCHAR(150) NOT NULL,
    password_hash    VARCHAR(255) NOT NULL,
    rol_id           BIGINT       NOT NULL,
    activo           BOOLEAN      NOT NULL DEFAULT TRUE,
    fecha_registro   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_usuario_email UNIQUE (email),
    CONSTRAINT fk_usuario_rol FOREIGN KEY (rol_id) REFERENCES rol (id)
) ENGINE = InnoDB;

-- COMERCIO: la PyME de cada cliente (Administración > Comercios)
CREATE TABLE comercio (
    id                    BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id            BIGINT       NOT NULL,
    nombre                VARCHAR(120) NOT NULL,
    giro                  VARCHAR(80),
    plataforma_ecommerce  VARCHAR(50),
    pais                  CHAR(2)      NOT NULL DEFAULT 'MX',
    ciudad                VARCHAR(80),
    fecha_creacion        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_comercio_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuario (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- PRODUCTO: planes y módulos. codigo = AF-001, AF-002...
-- precio SIEMPRE con IVA incluido. DECIMAL (no FLOAT) para dinero.
CREATE TABLE producto (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    codigo         VARCHAR(10)              NOT NULL,
    tipo           ENUM('PLAN', 'MODULO')   NOT NULL,
    nombre         VARCHAR(80)              NOT NULL,
    descripcion    VARCHAR(255)             NOT NULL,
    precio         DECIMAL(10,2)            NOT NULL,
    moneda         CHAR(3)                  NOT NULL DEFAULT 'MXN',
    periodicidad   ENUM('MENSUAL', 'UNICO') NOT NULL DEFAULT 'MENSUAL',
    icono          VARCHAR(50),
    destacado      BOOLEAN                  NOT NULL DEFAULT FALSE,
    etiqueta       VARCHAR(40),
    activo         BOOLEAN                  NOT NULL DEFAULT TRUE,
    fecha_creacion DATETIME                 NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_producto_codigo UNIQUE (codigo),
    CONSTRAINT uq_producto_nombre UNIQUE (nombre),
    CONSTRAINT chk_producto_precio CHECK (precio >= 0)
) ENGINE = InnoDB;

-- PRODUCTO_CARACTERISTICA: los checks de cada tarjeta
CREATE TABLE producto_caracteristica (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    producto_id  BIGINT       NOT NULL,
    texto        VARCHAR(150) NOT NULL,
    orden        TINYINT      NOT NULL DEFAULT 0,
    CONSTRAINT fk_caracteristica_producto FOREIGN KEY (producto_id)
        REFERENCES producto (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- DATOS_FACTURACION: datos que pide el Checkout.
-- Para facturar de verdad también se necesita el RFC (el Figma aún no lo pide).
CREATE TABLE datos_facturacion (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id       BIGINT       NOT NULL,
    nombre_completo  VARCHAR(120) NOT NULL,
    email            VARCHAR(150) NOT NULL,
    uso_cfdi         VARCHAR(60)  NOT NULL,
    calle            VARCHAR(150) NOT NULL,
    ciudad           VARCHAR(80)  NOT NULL,
    codigo_postal    CHAR(5)      NOT NULL,
    fecha_creacion   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_facturacion_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuario (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- PEDIDO: es carrito (estado CARRITO) y compra.
-- metodo_pago es NULL mientras sea carrito.
-- NUNCA se guarda número de tarjeta ni CVV.
-- total con IVA incluido.
CREATE TABLE pedido (
    id                    BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id            BIGINT         NOT NULL,
    comercio_id           BIGINT,
    datos_facturacion_id  BIGINT,
    estado                ENUM('CARRITO', 'PENDIENTE', 'PAGADO', 'CANCELADO')
                                         NOT NULL DEFAULT 'CARRITO',
    metodo_pago           ENUM('TARJETA', 'PAYPAL', 'TRANSFERENCIA'),
    total                 DECIMAL(10,2)  NOT NULL DEFAULT 0,
    fecha_creacion        DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_confirmacion    DATETIME,
    CONSTRAINT fk_pedido_usuario     FOREIGN KEY (usuario_id)
        REFERENCES usuario (id),
    CONSTRAINT fk_pedido_comercio    FOREIGN KEY (comercio_id)
        REFERENCES comercio (id) ON DELETE SET NULL,
    CONSTRAINT fk_pedido_facturacion FOREIGN KEY (datos_facturacion_id)
        REFERENCES datos_facturacion (id) ON DELETE SET NULL,
    CONSTRAINT chk_pedido_total CHECK (total >= 0),
    INDEX idx_pedido_usuario_estado (usuario_id, estado)
) ENGINE = InnoDB;

-- DETALLE_PEDIDO: cada renglón del carrito o pedido.
-- cantidad = 1 por defecto (el Figma muestra 1 suscripción por producto).
-- precio_unitario guarda el precio del momento de la compra.
CREATE TABLE detalle_pedido (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    pedido_id        BIGINT        NOT NULL,
    producto_id      BIGINT        NOT NULL,
    cantidad         INT           NOT NULL DEFAULT 1,
    precio_unitario  DECIMAL(10,2) NOT NULL,
    CONSTRAINT uq_detalle_pedido_producto UNIQUE (pedido_id, producto_id),
    CONSTRAINT fk_detalle_pedido   FOREIGN KEY (pedido_id)
        REFERENCES pedido (id) ON DELETE CASCADE,
    CONSTRAINT fk_detalle_producto FOREIGN KEY (producto_id)
        REFERENCES producto (id),
    CONSTRAINT chk_detalle_cantidad CHECK (cantidad > 0),
    CONSTRAINT chk_detalle_precio   CHECK (precio_unitario >= 0)
) ENGINE = InnoDB;

-- RESENA: comentarios sobre la experiencia (alcance 4)
CREATE TABLE resena (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id    BIGINT        NOT NULL,
    calificacion  TINYINT       NOT NULL,
    comentario    VARCHAR(500)  NOT NULL,
    visible       BOOLEAN       NOT NULL DEFAULT TRUE,
    fecha         DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_resena_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuario (id) ON DELETE CASCADE,
    CONSTRAINT chk_resena_calificacion CHECK (calificacion BETWEEN 1 AND 5)
) ENGINE = InnoDB;

-- MENSAJE_CONTACTO: formulario "Cuéntanos sobre tu negocio"
CREATE TABLE mensaje_contacto (
    id                 BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre             VARCHAR(120)  NOT NULL,
    email              VARCHAR(150)  NOT NULL,
    nombre_comercio    VARCHAR(120),
    motivo             VARCHAR(80)   NOT NULL,
    mensaje            VARCHAR(1000) NOT NULL,
    acepta_privacidad  BOOLEAN       NOT NULL DEFAULT FALSE,
    atendido           BOOLEAN       NOT NULL DEFAULT FALSE,
    fecha              DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB;