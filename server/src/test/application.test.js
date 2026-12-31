import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../app.js";

async function registerUser(email, name = "Test User") {
  const response = await request(app).post("/api/auth/register").send({
    name,
    email,
    password: "password123",
  });
  expect(response.status).toBe(201);
  return response;
}

describe("application API", () => {
  it("creates and lists only the signed-in user's applications", async () => {
    const first = await registerUser("first@example.com");
    const second = await registerUser("second@example.com");

    const created = await request(app)
      .post("/api/applications")
      .set("Cookie", first.headers["set-cookie"])
      .send({
        company: "Acme",
        role: "Frontend Developer",
        status: "Applied",
        interviews: [{ date: "2026-01-10", type: "Phone", notes: "Initial call", outcome: "Pending" }],
      });

    expect(created.status).toBe(201);
    expect(created.body.application.company).toBe("Acme");
    expect(created.body.application.userId).toBeDefined();

    const ownList = await request(app)
      .get("/api/applications")
      .set("Cookie", first.headers["set-cookie"]);
    expect(ownList.status).toBe(200);
    expect(ownList.body.applications).toHaveLength(1);

    const otherList = await request(app)
      .get("/api/applications")
      .set("Cookie", second.headers["set-cookie"]);
    expect(otherList.status).toBe(200);
    expect(otherList.body.applications).toHaveLength(0);
  });

  it("rejects unauthenticated access and blocks ownership escapes", async () => {
    const owner = await registerUser("owner@example.com");
    const created = await request(app)
      .post("/api/applications")
      .set("Cookie", owner.headers["set-cookie"])
      .send({ company: "Private Co", role: "Engineer" });

    const unauthenticated = await request(app).get("/api/applications");
    expect(unauthenticated.status).toBe(401);

    const intruder = await registerUser("intruder@example.com");
    const forbiddenResult = await request(app)
      .patch(`/api/applications/${created.body.application._id}`)
      .set("Cookie", intruder.headers["set-cookie"])
      .send({ company: "Changed" });
    expect(forbiddenResult.status).toBe(404);
  });

  it("rejects malformed application input", async () => {
    const user = await registerUser("validation@example.com");
    const response = await request(app)
      .post("/api/applications")
      .set("Cookie", user.headers["set-cookie"])
      .send({ company: "", role: "", status: "Unknown" });

    expect(response.status).toBe(400);
    expect(response.body.details.company).toBeDefined();
    expect(response.body.details.role).toBeDefined();
    expect(response.body.details.status).toBeDefined();
  });

  it("searches, filters, reads, updates, and deletes applications", async () => {
    const user = await registerUser("crud@example.com");
    const cookie = user.headers["set-cookie"];
    const first = await request(app)
      .post("/api/applications")
      .set("Cookie", cookie)
      .send({
        company: "Acme",
        role: "Engineer",
        status: "Applied",
        nextFollowUp: "2026-01-15",
        interviews: [{ date: "2026-01-20", type: "Technical", outcome: "Pending" }],
      });
    expect(first.body.application.nextFollowUp).toBeDefined();
    expect(first.body.application.interviews[0].type).toBe("Technical");
    await request(app)
      .post("/api/applications")
      .set("Cookie", cookie)
      .send({ company: "Northwind", role: "Designer", status: "Wishlist" });

    const filtered = await request(app)
      .get("/api/applications?search=acme&status=Applied")
      .set("Cookie", cookie);
    expect(filtered.status).toBe(200);
    expect(filtered.body.applications).toHaveLength(1);
    expect(filtered.body.applications[0].company).toBe("Acme");

    const fetched = await request(app)
      .get(`/api/applications/${first.body.application._id}`)
      .set("Cookie", cookie);
    expect(fetched.status).toBe(200);

    const updated = await request(app)
      .patch(`/api/applications/${first.body.application._id}`)
      .set("Cookie", cookie)
      .send({ status: "Interview" });
    expect(updated.status).toBe(200);
    expect(updated.body.application.status).toBe("Interview");

    const deleted = await request(app)
      .delete(`/api/applications/${first.body.application._id}`)
      .set("Cookie", cookie);
    expect(deleted.status).toBe(204);
  });
});
