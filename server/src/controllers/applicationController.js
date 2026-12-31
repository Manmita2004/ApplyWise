import JobApplication from "../models/JobApplication.js";
import { validateApplication } from "../validators/applicationValidators.js";

export async function listApplications(req, res, next) {
  try {
    const filter = { userId: req.user._id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) {
      const search = String(req.query.search).trim().slice(0, 100);
      if (search) {
        filter.$or = [
          { company: { $regex: search, $options: "i" } },
          { role: { $regex: search, $options: "i" } },
        ];
      }
    }

    const applications = await JobApplication.find(filter).sort({
      updatedAt: -1,
    });
    res.json({ applications });
  } catch (error) {
    next(error);
  }
}

export async function createApplication(req, res, next) {
  try {
    const { value, errors } = validateApplication(req.body);
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: "Invalid application details.", details: errors });
    }

    const application = await JobApplication.create({
      ...value,
      userId: req.user._id,
    });
    res.status(201).json({ application });
  } catch (error) {
    if (error.name === "ValidationError") {
      error.status = 400;
      error.message = "Invalid application details.";
    }
    next(error);
  }
}

export async function getApplication(req, res, next) {
  try {
    const application = await JobApplication.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!application) {
      const error = new Error("Application not found.");
      error.status = 404;
      throw error;
    }
    res.json({ application });
  } catch (error) {
    if (error.name === "CastError") error.status = 404;
    next(error);
  }
}

export async function updateApplication(req, res, next) {
  try {
    const { value, errors } = validateApplication(req.body, { partial: true });
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: "Invalid application details.", details: errors });
    }

    const application = await JobApplication.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: value },
      { new: true, runValidators: true },
    );
    if (!application) {
      const error = new Error("Application not found.");
      error.status = 404;
      throw error;
    }
    res.json({ application });
  } catch (error) {
    if (error.name === "CastError") error.status = 404;
    next(error);
  }
}

export async function deleteApplication(req, res, next) {
  try {
    const application = await JobApplication.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!application) {
      const error = new Error("Application not found.");
      error.status = 404;
      throw error;
    }
    res.status(204).send();
  } catch (error) {
    if (error.name === "CastError") error.status = 404;
    next(error);
  }
}
