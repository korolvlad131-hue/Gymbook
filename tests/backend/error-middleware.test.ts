import errorMiddleware, {
    AppError
} from "../../server/src/middleware/error-middleware";

describe("Error middleware", () => {
    const req = {} as Parameters<typeof errorMiddleware>[1];

    const createResponse = () => ({
        headersSent: false,
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
    });

    test("returns an application error", () => {
        const res = createResponse();

        errorMiddleware(
            new AppError("Invalid input", 400),
            req,
            res as unknown as Parameters<typeof errorMiddleware>[2],
            jest.fn()
        );

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: "Invalid input",
        });
    });

    test("hides internal server errors", () => {
        const res = createResponse();

        errorMiddleware(
            new Error("Sensitive database information"),
            req,
            res as unknown as Parameters<typeof errorMiddleware>[2],
            jest.fn()
        );

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: "Internal server error",
        });
    });

    test("handles invalid JSON", () => {
        const res = createResponse();

        const error = Object.assign(new Error(), {
            type: "entity.parse.failed",
        });

        errorMiddleware(
            error,
            req,
            res as unknown as Parameters<typeof errorMiddleware>[2],
            jest.fn()
        );

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: "Invalid JSON",
        });
    });

    test("rejects oversized requests", () => {
        const res = createResponse();

        const error = Object.assign(new Error(), {
            type: "entity.too.large",
        });

        errorMiddleware(
            error,
            req,
            res as unknown as Parameters<typeof errorMiddleware>[2],
            jest.fn()
        );

        expect(res.status).toHaveBeenCalledWith(413);
    });

    test("delegates errors when headers are already sent", () => {
        const res = createResponse();
        res.headersSent = true;

        const next = jest.fn();
        const error = new Error("Unexpected error");

        errorMiddleware(
            error,
            req,
            res as unknown as Parameters<typeof errorMiddleware>[2],
            next
        );

        expect(next).toHaveBeenCalledWith(error);
        expect(res.status).not.toHaveBeenCalled();
    });
});