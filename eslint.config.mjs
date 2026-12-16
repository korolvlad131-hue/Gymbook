import js from "@eslint/js";
import tseslint from "typescript-eslint";
import globals from "globals";

export default [
    {
        ignores: [
            "**/node_modules/**",
            "**/dist/**",
            "**/build/**",
            "**/.expo/**",
            "**/coverage/**",
            "**/generated/**",
            "**/android/**",
            "**/ios/**",
            "server/.agents/**",
            "server/.claude/**",
            "server/.cursor/**",
            "server/.devin/**",
            "server/migrations/snapshots/**",
            "server/src/prisma/contract.d.ts"
        ]
    },

    js.configs.recommended,
    ...tseslint.configs.recommended,

    {
        files: ["interface/**/*.{js,jsx,ts,tsx}"],
        languageOptions: {
            globals: {
                ...globals.browser,
                ...globals.node,
                __DEV__: "readonly"
            }
        },
        rules: {
            "@typescript-eslint/no-require-imports": [
                "error",
                {
                    allow: ["\\.(png|jpg|jpeg|webp|gif)$"]
                }
            ]
        }
    },

    {
        files: ["server/**/*.{js,ts}"],
        languageOptions: {
            globals: globals.node
        },
        rules: {
            "@typescript-eslint/no-unused-vars": [
                "error",
                {
                    argsIgnorePattern: "^_"
                }
            ]
        }
    },

    {
        files: ["tests/**/*.{js,ts,tsx}"],
        languageOptions: {
            globals: {
                ...globals.node,
                ...globals.jest
            }
        }
    },

    {
        files: [
            "interface/metro.config.js",
            "tests/jest.config.js"
        ],
        languageOptions: {
            sourceType: "commonjs",
            globals: globals.node
        },
        rules: {
            "@typescript-eslint/no-require-imports": "off"
        }
    }
];