# 🔐 Botica Nova Salud - API REST

API completa con sistema de autenticación robusto: **3 intentos de login**, **bloqueo de cuenta** y **recuperación por token vía correo**.

---

## 📁 Estructura


mi_api/
│── node_modules/
│── src/
│   │── config/
│   │   │── database.js
│   │   │── email.js
│   │   └── initDatabase.js
│   │
│   │── controller/
│   │   │── alertaController.js
│   │   │── authController.js
│   │   │── categoriaController.js
│   │   │── permisoController.js
│   │   │── productoController.js
│   │   └── ventaController.js
│   │
│   │── middleware/
│   │   │── auth.js
│   │   └── validate.js
│   │
│   │── models/
│   │   │── alertaModel.js
│   │   │── categoriaModel.js
│   │   │── permisoModel.js
│   │   │── productoModel.js
│   │   │── userModel.js
│   │   └── ventaModel.js
│   │
│   │── routes/
│   │   │── alertaRoutes.js
│   │   │── authRoutes.js
│   │   │── categoriaRoutes.js
│   │   │── permisoRoutes.js
│   │   │── productoRoutes.js
│   │   └── ventaRoutes.js
│   │
│   └── app.js
│
│── .dockerignore
│── .env
│── docker-compose.yml
│── Dockerfile
│── package-lock.json
└── package.json




documentacion 
# 🧪 Guía de Pruebas - Thunder Client / Postman

&gt; Base URL: `http://localhost:3000/api`

---

## 🔐 AUTENTICACIÓN (Sin token)

### 1. Login - Admin (correcto)
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@botica.com",
  "password": "admin123"
}

### 2. Login - Contraseña incorrecta (1er intento)
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@botica.com",
  "password": "mala123"
}

### 3. Login - Contraseña incorrecta (2do intento)
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@botica.com",
  "password": "otramala"
}

### 4. Login - Contraseña incorrecta (3er intento → BLOQUEA CUENTA)
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@botica.com",
  "password": "ultimamala"
}

### 5. Verificar estado de cuenta
POST http://localhost:3000/api/auth/estado
Content-Type: application/json

{
  "email": "admin@botica.com"
}

### 6. Solicitar token de recuperación (cuenta bloqueada)
POST http://localhost:3000/api/auth/recuperar
Content-Type: application/json

{
  "email": "admin@botica.com"
}

### 7. Desbloquear cuenta con token
POST http://localhost:3000/api/auth/desbloquear
Content-Type: application/json

{
  "token": "PegaAquiElTokenDelCorreo"
}

---

## 👤 ADMIN (Requiere token JWT en Header)

&gt; Header para todas las peticiones de admin:
&gt; Authorization: Bearer TU_TOKEN_JWT_AQUI

### Crear usuario vendedor
POST http://localhost:3000/api/auth/register
Content-Type: application/json
Authorization: Bearer TU_TOKEN_JWT

{
  "nombre": "Juan Vendedor",
  "email": "vendedor@botica.com",
  "password": "vendedor123",
  "rol": "vendedor"
}

### Listar todos los usuarios
GET http://localhost:3000/api/auth/users
Authorization: Bearer TU_TOKEN_JWT

### Ver mi perfil
GET http://localhost:3000/api/auth/me
Authorization: Bearer TU_TOKEN_JWT

---

### 📦 PRODUCTOS (Admin puede todo)

### Listar todos los productos
GET http://localhost:3000/api/productos
Authorization: Bearer TU_TOKEN_JWT

### Buscar producto por nombre/código
GET http://localhost:3000/api/productos?search=paracetamol
Authorization: Bearer TU_TOKEN_JWT

### Ver producto por ID
GET http://localhost:3000/api/productos/1
Authorization: Bearer TU_TOKEN_JWT

### Crear producto
POST http://localhost:3000/api/productos
Content-Type: application/json
Authorization: Bearer TU_TOKEN_JWT

{
  "codigo": "PARA001",
  "nombre": "Paracetamol 500mg",
  "descripcion": "Analgésico y antipirético",
  "categoria_id": 1,
  "precio_compra": 5.50,
  "precio_venta": 12.00,
  "stock": 100,
  "stock_minimo": 20,
  "unidad_medida": "caja",
  "fecha_vencimiento": "2027-12-31",
  "proveedor": "Farmacéutica Peruana"
}

### Actualizar producto
PUT http://localhost:3000/api/productos/1
Content-Type: application/json
Authorization: Bearer TU_TOKEN_JWT

{
  "nombre": "Paracetamol 500mg - Actualizado",
  "descripcion": "Analgésico",
  "categoria_id": 1,
  "precio_compra": 6.00,
  "precio_venta": 13.00,
  "stock": 150,
  "stock_minimo": 25,
  "unidad_medida": "caja",
  "fecha_vencimiento": "2027-12-31",
  "proveedor": "Farmacéutica Peruana"
}

