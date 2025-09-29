CREATE TABLE
    IF NOT EXISTS todoTest (
        todo_id SERIAL PRIMARY KEY,
        description TEXT NOT NULL
    );