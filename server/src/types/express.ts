import type { Todo } from "./todo.ts";

export type IdParams = { id: string };
export type TodoBody = { description: string };  // Для POST/PUT
export type ErrorResponse = { message: string };

export type PostTodoReq = { Body: TodoBody; ResBody: Todo };
export type GetTodosReq = { ResBody: Todo[] };
export type GetTodoByIdReq = { Params: IdParams; ResBody: Todo | ErrorResponse };
export type PutTodoReq = { Params: IdParams; Body: TodoBody; ResBody: Todo | ErrorResponse };
export type DeleteTodoReq = { Params: IdParams; ResBody: ErrorResponse };