### Eliminar producto (soft delete)
DELETE http://localhost:3000/api/productos/1
Authorization: Bearer TU_TOKEN_JWT

### Ver productos con bajo stock
GET http://localhost:3000/api/productos/bajo-stock
Authorization: Bearer TU_TOKEN_JWT

### Ver productos próximos a vencer
GET http://localhost:3000/api/productos/proximos-vencer
Authorization: Bearer TU_TOKEN_JWT

---

### 🛒 VENTAS (Admin puede ver todo)

### Listar todas las ventas
GET http://localhost:3000/api/ventas
Authorization: Bearer TU_TOKEN_JWT

### Ver venta por ID
GET http://localhost:3000/api/ventas/1
Authorization: Bearer TU_TOKEN_JWT

### Ver resumen diario
GET http://localhost:3000/api/ventas/resumen-diario
Authorization: Bearer TU_TOKEN_JWT

### Registrar venta
POST http://localhost:3000/api/ventas
Content-Type: application/json
Authorization: Bearer TU_TOKEN_JWT

{
  "productos": [
    {
      "producto_id": 1,
      "cantidad": 2
    },
    {
      "producto_id": 2,
      "cantidad": 1
    }
  ],
  "cliente_nombre": "María Pérez",
  "cliente_documento": "12345678",
  "descuento": 5.00,
  "metodo_pago": "efectivo"
}

### Anular venta
PUT http://localhost:3000/api/ventas/anular/1
Authorization: Bearer TU_TOKEN_JWT

---

### 🔔 ALERTAS

### Ver todas las alertas
GET http://localhost:3000/api/alertas
Authorization: Bearer TU_TOKEN_JWT

### Ver solo alertas no leídas
GET http://localhost:3000/api/alertas?no_leidas=true
Authorization: Bearer TU_TOKEN_JWT

### Generar alertas automáticas
POST http://localhost:3000/api/alertas/generar
Authorization: Bearer TU_TOKEN_JWT

### Marcar alerta como leída
PUT http://localhost:3000/api/alertas/leer/1
Authorization: Bearer TU_TOKEN_JWT

### Marcar todas como leídas
PUT http://localhost:3000/api/alertas/leer-todas
Authorization: Bearer TU_TOKEN_JWT

### Eliminar alerta
DELETE http://localhost:3000/api/alertas/1
Authorization: Bearer TU_TOKEN_JWT

---

### 🏷️ CATEGORÍAS (Solo Admin)

### Listar categorías
GET http://localhost:3000/api/categorias
Authorization: Bearer TU_TOKEN_JWT

### Crear categoría
POST http://localhost:3000/api/categorias
Content-Type: application/json
Authorization: Bearer TU_TOKEN_JWT

{
  "nombre": "Dermocosmética",
  "descripcion": "Productos para el cuidado de la piel"
}

### Actualizar categoría
PUT http://localhost:3000/api/categorias/1
Content-Type: application/json
Authorization: Bearer TU_TOKEN_JWT

{
  "nombre": "Dermocosmética - Actualizado",
  "descripcion": "Cuidado de la piel"
}

### Eliminar categoría
DELETE http://localhost:3000/api/categorias/1
Authorization: Bearer TU_TOKEN_JWT

---

## 👤 VENDEDOR (Requiere token JWT)

&gt; Primero loguearse como vendedor:
&gt; POST http://localhost:3000/api/auth/login
&gt; { "email": "vendedor@botica.com", "password": "vendedor123" }

### Ver mi perfil
GET http://localhost:3000/api/auth/me
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

---

### 📦 PRODUCTOS (Vendedor - Solo lectura + búsqueda rápida)

### Listar productos
GET http://localhost:3000/api/productos
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

### Búsqueda rápida de productos (para atención al cliente)
GET http://localhost:3000/api/productos?search=paracetamol
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

### Ver producto por ID
GET http://localhost:3000/api/productos/1
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

### Ver productos con bajo stock
GET http://localhost:3000/api/productos/bajo-stock
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

### Ver productos próximos a vencer
GET http://localhost:3000/api/productos/proximos-vencer
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

---

### 🛒 VENTAS (Vendedor - Crear y ver sus ventas)

### Listar ventas
GET http://localhost:3000/api/ventas
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

### Ver venta por ID
GET http://localhost:3000/api/ventas/1
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

### Registrar venta (Flujo principal del vendedor)
POST http://localhost:3000/api/ventas
Content-Type: application/json
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

