package com.hestifanos.tasks;

import java.util.Collection;
import java.util.Map;
import java.util.concurrent.ConcurrentSkipListMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class TaskController {
    private final Map<Long, Task> tasks = new ConcurrentSkipListMap<>();
    private final AtomicLong next = new AtomicLong(1);

    private static String cleanTitle(Object value) {
        if (!(value instanceof String raw)) return null;
        String t = raw.trim();
        return (t.isEmpty() || t.length() > 120) ? null : t;
    }

    private static ResponseEntity<Map<String, String>> error(int status, String msg) {
        return ResponseEntity.status(status).body(Map.of("error", msg));
    }

    @GetMapping("/info")
    public Map<String, String> info() {
        return Map.of("backend", "Spring Boot", "language", "Java 17");
    }

    @GetMapping("/tasks")
    public Collection<Task> list() {
        return tasks.values();
    }

    @PostMapping("/tasks")
    public ResponseEntity<?> create(@RequestBody(required = false) Map<String, Object> body) {
        String title = cleanTitle(body == null ? null : body.get("title"));
        if (title == null) return error(400, "title must be 1-120 characters");
        Task task = new Task(next.getAndIncrement(), title, false);
        tasks.put(task.getId(), task);
        return ResponseEntity.status(201).body(task);
    }

    @PatchMapping("/tasks/{id}")
    public ResponseEntity<?> update(@PathVariable long id, @RequestBody(required = false) Map<String, Object> body) {
        Task task = tasks.get(id);
        if (task == null) return error(404, "not found");
        Map<String, Object> b = body == null ? Map.of() : body;
        if (b.containsKey("title")) {
            String title = cleanTitle(b.get("title"));
            if (title == null) return error(400, "title must be 1-120 characters");
            task.setTitle(title);
        }
        if (b.containsKey("done")) {
            if (!(b.get("done") instanceof Boolean done)) return error(400, "done must be a boolean");
            task.setDone(done);
        }
        return ResponseEntity.ok(task);
    }

    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<?> delete(@PathVariable long id) {
        if (tasks.remove(id) == null) return error(404, "not found");
        return ResponseEntity.noContent().build();
    }
}
