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
            {},
        ],
    },

    moduleDirectories: [
        path.resolve(__dirname, "node_modules"),
        "node_modules",
    ],

    collectCoverageFrom: [
        "<rootDir>/server/src/services/gym-service.ts",
        "<rootDir>/interface/utils/validation.ts",
        "<rootDir>/interface/utils/calendar.ts",
    ],

    coverageDirectory: "<rootDir>/tests/coverage",
};