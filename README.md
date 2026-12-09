# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## SafeRent Environment Setup

Set these environment variables before starting the Spring Boot backend:

- `DB_PASSWORD`: password for the local MySQL account used with the `saferent` database
- `JWT_SECRET`: a secret string of at least 32 bytes

PowerShell example:

```powershell
$env:DB_PASSWORD='<your-local-mysql-password>'
$env:JWT_SECRET='<a-random-secret-of-at-least-32-bytes>'
```

Do not commit real passwords or JWT secrets. The database name remains `saferent`.

## Existing database migration

For an existing MySQL database, apply `backend/db/migrations/001_expand_property_status_enum.sql`
followed by `backend/db/migrations/002_add_rejected_property_status.sql` and
`backend/db/migrations/003_expand_property_image_url.sql`.
Hibernate's `ddl-auto=update` does not add new values to an existing MySQL `ENUM` column.

## Run Commands

Frontend:

```powershell
cd E:\SafeRent\SafeRent-React
npm install
npm run dev
npm run build
```

Backend:

```powershell
cd E:\SafeRent\SafeRent-React\backend
.\mvnw.cmd spring-boot:run
.\mvnw.cmd test
.\mvnw.cmd clean compile
```
