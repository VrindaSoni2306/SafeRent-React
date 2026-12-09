package com.saferent;

import jakarta.servlet.ServletException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class SaferentBackendApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void contextLoads() {
	}

	@Test
	void publicLoginPostReachesRequestValidationWithoutCsrfToken() throws Exception {
		mockMvc.perform(post("/api/auth/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content("{}"))
			.andExpect(status().isBadRequest());
	}

	@Test
	void unknownLoginAccountReturnsUnauthorized() throws Exception {
		mockMvc.perform(post("/api/auth/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"email":"missing@example.invalid","password":"wrong","role":"ADMIN"}
					"""))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void ownerPropertyPostIsNotRejectedForMissingCsrfToken() throws Exception {
		assertThrows(ServletException.class, () -> mockMvc.perform(
			post("/api/owner/properties")
				.with(user("missing-owner@example.invalid").roles("OWNER"))
				.contentType(MediaType.APPLICATION_JSON)
				.content("{}")));
	}

	@Test
	void adminCanFetchAllProperties() throws Exception {
		mockMvc.perform(get("/api/admin/properties")
				.with(user("admin").roles("ADMIN")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$").isArray());
	}

	@Test
	void ownerCannotFetchAdminProperties() throws Exception {
		mockMvc.perform(get("/api/admin/properties")
				.with(user("owner").roles("OWNER")))
			.andExpect(status().isForbidden());
	}

}
