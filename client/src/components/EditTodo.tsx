import { useState, useRef, useEffect} from "react";
import type {  ChangeEvent, FormEvent } from "react";
import type { Todo } from "../types/todo";
import { API_BASE_URL } from "../config";


type Props = {
  todo: Todo;
  onUpdated: () => void;
};

const EditTodo = ({ todo, onUpdated }: Props) => {
  const [description, setDescription] = useState<string>(todo?.description ?? "");
  if (!todo) return null; 
  const [isSaving, setIsSaving] = useState(false);


  const modalRef = useRef<HTMLDivElement | null>(null);
  const modalInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (modalRef.current) {
      modalInstanceRef.current =
        window.bootstrap?.Modal.getInstance(modalRef.current) ??
        new window.bootstrap.Modal(modalRef.current);
    }
  }, []);

  const handleShow = () => modalInstanceRef.current?.show();
  const handleClose = () => {
    setDescription(todo.description);
    modalInstanceRef.current?.hide();
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) =>
    setDescription(e.target.value);

  const onSubmitForm = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (description.trim() === "" || description === todo.description) return;

    setIsSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/todos/${todo.todo_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });

      if (!response.ok) {
        throw new Error(`Failed: ${response.status}`);
      }

      onUpdated();
      modalInstanceRef.current?.hide();
    } catch (err) {
      console.error("Update error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <button type="button" className="btn btn-warning" onClick={handleShow}>
        Edit
      </button>

      <div
        className="modal fade"
        id={`id${todo.todo_id}`}
        tabIndex={-1}
        aria-hidden="true"
        ref={modalRef}
      >
        <div className="modal-dialog">
          <form onSubmit={onSubmitForm}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit description</h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={handleClose}
                />
              </div>
              <div className="modal-body">
                <input
                  type="text"
                  className="form-control"
                  value={description}
                  onChange={onChange}
                />
              </div>
              <div className="modal-footer">
                
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={
                    isSaving || description.trim() === "" || description === todo.description
                  }
                >
                  {isSaving ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleClose}
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default EditTodo;