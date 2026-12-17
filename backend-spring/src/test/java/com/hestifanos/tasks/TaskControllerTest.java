package com.hestifanos.tasks;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class TaskControllerTest {
    @Autowired MockMvc mvc;

    @Test
    void createListUpdateDelete() throws Exception {
        mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content("{\"title\":\" write tests \"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.title").value("write tests"))
            .andExpect(jsonPath("$.done").value(false));
        mvc.perform(get("/api/tasks")).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(patch("/api/tasks/1").contentType(MediaType.APPLICATION_JSON).content("{\"done\":true}"))
            .andExpect(jsonPath("$.done").value(true));
        mvc.perform(delete("/api/tasks/1")).andExpect(status().isNoContent());
        mvc.perform(delete("/api/tasks/1")).andExpect(status().isNotFound());
    }

    @Test
    void reportsBackendName() throws Exception {
        mvc.perform(get("/api/info")).andExpect(status().isOk()).andExpect(jsonPath("$.backend").value("Spring Boot"));
    }

    @Test
    void rejectsEmptyTitle() throws Exception {
        mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content("{\"title\":\"   \"}"))
            .andExpect(status().isBadRequest());
    }
}
