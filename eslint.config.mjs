
import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
    {
        ignores: [
            "node_modules/**",
            "dist/**",
            "uploads/**",
            "coverage/**"
        ]
    },

    js.configs.recommended,

    ...tseslint.configs.recommended,

    {
        files: ["**/*.ts"],

        rules: {
            // Formatting
            semi: ["error", "always"],
            "comma-dangle": ["error", "never"],
            "comma-spacing": ["error", { before: false, after: true }],

            // quotes: [
            //     "error",
            //     "double",
            //     {
            //         avoidEscape: true,
            //         allowTemplateLiterals: true
            //     }
            // ],

            quotes: "off",

            // Code quality
            "no-console": [
                "error",
                {
                    allow: ["warn", "error"]
                }
            ],

            "no-duplicate-imports": "error",

            // TypeScript
            "@typescript-eslint/no-explicit-any": "error",

            "@typescript-eslint/no-unused-vars": [
                "error",
                {
                    argsIgnorePattern: "^_",
                    varsIgnorePattern: "^_",
                    caughtErrorsIgnorePattern: "^_"
                }
            ],

            "@typescript-eslint/naming-convention": [
                "error",
                {
                    selector: "default",
                    format: ["camelCase"]
                },
                {
                    selector: "variable",
                    format: ["camelCase", "UPPER_CASE"]
                },
                {
                    selector: "function",
                    format: ["camelCase"]
                },
                {
                    selector: "parameter",
                    format: ["camelCase"],
                    leadingUnderscore: "allow"
                },
                {
                    selector: "typeLike",
                    format: ["PascalCase"]
                },
                {
                    selector: "enumMember",
                    format: ["UPPER_CASE"]
                }
            ]
        }
    }
);
