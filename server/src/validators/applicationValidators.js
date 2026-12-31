const allowedStatuses = ["Wishlist", "Applied", "Interview", "Offer", "Rejected"];

function optionalDate(value) {
  if (value === null || value === undefined || value === "") return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function validateApplication(body, { partial = false } = {}) {
  const input = body ?? {};
  const errors = {};
  const value = {};

  if (!partial || Object.hasOwn(input, "company")) {
    const company = typeof input.company === "string" ? input.company.trim() : "";
    if (!company || company.length > 120) errors.company = "Company is required and must be 120 characters or fewer.";
    else value.company = company;
  }

  if (!partial || Object.hasOwn(input, "role")) {
    const role = typeof input.role === "string" ? input.role.trim() : "";
    if (!role || role.length > 120) errors.role = "Role is required and must be 120 characters or fewer.";
    else value.role = role;
  }

  for (const field of ["location", "jobUrl", "notes"]) {
    if (!partial || Object.hasOwn(input, field)) {
      const text = typeof input[field] === "string" ? input[field].trim() : "";
      const limit = field === "notes" ? 5000 : field === "jobUrl" ? 2000 : 120;
      if (text.length > limit) errors[field] = `Must be ${limit} characters or fewer.`;
      else value[field] = text;
    }
  }

  if (!partial || Object.hasOwn(input, "status")) {
    if (input.status && !allowedStatuses.includes(input.status)) {
      errors.status = "Choose a valid application status.";
    } else if (input.status) {
      value.status = input.status;
    }
  }

  for (const field of ["appliedAt", "nextFollowUp"]) {
    if (!partial || Object.hasOwn(input, field)) {
      const date = optionalDate(input[field]);
      if (date === undefined) errors[field] = "Enter a valid date.";
      else value[field] = date;
    }
  }

  if (!partial || Object.hasOwn(input, "interviews")) {
    if (!Array.isArray(input.interviews)) {
      if (input.interviews !== undefined) {
        errors.interviews = "Interviews must be a list.";
      }
    } else {
      const interviews = [];
      input.interviews.forEach((interview, index) => {
        if (!interview || typeof interview !== "object") {
          errors[`interviews.${index}`] = "Enter a valid interview.";
          return;
        }

        const date = optionalDate(interview.date);
        if (interview.date && date === undefined) {
          errors[`interviews.${index}.date`] = "Enter a valid interview date.";
        }

        const type = typeof interview.type === "string" ? interview.type.trim() : "";
        const notes = typeof interview.notes === "string" ? interview.notes.trim() : "";
        const outcome = typeof interview.outcome === "string" ? interview.outcome.trim() : "";
        if (type.length > 80 || notes.length > 2000 || outcome.length > 500) {
          errors[`interviews.${index}`] = "Interview details are too long.";
        } else {
          interviews.push({ date, type, notes, outcome });
        }
      });
      if (!Object.keys(errors).some((key) => key.startsWith("interviews."))) {
        value.interviews = interviews;
      }
    }
  }

  return { value, errors };
}
