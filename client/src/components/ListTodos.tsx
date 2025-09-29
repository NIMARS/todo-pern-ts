import EditTodo from "./EditTodo.jsx";
import type { Todo } from "../types/todo";
import { API_BASE_URL } from "../config";

type Props = {
  todos: Todo[];
  onUpdated: () => void;
  onDeleted: () => void;
};

const ListTodos = ({ todos, onUpdated, onDeleted }: Props) => {
  const deleteTodo = async (id: number): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete todo");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure?")) return;

    try {
      await deleteTodo(id);
      await onDeleted(); // <--- обязательно дожидаемся fetchTodos
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <table className="table mt-5 text-center">
      <thead>
        <tr>
          <th scope="col">Description</th>
          <th scope="col">Edit</th>
          <th scope="col">Delete</th>
        </tr>
      </thead>
      <tbody>
        {todos.length > 0 ? (
          todos.map((todo) => (
            <tr key={todo.todo_id}>
              <td>{todo.description}</td>
              <td>
                <EditTodo todo={todo} onUpdated={onUpdated} />
              </td>
              <td>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(todo.todo_id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={3} className="text-muted">
              No todos found
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
};

export default ListTodos;
