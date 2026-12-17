from typing import Annotated, Optional

from fastapi import FastAPI, Response
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, StringConstraints

Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]


class TaskIn(BaseModel):
    title: Title


class TaskPatch(BaseModel):
    title: Optional[Title] = None
    done: Optional[bool] = None


app = FastAPI(title="Task Tracker (FastAPI)")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

tasks: dict[int, dict] = {}
_next_id = 1


@app.exception_handler(RequestValidationError)
async def bad_request(_request, _exc):
    # Match the shared contract: validation problems are 400, not FastAPI's default 422.
    return JSONResponse(status_code=400, content={"error": "invalid request body"})


def not_found():
    return JSONResponse(status_code=404, content={"error": "not found"})


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/info")
def info():
    return {"backend": "FastAPI", "language": "Python"}


@app.get("/api/tasks")
def list_tasks():
    return list(tasks.values())


@app.post("/api/tasks", status_code=201)
def create_task(body: TaskIn):
    global _next_id
    task = {"id": _next_id, "title": body.title, "done": False}
    tasks[_next_id] = task
    _next_id += 1
    return task


@app.patch("/api/tasks/{task_id}")
def update_task(task_id: int, body: TaskPatch):
    task = tasks.get(task_id)
    if task is None:
        return not_found()
    data = body.model_dump(exclude_unset=True)
    if data.get("title") is not None:
        task["title"] = data["title"]
    if data.get("done") is not None:
        task["done"] = data["done"]
    return task


@app.delete("/api/tasks/{task_id}", status_code=204)
def delete_task(task_id: int):
    if task_id not in tasks:
        return not_found()
    del tasks[task_id]
    return Response(status_code=204)
