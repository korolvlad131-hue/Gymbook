import type {Request, Response } from "express";
import service from "../services/gym-service";

async function getClasses(req: Request, res: Response) {
    const classes = await service.getClasses();
    res.json(classes);
};

async function getBookings(req: Request, res: Response) {
    const bookings = await service.getBookings(
        res.locals.userId
    );

    res.json(bookings);
}

async function createBooking(req: Request, res: Response) {
    const { lessonId } = req.body ?? {};

    const booking = await service.createBooking(
        lessonId,
        res.locals.userId
    );

    res.status(201).json(booking);
}

async function getResults(req: Request, res: Response) {
    const results = await service.getResults(
        res.locals.userId
    );

    res.json(results);
}

async function createResult(req: Request, res: Response){
    const { exercise, value, unit, date } = req.body ?? {};

    const tracker = await service.createResult(
        exercise,
        value,
        unit,
        date,
        res.locals.userId
    );

    res.status(201).json(tracker);
}

async function updateResult(req: Request, res: Response ) {
    const id = Number(req.params.id);
    const { exercise, value, unit, date } = req.body ?? {};

    const tracker = await service.updateResult(
        id,
        exercise,
        value,
        unit,
        date,
        res.locals.userId
    );

    res.json(tracker);
}

async function deleteResult(req: Request, res: Response) {
    const id = Number(req.params.id);

    const tracker = await service.deleteResult(
        id, 
        res.locals.userId
    );

    res.json(tracker);
}

export default {
    getClasses,
    getBookings,
    createBooking,
    getResults,
    createResult,
    updateResult,
    deleteResult
};
