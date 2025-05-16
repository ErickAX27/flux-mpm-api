# Development Projects Monitor API

## Arquitectura del Proyecto

Este proyecto sigue un patrón de Arquitectura Hexagonal (también conocida como Puertos y Adaptadores) con la siguiente estructura:

```
src/
├── features/          # Módulos verticales (características)
│   └── [feature]/     # Ej: auth, users, todos, etc.
│       ├── domain/        # Entidades de dominio, objetos de valor, servicios de dominio
│       ├── application/   # Casos de uso, servicios de aplicación
│       └── infrastructure/ # Adaptadores, implementaciones de repositorios
│
└── shared/            # Código compartido entre características
    ├── domain/        # Lógica de dominio compartida
    ├── application/   # Servicios de aplicación compartidos
    └── infrastructure/ # Componentes de infraestructura compartidos
```

### Principios de Arquitectura

1. **Diseño Dirigido por el Dominio**: La capa de dominio contiene la lógica de negocio central y está libre de dependencias de frameworks.
2. **Inversión de Control**: Las dependencias fluyen hacia adentro, con el dominio en el centro.
3. **Separación de Responsabilidades**: Cada capa tiene una responsabilidad específica.
4. **Organización Basada en Características**: El código está organizado por características en lugar de por capas técnicas.

## Configuración de ESLint y Prettier

Este proyecto utiliza ESLint y Prettier para mantener la calidad y consistencia del código.

### Reglas de ESLint

- **Formato y Estilo**:

  - Comillas simples para cadenas de texto
  - Sin punto y coma
  - Siempre terminar archivos con una nueva línea
  - Sin comas finales en objetos y arrays
  - Indentación de 2 espacios

- **Convenciones de Nomenclatura**:

  - Clases, Interfaces, Tipos y Enums utilizan PascalCase
  - Funciones, variables, propiedades y parámetros utilizan camelCase
  - Nombres de archivos utilizan snake_case

- **Reglas de TypeScript**:

  - Se requieren tipos de retorno explícitos para funciones
  - No se permite el uso del tipo `any`
  - No se permiten variables sin usar

- **Documentación**:
  - JSDoc requerido para funciones, métodos y clases
  - Se requieren descripciones, documentación de parámetros y documentación de valores de retorno

## Soporte Multi-idioma (i18n)

Este proyecto incluye soporte para múltiples idiomas. La configuración actual soporta español e inglés.

### Estructura de Archivos

```
i18n/
└── locales/
    ├── es.json       # Traducciones en español
    └── en.json       # Traducciones en inglés
```

## Guía para Commits

Este proyecto sigue la especificación [Conventional Commits](https://www.conventionalcommits.org/) para los mensajes de commit. Cada mensaje de commit debe estructurarse de la siguiente manera:

```
<tipo>[ámbito opcional]: <descripción>

[cuerpo opcional]

[pie(s) opcional(es)]
```

### Tipos

- **feat**: Una nueva característica
- **fix**: Corrección de un error
- **docs**: Cambios en la documentación
- **style**: Cambios que no afectan el significado del código (formato, etc.)
- **refactor**: Un cambio de código que no corrige un error ni añade una característica
- **perf**: Un cambio de código que mejora el rendimiento
- **test**: Adición de pruebas faltantes o corrección de pruebas existentes
- **build**: Cambios que afectan al sistema de construcción o dependencias externas
- **ci**: Cambios en archivos y scripts de configuración de CI
- **chore**: Otros cambios que no modifican archivos src o test

### Validación de Commits con Husky

Este proyecto utiliza Husky para validar automáticamente los mensajes de commit y asegurar que cumplan con la especificación de Conventional Commits.

## Instalación y Ejecución

```bash
# Instalar dependencias
npm install

# Iniciar en modo desarrollo
npm run dev

# Ejecutar pruebas
npm test

# Lint y formateo
npm run lint
npm run format
```
