# RBAC Auth

[![CI](https://github.com/maurolores92/rbac-auth-system-front/actions/workflows/ci.yml/badge.svg)](https://github.com/maurolores92/rbac-auth-system-front/actions/workflows/ci.yml)

Panel para administrar usuarios, roles y permisos de sistemas multi-equipo, con sesiones seguras y auditoría.

La API está en [rbac-auth-system-backend](https://github.com/maurolores92/rbac-auth-system-backend) (NestJS + PostgreSQL).

![Roles y permisos](docs/roles.png)

## Probarlo en un minuto

**[Abrir la demo](https://rbac-auth-system-front.vercel.app)** y elegir **Probar la demo**.

El **modo demo** funciona sin backend: responde desde el navegador con las mismas reglas que la API. Desde el botón **Ver como** se cambia de persona, para ver la aplicación con los permisos de cada rol.

```bash
git clone https://github.com/maurolores92/rbac-auth-system-front.git
cd rbac-auth-system-front
npm install
npm run dev
```

Abrí <http://localhost:3000> y elegí **Probar la demo**.

Para usarlo con la API, copiá `.env.example` como `.env.local` y levantá el [backend](https://github.com/maurolores92/rbac-auth-system-backend).

## Qué se puede hacer

- **Usuarios:** crear, editar, activar, restablecer contraseñas; con búsqueda, filtros y páginas resueltos por la API.
- **Roles a medida**, con selección de permisos por grupo y una tabla que compara todos los roles.
- **Auditoría** de ingresos y cambios, con el detalle de qué se modificó.
- **Mi cuenta:** cambiar la contraseña y cerrar sesiones de otros dispositivos.
- **Equipos:** quien es superadmin ve todos y puede suspenderlos.
- Tema claro y oscuro, y diseño adaptado a celulares.

| Editar un rol              | Usuarios                         |
| -------------------------- | -------------------------------- |
| ![Rol](docs/rol.png)       | ![Usuarios](docs/usuarios.png)   |
| **Panel**                  | **Auditoría, en tema oscuro**    |
| ![Panel](docs/panel.png)   | ![Auditoría](docs/auditoria.png) |
| **Mi cuenta**              | **Ingreso**                      |
| ![Cuenta](docs/cuenta.png) | ![Ingreso](docs/login.png)       |

## Tecnologías

Next.js 16 · React 19 · TypeScript · MUI 9 · TanStack Query · React Hook Form · Zod · Vitest · Playwright

## Cómo está organizado

```
src/
├── @core/       Tema y diseño base (plantilla Vuexy, recortada a lo que se usa)
├── components/  Componentes compartidos
├── context/     Sesión de la persona conectada
├── demo/        API simulada en el navegador
├── hooks/       Permisos, listas paginadas y avisos
├── lib/         Funciones puras, con pruebas unitarias
├── services/    Llamadas a la API
└── views/       Pantallas
```

Algunas decisiones:

- **El token de acceso vive solo en memoria.** Al recargar se recupera la sesión con una cookie que JavaScript no puede leer ([`session.ts`](src/lib/session.ts)).
- **Renovación transparente:** si varios pedidos encuentran el token vencido, se renueva una sola vez y se repiten. Un corte de red no cierra la sesión ([`http.ts`](src/services/http.ts)).
- **La interfaz oculta, la API autoriza.** Los permisos deciden qué se muestra; si cambian mientras alguien usa la aplicación, la pantalla se actualiza sin volver a ingresar.
- **La demo es un adaptador de axios**, así que el resto del código no sabe que existe ([`demo/`](src/demo)). Las pruebas de navegador reutilizan sus reglas.

## Comandos

| Comando                      | Qué hace                                   |
| ---------------------------- | ------------------------------------------ |
| `npm run dev`                | Servidor de desarrollo                     |
| `npm run build` · `start`    | Versión de producción                      |
| `npm test`                   | Pruebas unitarias                          |
| `npm run test:e2e`           | Pruebas en el navegador                    |
| `npm run lint` · `typecheck` | Análisis estático                          |
| `npm run screenshots`        | Regenera las capturas de este README       |
| `npm run build:icons`        | Actualiza los íconos que usa la aplicación |

Con Docker: `docker compose up --build`.

## Créditos

Desarrollado por [Mauricio Lores](https://github.com/maurolores92). El diseño parte de la plantilla comercial [Vuexy](https://themeforest.net/item/vuexy-vuejs-html-laravel-admin-dashboard-template/23328599). La uso con una licencia comprada; la plantilla no es de mi autoría y conserva su propia licencia.
