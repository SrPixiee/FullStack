# PixieeMix API (Spring Boot 3.5 · Java 21 · MySQL 8.4)

Backend de PixieeMix adaptado desde el proyecto de ejemplo PokéStore. Incluye autenticación JWT,
usuarios/roles, catálogo de productos, categorías de tienda y **checkout sin pago** (órdenes quedan
`confirmado` con `pagoMetodo = sin_pago`).

```
pixieemix-backend-spring/
├── src/main/java/cl/duoc/pixieemix/   ← código fuente (paquete renombrado)
├── src/main/resources/application.yml ← configuración y Seeds
├── db/schema.sql · db/seed.sql        ← esquema y datos iniciales (opcionales)
├── docker-compose.yml                 ← MySQL de desarrollo en 127.0.0.1:3307
├── Dockerfile · docker-compose.prod.yml ← despliegue (mysql + api en :80)
└── .env.example                       ← plantilla de variables (copiar a .env)
```

## 1. Requisitos

- **JDK 21** (verificado con Eclipse Temurin 21).
- Maven 3.9 (o el wrapper del sistema). En IntelliJ: *File > Open...* y elige **esta carpeta**
  (`pixieemix-backend-spring`), no la del front. IntelliJ detecta el `pom.xml`; en
  *File > Project Structure > SDK* selecciona JDK 21.
- Docker (solo para el MySQL de desarrollo) o un MySQL local en el puerto 3307.

## 2. MySQL de desarrollo

```bash
docker compose up -d
docker compose logs -f mysql   # esperar a "ready for connections"
```

Crea la BD `pixieemix`, el usuario `pixieemix` / `pixiee3312` y publica MySQL **solo** en
`127.0.0.1:3307`. El volumen declarado es `pixieemix_mysql_data` (Docker lo prefija con el nombre
del proyecto). La primera vez, Docker ejecuta
`db/schema.sql` y `db/seed.sql`; si el volumen ya existediera, el `DataSeeder` de la app siembra
lo que falte cuando las tablas estén vacías.

Si usas MySQL instalado en el PC, define `DB_HOST`, `DB_PORT`, `DB_USER` y `DB_PASSWORD`
(en `.env` o en la configuración de ejecución de IntelliJ).

## 3. Ejecutar la API

```bash
mvn spring-boot:run
```

En IntelliJ: ejecuta la clase `cl.duoc.pixieemix.PixieemixApplication`
(*Run > Run 'PixieemixApplication'*). La API queda en `http://localhost:8080/api`.
Si prefieres empaquetar/arrancar desde cero:

```bash
mvn -DskipTests package
java -jar target/pixieemix-api-1.0.0.jar
```

Variables útiles (ver `.env.example`): `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`,
`JWT_SECRET` (mínimo 32 caracteres), `JWT_EXPIRATION_MINUTES`, `CORS_ORIGINS` (por defecto
`http://localhost:5173`), `SWAGGER_ENABLED`, `SPRING_PROFILES_ACTIVE` (por defecto `dev`) y
`ADMIN_EMAIL` / `ADMIN_PASSWORD` / `DEMO_*` para el seed.

> `ddl-auto: update` se deja para desarrollo; en producción usa `validate` con migraciones (Flyway).

## 4. Credenciales sembradas

Las contraseñas **nunca** se almacenan en texto plano: el seeder usa `BCryptPasswordEncoder` y
`db/seed.sql` contiene hashes `$2a$10$...`. La entidad `User` **no tiene campo `activo`**: las
cuatro cuentas quedan activas; si necesitas desactivarlas, añade la columna `activo` y filtra en
`JwtAuthFilter`/`AuthService`.

| Rol | Email | Contraseña |
|-----|-------|------------|
| ADMIN | `admin@pixieemix.com` | `Admin123` |
| USER | `jperez@pixieemix.com` | `User123` |
| USER | `mrojas@pixieemix.com` | `User123` |
| USER | `cbravo@pixieemix.com` | `User123` |

El registro público (`POST /api/auth/register`) siempre crea usuarios `USER`.

## 5. Catálogo sembrado

Categorías de tienda: `música`, `merch`, `accesorios`, `vinilos`, `cds`, `edición especial`.
10 productos con `sku` entero y `imageUrl` relativa (el front las sirve desde `public/imagenes`):

