import express from "express";
import type { Request, Response } from "express";
import cors from "cors";
import pool from "./db.js"
import type { Todo } from "./types/todo.ts";
import type { PostTodoReq, GetTodosReq, GetTodoByIdReq, PutTodoReq, DeleteTodoReq, ErrorResponse, } from "./types/express.ts";
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


export const createApp = () => {
    const app = express();
    app.use(express.json());
    
    const spec = YAML.load(path.join(__dirname, "openapi.yaml")); //spec
    
    app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec)); //swag ui
    
    const PORT = 5000;
    
    //Middleware
    app.use(cors());
    app.use(express.json());

    // *************Routes*************
    //Create todo
    app.post("/todos", async (req: Request<{}, Todo, PostTodoReq["Body"]>, res: Response<Todo | ErrorResponse>): Promise<void> => {
        try {
            const { description } = req.body as { description: string };
            if (!description || description.trim() === "") {
                res.status(400).json({ message: "Description is required" });
                return;
            }
            const newTodo = await pool.query<Todo>("INSERT INTO todo (description) VALUES($1) RETURNING *", [description]);
            res.status(201).json(newTodo.rows[0]);
        } catch (error) {
            console.error("Error inserting todo:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    })

    //Get all todo
    app.get("/todos", async (_req: Request<{}, Todo[]>, res: Response<Todo[] | ErrorResponse>) => {
        try {
            const allTodos = await pool.query<Todo>("SELECT * FROM todo");
            // if (allTodos.rows.length === 0) { //for debug
            //     return res.status(404).json({ message: "Todo list is empty" });
            // }
            res.status(200).json(allTodos.rows);
        } catch (error) {
            console.error("Error getting todos list:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    })


    //Get one todo by id
    app.get("/todos/:id", async (req: Request<GetTodoByIdReq["Params"]>, res: Response<Todo | ErrorResponse>
    ) => {
        try {
            const id = Number(req.params.id);
            if (isNaN(id)) {
                return res.status(400).json({ message: "Invalid ID" });
            }

            const oneTodo = await pool.query<Todo>("SELECT * FROM todo WHERE todo_id = $1", [id]);
            if (oneTodo.rows.length === 0) {
                return res.status(404).json({ message: "Todo not found" });
            }
            res.status(200).json(oneTodo.rows[0]);
        } catch (error) {
            console.error("Error getting todo by id:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    })

    //Update one todo by id
    app.put("/todos/:id", async (req: Request<PutTodoReq["Params"], PutTodoReq["ResBody"], PutTodoReq["Body"]>, res: Response<Todo | ErrorResponse>) => {
        try {
            const id = Number(req.params.id);
            if (isNaN(id)) {
                return res.status(400).json({ message: "Invalid ID" });
            }

            const { description } = req.body;
            if (typeof description !== "string" || description.trim().length === 0) {
                return res.status(400).json({ message: "Description must be a non-empty string" });
              }

            const updTodo = await pool.query<Todo>(
                "UPDATE todo SET description = $2 WHERE todo_id = $1 RETURNING *",
                [id, description]
            );
            if (updTodo.rows.length === 0) {
                return res.status(404).json({ message: "Todo not found" });
            }
            res.status(200).json(updTodo.rows[0]);
        } catch (error) {
            console.error("Error updating todo by id:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    })


    //Delete todo
    app.delete("/todos/:id", async (req: Request<DeleteTodoReq["Params"]>, res: Response<ErrorResponse>) => {
        try {
            const id = Number(req.params.id);
            if (isNaN(id)) {
                return res.status(400).json({ message: "Invalid ID" });
            }

            const delTodo = await pool.query<Todo>(
                "DELETE FROM todo WHERE todo_id = $1 RETURNING *",
                [id]
            );
            if (delTodo.rows.length === 0) {
                return res.status(404).json({ message: "Todo not found" });
            } else {
                res.status(204).json({ message: `Todo ${id} deleted successfully` });
            }
        } catch (error) {
            console.error("Error deleting todo by id:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    })


    //Main page
    app.get("/", async (_req, res) => {
        try {
            console.log("MAIN PAGE CALLED");
            res.status(200).json({ message: "MAIN PAGE" })
        } catch (error) {
            console.error("Error geting main page:", error);
            res.status(500).json({ error: "Internal server error" });
        }
    })

    return app;

}