{
  "productos": [
    {
      "producto_id": 1,
      "cantidad": 3
    }
  ],
  "cliente_nombre": "Carlos López",
  "cliente_documento": "87654321",
  "descuento": 0,
  "metodo_pago": "efectivo"
}

### Ver resumen diario
GET http://localhost:3000/api/ventas/resumen-diario
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

---

### 🔔 ALERTAS (Vendedor - Solo ver)

### Ver alertas
GET http://localhost:3000/api/alertas
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

### Ver solo no leídas
GET http://localhost:3000/api/alertas?no_leidas=true
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

---

### 🏷️ CATEGORÍAS (Vendedor - Solo lectura)

### Listar categorías
GET http://localhost:3000/api/categorias
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

---

## ❌ PRUEBAS DE PERMISOS (Vendedor intentando acciones de Admin)

### Vendedor intenta crear usuario -&gt; Debe dar 403 Forbidden
POST http://localhost:3000/api/auth/register
Content-Type: application/json
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

{
  "nombre": "Hacker",
  "email": "hacker@test.com",
  "password": "123456",
  "rol": "admin"
}

### Vendedor intenta crear producto -&gt; Debe dar 403 Forbidden
POST http://localhost:3000/api/productos
Content-Type: application/json
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

{
  "codigo": "HACK001",
  "nombre": "Producto Hackeado",
  "precio_compra": 1,
  "precio_venta": 2,
  "stock": 10
}

### Vendedor intenta eliminar producto -&gt; Debe dar 403 Forbidden
DELETE http://localhost:3000/api/productos/1
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

### Vendedor intenta crear categoría -&gt; Debe dar 403 Forbidden
POST http://localhost:3000/api/categorias
Content-Type: application/json
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

{
  "nombre": "Categoría Hackeada",
  "descripcion": "..."
}

### Vendedor intenta anular venta -&gt; Debe dar 403 Forbidden
PUT http://localhost:3000/api/ventas/anular/1
Authorization: Bearer TU_TOKEN_JWT_VENDEDOR

---

## 🔄 FLUJO COMPLETO DE PRUEBA

1. POST /api/auth/login (admin correcto)          -&gt; Obtener token
2. POST /api/auth/register (crear vendedor)       -&gt; Crear vendedor
3. POST /api/auth/login (vendedor correcto)       -&gt; Obtener token vendedor
4. GET  /api/productos (como vendedor)            -&gt; Ver productos
5. POST /api/ventas (como vendedor)               -&gt; Registrar venta
6. GET  /api/ventas (como vendedor)               -&gt; Ver historial
7. GET  /api/alertas (como vendedor)              -&gt; Ver alertas
8. POST /api/productos (como vendedor)            -&gt; ❌ 403 Forbidden
9. POST /api/auth/login (admin, 3 veces mal)      -&gt; 🔒 Cuenta bloqueada
10. POST /api/auth/estado                         -&gt; Ver bloqueo
11. POST /api/auth/recuperar                      -&gt; Solicitar token
12. POST /api/auth/desbloquear                    -&gt; Desbloquear
13. POST /api/auth/login (admin correcto)         -&gt; ✅ Login exitoso

---

## 📊 CHECKLIST DE FUNCIONALIDADES

| Módulo | Funcionalidad | Admin | Vendedor |
|--------|--------------|-------|----------|
| Seguridad | Login | ✅ | ✅ |
| | Bloqueo por 3 intentos | ✅ | ✅ |
| | Recuperación por token | ✅ | ✅ |
| | Crear usuarios | ✅ | ❌ 403 |
| | Ver todos los usuarios | ✅ | ❌ 403 |
| Inventario | Listar productos | ✅ | ✅ |
| | Buscar productos | ✅ | ✅ |
| | Crear producto | ✅ | ❌ 403 |
| | Editar producto | ✅ | ❌ 403 |
| | Eliminar producto | ✅ | ❌ 403 |
| | Ver bajo stock | ✅ | ✅ |
| | Ver próximos a vencer | ✅ | ✅ |
| Ventas | Registrar venta | ✅ | ✅ |
| | Ver historial | ✅ | ✅ |
| | Anular venta | ✅ | ❌ 403 |
| | Ver resumen diario | ✅ | ✅ |
| Alertas | Ver alertas | ✅ | ✅ |
| | Generar alertas | ✅ | ✅ |
| | Marcar leídas | ✅ | ✅ |
| Categorías | Listar | ✅ | ✅ |
| | Crear/Editar/Eliminar | ✅ | ❌ 403 |

# 1. Construir la imagen
docker build -t botica-api .

# 2. Ejecutar el contenedor
docker run -d -p 3000:3000 --env-file .env --name botica-api botica-api

# O con docker-compose (recomendado)
docker-compose up -d

# Ver logs
docker logs -f botica-api

# Detener
docker-compose down