| sku | Producto | Precio CLP | Imagen |
|-----|----------|-----------|--------|
| 1001 | Vinilo Noches de Jazz | 24990 | `imagenes/vinilo.png` |
| 1002 | CD Remixes Vol. 2 | 8990 | `imagenes/cd.png` |
| 1003 | Camiseta oficial PixieeMix | 15990 | `imagenes/camiseta.png` |
| 1004 | Púa Gold | 2990 | `imagenes/puas.png` |
| 1005 | Póster Aurora Pop | 21990 | `imagenes/poster.png` |
| 1006 | Audífonos PixieeMix | 11990 | `imagenes/audifonos.png` |
| 1007 | CD Lo-Fi Sessions | 9990 | `imagenes/cd.png` |
| 1008 | Gorra bordada PixieeMix | 18990 | `imagenes/gorro.png` |
| 1009 | Vinilo Edición Dorada | 32990 | `imagenes/vinilo.png` |
| 1010 | Bocina portátil PixieeMix | 4990 | `imagenes/bocina.png` |

Todas esas rutas existen en `pixieemix-front-ts/public/imagenes/`. Si el admin deja `imageUrl`
vacío, el front usa `/imagenes/vinilo.png` como imagen por defecto.

## 6. Endpoints

| Método | Ruta | Acceso |
|--------|------|--------|
| GET | `/api/health` | Público |
| POST | `/api/auth/login` · `/api/auth/register` | Público |
| GET | `/api/auth/me` | Logueado |
| GET | `/api/products` · `/api/products/{id}` | Público |
| POST/PUT/DELETE | `/api/products/**` | ADMIN |
| GET | `/api/categories` · `/api/categories/{id}` | Público |
| POST/PUT/DELETE | `/api/categories/**` | ADMIN |
| GET/POST/PUT/DELETE | `/api/users/**` | ADMIN |
| GET | `/api/roles` | ADMIN |
| POST | `/api/orders` | Logueado |
| GET | `/api/orders/me` | Logueado |
| GET | `/api/orders` | ADMIN |

### Checkout sin pago

`POST /api/orders` recibe **solo** `{"items":[{"productId":1,"quantity":2}]}` y devuelve la orden
con `estado: "confirmado"` y `pagoMetodo: "sin_pago"`. Los DTOs no aceptan ningún dato de
pago. El total se calcula siempre en el servidor dentro de una transacción con
`SELECT ... FOR UPDATE` sobre el stock (descuento atómico y rollback si falla algo).

```bash
TOKEN=$(curl -s -X POST localhost:8080/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@pixieemix.com","password":"Admin123"}' | jq -r .token)
curl -H "Authorization: Bearer $TOKEN" localhost:8080/api/users
curl -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -X POST localhost:8080/api/orders \
  -d '{"items":[{"productId":1,"quantity":2}]}'
```

## 7. Swagger

Con el backend corriendo (perfil `dev` y `SWAGGER_ENABLED=true`):

- UI: http://localhost:8080/swagger-ui.html
- JSON: http://localhost:8080/v3/api-docs

Para endpoints protegidos: haz login, copia el `token` y pégalo en **Authorize 🔒** (sin `Bearer`).
En producción `SWAGGER_ENABLED=false` deja las rutas de documentación en 404.

## 8. Despliegue con Docker

```bash
# 1) Copiar y rellenar secretos reales (nunca versionar .env)
cp .env.example .env
#    JWT_SECRET (32+ chars), MYSQL_ROOT_PASSWORD, DB_PASSWORD, ADMIN_PASSWORD, DEMO_*_PASSWORD

# 2) Construir y levantar mysql + api
docker compose -f docker-compose.prod.yml --env-file .env up -d --build
```

- La API queda publicada en `http://<host>:80` (internamente 8080).
- MySQL **no publica ningún puerto** hacia fuera; usa la red interna del compose y el volumen
  `pixieemix_mysql_data_prod`.
- El `Dockerfile` es multi-stage: compila con `maven:3.9-eclipse-temurin-21`, ejecuta con
  `eclipse-temurin:21-jre` como usuario **no root** y expone 8080.
- `SPRING_PROFILES_ACTIVE=prod` y `CORS_ORIGINS=https://tu-dominio` deben configurarse en `.env`.
- Antes de producción: cambia las credenciales sembradas, usa HTTPS en el balanceador,
  `ddl-auto=validate` + Flyway, considera cookies `HttpOnly` para el JWT y rate limiting en login.

## 9. Seguridad ya cubierta

Contraseñas BCrypt, DTOs sin password, rol fijo USER en registro, validación de permisos en
Spring Security, JWT revalidado contra la BD en cada petición, total calculado en servidor,
locks de stock, CORS por whitelist, errores sin stack traces, imágenes solo `https://` o rutas
relativas `imagenes/...`, y MySQL de desarrollo limitado a `127.0.0.1`.

## Pruebas unitarias
```bash
./mvnw test
```
`JwtServiceTest` (generación y verificación de tokens) y `AuthServiceTest` (login, registro, renovación).

## Renovación de token
`POST /api/auth/refresh` (con un JWT vigente) devuelve un token nuevo. El frontend lo llama cada 30 minutos mientras haya sesión.
