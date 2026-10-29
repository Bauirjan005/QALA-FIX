package kz.qalafix;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.jayway.jsonpath.JsonPath;

@SpringBootTest
@AutoConfigureMockMvc
class ApiFlowTest {

    private static final String PASSWORD = "password123";
    private static final String ADMIN_EMAIL = "test-admin@qalafix.test";
    private static final String ADMIN_PASSWORD = "TestAdminPassword123";

    @Autowired
    private MockMvc mockMvc;

    // ---------- вспомогательные методы ----------

    private String uniqueEmail() {
        return "user-" + UUID.randomUUID() + "@example.com";
    }

    private void register(String email) throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"" + PASSWORD + "\",\"fullName\":\"Test User\"}"))
                .andExpect(status().isCreated());
    }

    private String login(String email, String password) throws Exception {
        String body = mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    private String residentToken() throws Exception {
        String email = uniqueEmail();
        register(email);
        return login(email, PASSWORD);
    }

    private String adminToken() throws Exception {
        return login(ADMIN_EMAIL, ADMIN_PASSWORD);
    }

    private String bearer(String token) {
        return "Bearer " + token;
    }

    private long createReport(String token) throws Exception {
        String body = mockMvc.perform(post("/api/v1/reports")
                .header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Pit\",\"description\":\"Deep pit\",\"categoryId\":1,\"latitude\":50.28,\"longitude\":57.21}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        Number id = JsonPath.read(body, "$.id");
        return id.longValue();
    }

    // ---------- регистрация и вход ----------

    @Test
    void registrationAndLogin() throws Exception {
        String email = uniqueEmail();
        register(email);

        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"" + PASSWORD + "\",\"fullName\":\"Again\"}"))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"wrong-password\"}"))
                .andExpect(status().isUnauthorized());

        login(email, PASSWORD);
    }

    @Test
    void registrationNeverGivesAdminRole() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + uniqueEmail() + "\",\"password\":\"" + PASSWORD
                        + "\",\"fullName\":\"Sneaky\",\"role\":\"ADMIN\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("RESIDENT"));
    }

    // ---------- права доступа ----------

    @Test
    void protectedAddressesNeedValidToken() throws Exception {
        mockMvc.perform(get("/api/v1/me")).andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/me").header("Authorization", "Bearer abc.def.ghi"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/me").header("Authorization", bearer(residentToken())))
                .andExpect(status().isOk());
    }

    @Test
    void adminAddressesAreAdminOnly() throws Exception {
        mockMvc.perform(get("/api/v1/admin/stats").header("Authorization", bearer(residentToken())))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/admin/stats").header("Authorization", bearer(adminToken())))
                .andExpect(status().isOk());
    }

    // ---------- голосование ----------

    @Test
    void voteOnlyOnce() throws Exception {
        String token = residentToken();
        long id = createReport(token);

        mockMvc.perform(post("/api/v1/reports/" + id + "/votes").header("Authorization", bearer(token)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.votes").value(1));

        mockMvc.perform(post("/api/v1/reports/" + id + "/votes").header("Authorization", bearer(token)))
                .andExpect(status().isConflict());

        mockMvc.perform(delete("/api/v1/reports/" + id + "/votes").header("Authorization", bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.votes").value(0));
    }

    // ---------- статусы ----------

    @Test
    void onlyAdminChangesStatus() throws Exception {
        String resident = residentToken();
        long id = createReport(resident);

        mockMvc.perform(patch("/api/v1/admin/reports/" + id + "/status")
                .header("Authorization", bearer(resident))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"RESOLVED\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/v1/admin/reports/" + id + "/status")
                .header("Authorization", bearer(adminToken()))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"IN_REVIEW\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_REVIEW"));
    }

    // ---------- комментарии ----------

    @Test
    void residentCannotWriteInternalComment() throws Exception {
        String resident = residentToken();
        long id = createReport(resident);

        mockMvc.perform(post("/api/v1/reports/" + id + "/comments")
                .header("Authorization", bearer(resident))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"text\":\"secret\",\"internal\":true}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void internalCommentsAreHiddenFromResidents() throws Exception {
        String resident = residentToken();
        String admin = adminToken();
        long id = createReport(resident);

        mockMvc.perform(post("/api/v1/reports/" + id + "/comments")
                .header("Authorization", bearer(admin))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"text\":\"internal note\",\"internal\":true}"))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/reports/" + id + "/comments").header("Authorization", bearer(resident)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(get("/api/v1/reports/" + id + "/comments").header("Authorization", bearer(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }
}