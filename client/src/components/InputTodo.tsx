import { useState} from "react";
import type {  ChangeEvent, FormEvent } from "react";
import { API_BASE_URL } from "../config";

type Props = {
  onCreated: () => void;
};

const InputTodo = ({ onCreated }: Props) => {
  const [description, setDescription] = useState<string>("");

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    setDescription(e.target.value);
  };

  const onSubmitForm = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (description.trim() === "") return;

    try {
      const body = { description };
      const response = await fetch(`${API_BASE_URL}/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`Failed to create: ${response.status}`);
      }

      setDescription("");
      onCreated();
    } catch (error) {
      if (error instanceof Error) {
        console.error("Error while adding todo:", error.message);
      } else {
        console.error("Unknown error", error);
      }
    }
  };

  return (
    <>
      <h1 className="text-center mt-5">Todo List</h1>
      <form className="d-flex" onSubmit={onSubmitForm}>
        <input
          type="text"
          className="form-control"
          value={description}
          onChange={onChange}
        />
        <button
          className="btn btn-success"
          type="submit"
          disabled={description.trim() === ""}
        >Add</button>
      </form>
    </>
  );
};

export default InputTodo;
