# RBAC Auth Frontend

Frontend de un sistema de autenticación y autorización desarrollado para aplicaciones web modernas, enfocado en gestión de usuarios, roles y permisos dinámicos.

La aplicación funciona como una estructura base reutilizable para dashboards administrativos, plataformas SaaS y sistemas multiusuario con control de accesos avanzado.

---

## ✨ Características Principales

### 🔐 Autenticación
- Login con JWT
- Persistencia de sesión
- Protección de rutas
- Renderizado condicional basado en permisos

### 👥 Gestión de Usuarios
- Creación y administración de usuarios
- Edición y eliminación de cuentas
- Panel administrativo centralizado

### 🛡️ Sistema RBAC
- Gestión dinámica de roles
- Asignación de permisos
- Integración con CASL
- Control granular de accesos

### 🏢 Arquitectura Multi-tenant
- Soporte para múltiples entidades
- SuperAdmin global
- Administradores independientes por entidad

### ⚙️ Estructura Escalable
- Arquitectura modular
- Componentes reutilizables
- Base preparada para nuevos proyectos

---

## 🛠️ Stack Tecnológico

- Next.js 13
- React 18
- TypeScript
- Material UI (MUI)
- Redux Toolkit
- Axios
- CASL
- React Hook Form
- Yup
- React Hot Toast

---

## 🚀 Instalación

### Clonar el repositorio

```bash
git clone https://github.com/maurolores92/rbac-auth-system-front.git
```

### Instalar dependencias

```bash
npm install
```

---

## ⚙️ Variables de entorno

Crear un archivo `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

---

## ▶️ Ejecutar el proyecto

```bash
npm run dev
```

---

## 🧠 Arquitectura Frontend

El proyecto utiliza una arquitectura modular enfocada en:

- Escalabilidad
- Reutilización de componentes
- Gestión global de estado
- Renderizado condicional basado en permisos
- Integración desacoplada con API REST

---

## 📌 Casos de Uso

- SaaS Platforms
- Dashboards administrativos
- Sistemas empresariales
- Aplicaciones multiusuario
- Plataformas con control de accesos

---

## 📌 Funcionalidades Futuras

- Dark Mode
- OAuth Login
- 2FA
- Gestión avanzada de entidades
- Auditoría visual
- Notificaciones en tiempo real

---

## 👨‍💻 Autor

Desarrollado por Mauricio Lores

---

## 📄 Licencia

Este proyecto está licenciado bajo la licencia MIT.