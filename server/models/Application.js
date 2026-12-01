import mongoose from "mongoose";
const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["Applied", "Interview", "Offer", "Rejected", "Saved"],
      default: "Applied",
    },
    location: { type: String, trim: true, default: "" },
    jobUrl: { type: String, trim: true, default: "" },
    appliedDate: { type: Date, default: Date.now },
    notes: { type: String, trim: true, default: "" },
  },
  { timestamps: true },
);
export default mongoose.model("Application", applicationSchema);
