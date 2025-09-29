import { useEffect, useState } from "react";
import { API_BASE_URL } from "./config";
import type { Todo } from "./types/todo";
import './App.css';

//components
import InputTodo from './components/InputTodo';
import ListTodos from './components/ListTodos';

const App = () => {
  const [todos, setTodos] = useState<Todo[]>([]);

  const fetchTodos = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/todos`);
      if (!response.ok) throw new Error(`Failed to fetch: ${response.status}`);
      const data = await response.json();
      setTodos(data); // <--- обновляем состояние только тут
    } catch (err) {
      console.error("Failed to fetch todos", err);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  return (
    <div className="container">
      <InputTodo onCreated={fetchTodos} />
      <ListTodos
        todos={todos}
        onUpdated={fetchTodos}
        onDeleted={fetchTodos}
      />
    </div>
  );
};

export default App;