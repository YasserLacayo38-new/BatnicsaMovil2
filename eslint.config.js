import js from "@eslint/js";
import reactPlugin from "eslint-plugin-react";
import babelParser from "@babel/eslint-parser";

export default [
  {
    files: ["**/*.{js,jsx}"],

    ignores: ["node_modules/**", ".expo/**", "dist/**", "web-build/**"],

    languageOptions: {
      parser: babelParser,

      parserOptions: {
        requireConfigFile: false,

        babelOptions: {
          presets: ["babel-preset-expo"],
        },
      },

      globals: {
        console: "readonly",
        __DEV__: "readonly",
        fetch: "readonly",
        AbortController: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        crypto: "readonly",
      },
    },

    plugins: {
      react: reactPlugin,
    },

    settings: {
      react: {
        version: "detect",
      },
    },

    rules: {
      ...js.configs.recommended.rules,
      ...reactPlugin.configs.recommended.rules,

      "react/prop-types": "off",
      "react/react-in-jsx-scope": "off",
      semi: ["error", "always"],
    },
  },
];
