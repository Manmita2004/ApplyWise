import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema(
  {
    date: Date,
    type: { type: String, trim: true, maxlength: 80, default: "" },
    notes: { type: String, trim: true, maxlength: 2000, default: "" },
    outcome: { type: String, trim: true, maxlength: 500, default: "" },
  },
  { _id: true },
);

const jobApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    location: { type: String, trim: true, maxlength: 120, default: "" },
    jobUrl: { type: String, trim: true, maxlength: 2000, default: "" },
    status: {
      type: String,
      enum: ["Wishlist", "Applied", "Interview", "Offer", "Rejected"],
      default: "Wishlist",
    },
    appliedAt: { type: Date, default: null },
    notes: { type: String, trim: true, maxlength: 5000, default: "" },
    nextFollowUp: { type: Date, default: null },
    interviews: { type: [interviewSchema], default: [] },
  },
  { timestamps: true },
);

export default mongoose.model("JobApplication", jobApplicationSchema);
