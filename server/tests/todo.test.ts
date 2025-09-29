import request from "supertest";
import { createApp } from "../src/express";
import pool from "../src/db.js";

const app = createApp();

describe("Todos API", () => {
  it("GET /todos -> [] initially", async () => {
    const res = await request(app).get("/todos");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("POST /todos -> creates todo", async () => {
    const res = await request(app)
      .post("/todos")
      .send({ description: "Test todo" });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("todo_id");
  });

  //GET /todos → 200 и [], когда пусто.
  it("GET /todos → [] when empty", async () => {
    const res = await request(app).get("/todos");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  //POST /todos валидный ({description:"A"}) → 201, тело содержит todo_id/id и правильный description.
  it("POST /todos valid → 201 + body", async () => {
    const res = await request(app)
      .post("/todos")
      .send({ description: "A" });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("todo_id");
    expect(res.body.description).toBe("A");
  });

  //POST /todos пустой (""/пробелы) → 400.
  it("POST /todos empty → 400", async () => {
    const res = await request(app).post("/todos").send({ description: "" });
    expect(res.status).toBe(400);
  });
  it("POST /todos empty spaces → 400", async () => {
    const res = await request(app).post("/todos").send({ description: "   " });
    expect(res.status).toBe(400);
  });

  //GET /todos после создания → 200, массив длиной 1 и совпадающий объект.
  it("GET /todos after create → length=1", async () => {
    const created = await request(app).post("/todos").send({ description: "A" });
    const res = await request(app).get("/todos");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].description).toBe("A");
  });

  //GET /todos/:id существующий → 200, точный объект.
  it("GET /todos/:id existing → 200 object", async () => {
    const created = await request(app).post("/todos").send({ description: "A" });
    const id = created.body.todo_id;
    const res = await request(app).get(`/todos/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.description).toBe("A");
  });

  //GET /todos/:id несуществующий → 404.
  it("GET /todos/:id not existing → 404", async () => {
    const res = await request(app).get("/todos/6123");
    expect(res.status).toBe(404);
  });

  //PUT /todos/:id валидный апдейт → 200, description поменялся.
  it("PUT /todos/:id valid update → 200", async () => {
    const created = await request(app).post("/todos").send({ description: "A" });
    const id = created.body.todo_id;
    const res = await request(app).put(`/todos/${id}`).send({ description: "B" });
    expect(res.status).toBe(200);
    expect(res.body.description).toBe("B");
  });

  //PUT /todos/:id с пустым description → 400.
  it("PUT /todos/:id empty → 400", async () => {
    const created = await request(app).post("/todos").send({ description: "A" });
    const id = created.body.todo_id;
    const res = await request(app).put(`/todos/${id}`).send({ description: "   " });
    expect(res.status).toBe(400);
  });
  //DELETE /todos/:id существующий → 204 
  it("DELETE /todos/:id existing → 204 and gone", async () => {
    const created = await request(app).post("/todos").send({ description: "A" });
    const id = created.body.todo_id;
    const del = await request(app).delete(`/todos/${id}`);
    expect(del.status).toBe(204);

    const list = await request(app).get("/todos");
    expect(list.body).toEqual([]);
  });

  //DELETE /todos/:id повторно → 404 (или idempotent 204 — если так решил контракт). Плюс итоговый GET /todos → [].
  it("DELETE /todos/:id again → 404", async () => {
    const created = await request(app).post("/todos").send({ description: "A" });
    const id = created.body.todo_id;
    await request(app).delete(`/todos/${id}`);
    const del2 = await request(app).delete(`/todos/${id}`);
    expect(del2.status).toBe(404);
  });
});
