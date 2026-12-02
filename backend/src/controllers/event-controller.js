import mongoose from "mongoose";
import { Event } from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

const PROTECTED_FIELDS = ["_id", "owner", "createdAt", "updatedAt", "__v"];

function notFound(res) {
  return res.status(404).json({
    error: { message: "Event not found" }
  });
}

function badRequest(res, message) {
  return res.status(400).json({
    error: { message }
  });
}

function forbidden(res) {
  return res.status(403).json({
    error: { message: "Forbidden" }
  });
}

function isBadRequestError(err) {
  return err?.name === "ValidationError" || err?.name === "CastError";
}

function isOwner(event, userId) {
  return event.owner?.toString() === String(userId);
}

export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: safeSearch, $options: "i" };
    }

    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event.find({
      date: { $gte: todayStart() }
    }).sort({ date: 1, time: 1 });

    res.json(events);
  } catch (err) {
    next(err);
  }
}

export async function getEventById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return notFound(res);
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return notFound(res);
    }

    res.json(event);
  } catch (err) {
    next(err);
  }
}

export async function createEvent(req, res, next) {
  try {
    const event = await Event.create({
      ...(req.body ?? {}),
      owner: req.user.id
    });

    res.status(201).json(event);
  } catch (err) {
    if (isBadRequestError(err)) {
      return badRequest(res, err.message);
    }

    next(err);
  }
}

export async function updateEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return notFound(res);
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return notFound(res);
    }

    if (!isOwner(event, req.user.id)) {
      return forbidden(res);
    }

    const body = req.body ?? {};
    if (Object.keys(body).length === 0) {
      return badRequest(res, "Body is empty");
    }

    const protectedFields = Object.keys(body).filter((key) =>
      PROTECTED_FIELDS.includes(key)
    );

    if (protectedFields.length > 0) {
      return badRequest(
        res,
        `${protectedFields.join(", ")} cannot be changed`
      );
    }

    event.set(body);
    await event.save();
    res.json(event);
  } catch (err) {
    if (isBadRequestError(err)) {
      return badRequest(res, err.message);
    }

    next(err);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return notFound(res);
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return notFound(res);
    }

    if (!isOwner(event, req.user.id)) {
      return forbidden(res);
    }

    await event.deleteOne();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
