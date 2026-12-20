const path = require("path");

module.exports = {
    rootDir: "..",

    testEnvironment: "node",

    testMatch: [
        "<rootDir>/tests/**/*.test.ts",
    ],

    transform: {
        "^.+\\.tsx?$": [
            path.resolve(
                __dirname,
                "node_modules/ts-jest"
            ),
            {
                tsconfig: {
                    target: "ES2022",
                    lib: ["ES2022", "DOM"],
                    esModuleInterop: true,
                },
            },
        ],
    },

    moduleDirectories: [
        path.resolve(__dirname, "node_modules"),
        "node_modules",
    ],

    collectCoverageFrom: [
        "<rootDir>/server/src/services/**/*.ts",
        "<rootDir>/server/src/controller/**/*.ts",
        "<rootDir>/server/src/middleware/**/*.ts",
        "<rootDir>/server/src/routes/**/*.ts",
        "<rootDir>/interface/utils/**/*.ts",
        "<rootDir>/interface/services/api.ts",
    ],

    coverageReporters: ["text", "json-summary"],

    coverageDirectory: "<rootDir>/tests/coverage",
};