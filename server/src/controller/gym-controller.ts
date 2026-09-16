import type {Request, Response } from "express";
import service from "../services/gym-service";

async function getClasses(req: Request, res: Response) {
    const classes = await service.getClasses();
    res.json(classes);
};

async function getBookings(req: Request, res: Response) {
    const booking = await service.getBookings();
    res.json(booking)
}

async function createBookings(req: Request, res: Response) {
    const { lesson, date, time } = req.body;

    const booking = await service.createBookings(
        lesson,
        date,
        time
    );

    res.status(201).json(booking);
}

async function getResults(req: Request, res: Response) {
    const result = await service.getResults();
    res.json(result)
}

