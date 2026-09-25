import { db } from "../../server/src/prisma/db";
import gymService from "../../server/src/services/gym-service";

jest.mock("../../server/src/prisma/db", () => ({
    db: {
        orm: {
            public: {
                Lesson: {
                    all: jest.fn(),
                },

                User: {
                    where: jest.fn(),
                },

                Booking: {
                    all: jest.fn(),
                },

                Result: {
                    where: jest.fn(),
                    create: jest.fn(),
                    all: jest.fn(),
                },
            },
        },
    },
}));

describe("Result", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("creates a result successfully", async () => {
        const user = { id: 1 };

        const tracker = {
            id: 1,
            exercise: "Bench press",
            value: 80,
            unit: "kg",
            date: "2026-09-24",
            userId: 1,
        };

        (db.orm.public.User.where as jest.Mock).mockReturnValue({
            first: jest.fn().mockResolvedValue(user),
        });

        (db.orm.public.Result.create as jest.Mock).mockResolvedValue(tracker);

        const result = await gymService.createResult(
            "Bench press",
            80,
            "kg",
            "2026-09-24",
            1
        );

        expect(result).toEqual(tracker);
    });

    test("throws an error if result value is invalid", async () => {
        await expect(
            gymService.createResult(
                "Bench press",
                -10,
                "kg",
                "2026-09-24",
                1
            )
        ).rejects.toThrow("Invalid result value");
    });

    test("throws an error if user is not found", async () => {
        (db.orm.public.User.where as jest.Mock).mockReturnValue({
            first: jest.fn().mockResolvedValue(null),
        });

        await expect(
            gymService.createResult(
                "Bench press",
                80,
                "kg",
                "2026-09-24",
                1
            )
        ).rejects.toThrow("User not found");
    });

    test("updates a result successfully", async () => {
        const existingResult = { id: 1 };

        const updatedResult = {
            id: 1,
            exercise: "Bench press",
            value: 90,
            unit: "kg",
            date: "2026-09-24",
        };

        const mockUpdate = jest.fn().mockResolvedValue(updatedResult);

        (db.orm.public.Result.where as jest.Mock)
            .mockReturnValueOnce({
                first: jest.fn().mockResolvedValue(existingResult)
            })

            .mockReturnValueOnce({
                update: mockUpdate,
            });

        const result = await gymService.updateResult(
            1,
            "Bench press",
            90,
            "kg",
            "2026-09-24"
        );

        expect(result).toEqual(updatedResult);
    });

    test("throws an error if update result ID is invalid", async () => {
        await expect(
            gymService.updateResult(
                0,
                "Bench press",
                90,
                "kg",
                "2026-09-24"
            )
        ).rejects.toThrow("Invalid result ID");
    });

    test("throws an error if update exercise is empty", async () => {
        await expect(
            gymService.updateResult(
                1,
                "",
                90,
                "kg",
                "2026-09-24"
            )
        ).rejects.toThrow("Exercise is required");
    });

    test("throws an error if update result value is invalid", async () => {
        await expect(
            gymService.updateResult(
                1,
                "Bench press",
                -10,
                "kg",
                "2026-09-24"
            )
        ).rejects.toThrow("Invalid result value");
    });

    test("throws an error if update unit is empty", async () => {
        await expect(
            gymService.updateResult(
                1,
                "Bench press",
                90,
                "",
                "2026-09-24"
            )
        ).rejects.toThrow("Unit is required");
    });

    test("throws an error if update date is invalid", async () => {
        await expect(
            gymService.updateResult(
                1,
                "Bench press",
                90,
                "kg",
                "invalid-date"
            )
        ).rejects.toThrow("Invalid date");
    });

    test("throws an error if update result is not found", async () => {
        (db.orm.public.Result.where as jest.Mock).mockReturnValue({
            first: jest.fn().mockResolvedValue(null),
        });

        await expect(
            gymService.updateResult(
                1,
                "Bench press",
                90,
                "kg",
                "2026-09-24"
            )
        ).rejects.toThrow("Result not found");
    });

    test("deletes a result successfully", async () => {
        const existingResult = { id: 1 };
        const deletedResult = { id: 1 };

        const mockDelete = jest.fn().mockResolvedValue(deletedResult);

        (db.orm.public.Result.where as jest.Mock)
            .mockReturnValueOnce({
                first: jest.fn().mockResolvedValue(existingResult),
            })
            .mockReturnValueOnce({
                delete: mockDelete,
            });
        
        const result = await gymService.deleteResult(1);

        expect(result).toEqual(deletedResult);
    });

    test("throws an error if result is not found", async () => {
        (db.orm.public.Result.where as jest.Mock).mockReturnValue({
            first: jest.fn().mockResolvedValue(null),
        });

        await expect(
            gymService.deleteResult(1)
        ).rejects.toThrow("Result not found");
    });

    test("throws an error if delete result ID is invalid", async () => {
        await expect(
            gymService.deleteResult(0)
        ).rejects.toThrow("Invalid result ID");
    });

    test("throws an error if exercise is empty", async () => {
        await expect(
            gymService.createResult(
                "",
                80,
                "kg",
                "2026-09-24",
                1
            )
        ).rejects.toThrow("Exercise is required");
    });

    test("throws an error if unit is empty", async () => {
        await expect(
            gymService.createResult(
                "Bench press",
                80,
                "",
                "2026-09-24",
                1
            )
        ).rejects.toThrow("Unit is required");
    });

    test("throws an error if date is invalid", async () => {
        await expect(
            gymService.createResult(
                "Bench press",
                80,
                "kg",
                "invalid-date",
                1
            )
        ).rejects.toThrow("Invalid date");
    });

    test("gets classes successfully", async () => {
        const lessons = [
            { id: 1, title: "Yoga" },
            { id: 2, title: "Boxing" },
        ];

        (db.orm.public.Lesson.all as jest.Mock)
            .mockResolvedValue(lessons);

        const result = await gymService.getClasses();

        expect(result).toEqual(lessons);
    });

    test("gets bookings successfully", async () => {
        const bookings = [
            { id: 1, lessonId: 1, userId: 1 },
            { id: 2, lessonId: 2, userId: 1 },
        ];

        (db.orm.public.Booking.all as jest.Mock)
            .mockResolvedValue(bookings);

        const result = await gymService.getBookings();

        expect(result).toEqual(bookings);
    });

    test("gets results successfully", async () => {
        const results = [
            {
                id: 1,
                exercise: "Bench press",
                value: 80,
                unit: "kg",
            },
            {
                id: 2,
                exercise: "Squat",
                value: 100,
                unit: "kg",
            },
        ];

        (db.orm.public.Result.all as jest.Mock)
            .mockResolvedValue(results);

        const result = await gymService.getResults();

        expect(result).toEqual(results);
    });
});

