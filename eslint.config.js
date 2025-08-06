import { configApp } from '@adonisjs/eslint-config'
import jsdoc from 'eslint-plugin-jsdoc'
import importPlugin from 'eslint-plugin-import'
import hexagonalArchitecture from 'eslint-plugin-hexagonal-architecture'

export default [
  ...configApp(),
  {
    ignores: [
      'build/',
      'coverage/',
      'node_modules/',
      'start/',
      'config/',
      'start/env.ts',
      'start/kernel.ts',
      'node_modules/**',
      'config/**',
      'bin/**',
      'adonisrc.ts',
      'public/**'
    ],
    plugins: {
      jsdoc,
      import: importPlugin
    },
    rules: {
      // Quotes and formatting
      quotes: ['error', 'single'],
      semi: ['error', 'never'],
      'eol-last': ['error', 'always'],
      'comma-dangle': ['error', 'never'],
      indent: ['error', 2],

      // Console rules
      'no-console': [
        'error',
        {
          allow: ['error']
        }
      ],

      // Overriding Prettier rules to ensure no trailing commas
      'prettier/prettier': [
        'error',
        {
          singleQuote: true,
          semi: false,
          trailingComma: 'none',
          printWidth: 100,
          tabWidth: 2,
          endOfLine: 'lf'
        }
      ],

      // Naming conventions
      camelcase: ['error', { properties: 'always' }],
      '@typescript-eslint/naming-convention': [
        'error',
        // Classes, interfaces, types, and enums use PascalCase
        {
          selector: ['class', 'interface', 'typeAlias', 'enum'],
          format: ['PascalCase']
        },
        // Functions, variables, parameters use camelCase
        {
          selector: ['function', 'variable', 'parameter'],
          format: ['camelCase'],
          leadingUnderscore: 'allow'
        }
      ],

      // TypeScript specific rules
      '@typescript-eslint/explicit-function-return-type': ['error'],
      '@typescript-eslint/no-explicit-any': ['error'],
      '@typescript-eslint/no-unused-vars': ['error'],

      // JSDoc documentation
      'jsdoc/require-jsdoc': [
        'error',
        {
          require: {
            FunctionDeclaration: true,
            MethodDefinition: true,
            ClassDeclaration: true,
            ArrowFunctionExpression: false,
            FunctionExpression: false
          }
        }
      ],
      'jsdoc/require-description': ['error'],
      'jsdoc/require-param': ['error'],
      'jsdoc/require-param-description': ['error'],
      'jsdoc/require-returns': ['error'],
      'jsdoc/require-returns-description': ['error'],

      // Import organization
      'import/order': 'off'
    },
    settings: {
      jsdoc: {
        mode: 'typescript'
      }
    }
  },
  {
    files: ['**/database/migrations/**/*.ts'],
    rules: {
      'jsdoc/require-jsdoc': 'off',
      'jsdoc/require-description': 'off',
      'jsdoc/require-param': 'off',
      'jsdoc/require-param-description': 'off',
      'jsdoc/require-returns': 'off',
      'jsdoc/require-returns-description': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off'
    }
  },
  {
    files: ['**/app/exceptions/**/*.ts'],
    rules: {
      'jsdoc/require-jsdoc': 'off',
      'jsdoc/require-description': 'off',
      'jsdoc/require-param': 'off',
      'jsdoc/require-param-description': 'off',
      'jsdoc/require-returns': 'off',
      'jsdoc/require-returns-description': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off'
    }
  },
  {
    files: ['**/app/middleware/**/*.ts'],
    rules: {
      'jsdoc/require-jsdoc': 'off',
      'jsdoc/require-description': 'off',
      'jsdoc/require-param': 'off',
      'jsdoc/require-param-description': 'off',
      'jsdoc/require-returns': 'off',
      'jsdoc/require-returns-description': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off'
    }
  },
  {
    files: ['**/app/controllers/**/*.ts'],
    rules: {
      'jsdoc/require-jsdoc': 'off',
      'jsdoc/require-description': 'off',
      'jsdoc/require-param': 'off',
      'jsdoc/require-param-description': 'off',
      'jsdoc/require-returns': 'off',
      'jsdoc/require-returns-description': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off'
    }
  },
  {
    files: ['**/app/models/**/*.ts'],
    rules: {
      'jsdoc/require-jsdoc': 'off',
      'jsdoc/require-description': 'off',
      'jsdoc/require-param': 'off',
      'jsdoc/require-param-description': 'off',
      'jsdoc/require-returns': 'off',
      'jsdoc/require-returns-description': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off'
    }
  },
  {
    files: ['**/src/**/*.ts'],
    rules: {
      // Filename convention (kebab-case)
      '@unicorn/filename-case': [
        'error',
        {
          case: 'kebabCase'
        }
      ]
    }
  },
  // Configuración específica para la arquitectura hexagonal (solo en src)
  // Deshabilitar reglas de indentación para archivos problemáticos
  {
    files: [
      'src/features/branch/infrastructure/repositories/branch.repository.ts',
      'src/features/groups/infrastructure/repositories/gitlab-group.repository.ts',
      'src/features/repository/infrastructure/repositories/repository.repository.ts'
    ],
    rules: {
      indent: 'off',
      '@typescript-eslint/indent': 'off',
      'prettier/prettier': 'off'
    }
  },
  {
    files: ['src/**/*.ts'],
    plugins: {
      'hexagonal-architecture': hexagonalArchitecture
    },
    rules: {
      'hexagonal-architecture/enforce': 'error'
    },
    settings: {
      'hexagonal-architecture': {
        // Cada slice vertical tendrá su propia estructura hexagonal
        domainLayer: ['src/features/*/domain/**/*', 'src/shared/domain/**/*'],
        applicationLayer: ['src/features/*/application/**/*', 'src/shared/application/**/*'],
        infrastructureLayer: [
          'src/features/*/infrastructure/**/*',
          'src/shared/infrastructure/**/*'
        ],
        portsLayer: ['src/features/*/ports/**/*', 'src/shared/ports/**/*']
      }
    }
  }
]
