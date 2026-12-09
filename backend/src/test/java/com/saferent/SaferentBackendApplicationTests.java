package com.saferent;

import com.saferent.entity.User;
import com.saferent.entity.Property;
import com.saferent.repository.PropertyRepository;
import com.saferent.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class SaferentBackendApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private PropertyRepository propertyRepository;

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
	void ownerPropertyPostValidatesInputWithoutCsrfToken() throws Exception {
		mockMvc.perform(post("/api/owner/properties")
				.with(user("missing-owner@example.invalid").roles("OWNER"))
				.contentType(MediaType.APPLICATION_JSON)
				.content("{}"))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.message").exists());
	}

	@Test
	@Transactional
	void renterCanBookAndOwnerCanSeeBookingRequest() throws Exception {
		String userEmail = "booking-user-" + UUID.randomUUID() + "@example.test";
		String ownerEmail = "booking-owner-" + UUID.randomUUID() + "@example.test";
		User user = new User();
		user.setName("Booking Test User");
		user.setEmail(userEmail);
		user.setRole(User.Role.USER);
		userRepository.saveAndFlush(user);

		User owner = new User();
		owner.setName("Booking Test Owner");
		owner.setEmail(ownerEmail);
		owner.setRole(User.Role.OWNER);
		userRepository.saveAndFlush(owner);

		Property property = new Property();
		property.setTitle("Available test property");
		property.setDescription("A property for the booking integration test.");
		property.setLocation("Test City");
		property.setAddress("1 Test Street");
		property.setRent(1200.0);
		property.setPropertyType("Apartment");
		property.setRooms(2);
		property.setAvailableRooms(2);
		property.setAmenities("WiFi");
		property.setImageUrl("https://example.test/property.jpg");
		property.setStatus(Property.PropertyStatus.APPROVED);
		property.setOwner(owner);
		property = propertyRepository.saveAndFlush(property);

		var bookingResult = mockMvc.perform(post("/api/bookings")
				.with(user(userEmail).roles("USER"))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"propertyId":%d}
					""".formatted(property.getId())))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.propertyTitle").value("Available test property"))
			.andExpect(jsonPath("$.status").value("PENDING"))
			.andReturn();
		Number bookingIdValue = com.jayway.jsonpath.JsonPath.read(
				bookingResult.getResponse().getContentAsString(), "$.id");
		long bookingId = bookingIdValue.longValue();

		mockMvc.perform(get("/api/bookings/my-bookings")
				.with(user(userEmail).roles("USER")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$[0].propertyTitle").value("Available test property"))
			.andExpect(jsonPath("$[0].status").value("PENDING"));

		mockMvc.perform(get("/api/owner/bookings")
				.with(user(ownerEmail).roles("OWNER")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$[0].propertyTitle").value("Available test property"))
			.andExpect(jsonPath("$[0].userEmail").value(userEmail));

		mockMvc.perform(get("/api/users/me/dashboard")
				.with(user(userEmail).roles("USER")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.totalBookings").value(1))
			.andExpect(jsonPath("$.pendingBookings").value(1));

		mockMvc.perform(put("/api/owner/bookings/{bookingId}/approved", bookingId)
				.with(user(ownerEmail).roles("OWNER")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.status").value("APPROVED"));
		org.junit.jupiter.api.Assertions.assertEquals(
				1, propertyRepository.findById(property.getId()).orElseThrow().getAvailableRooms());
	}

	@Test
	@Transactional
	void ownerCanSubmitPropertyForApproval() throws Exception {
		String email = "property-owner-" + UUID.randomUUID() + "@example.test";
		String longImageUrl = "https://example.test/" + "a".repeat(300) + ".jpg";
		User owner = new User();
		owner.setName("Property Test Owner");
		owner.setEmail(email);
		owner.setRole(User.Role.OWNER);
		userRepository.saveAndFlush(owner);

		mockMvc.perform(post("/api/owner/properties")
				.with(user(email).roles("OWNER"))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{
					  "title":"Test apartment",
					  "description":"A comfortable apartment for testing.",
					  "location":"Test City",
					  "address":"123 Test Street",
					  "rent":1200,
					  "propertyType":"Apartment",
					  "rooms":3,
					  "availableRooms":2,
					  "amenities":"WiFi, Parking",
					  "imageUrl":"https://example.test/property.jpg"
					}
					""".replace("https://example.test/property.jpg", longImageUrl)))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.status").value("PENDING"))
			.andExpect(jsonPath("$.ownerEmail").value(email));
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

	@Test
	@Transactional
	void adminCanSeeNewlyRegisteredUsersAndPersistBlockStatus() throws Exception {
		String email = "registered-user-" + UUID.randomUUID() + "@example.test";
		User registeredUser = new User();
		registeredUser.setName("New Registered User");
		registeredUser.setEmail(email);
		registeredUser.setRole(User.Role.USER);
		registeredUser = userRepository.saveAndFlush(registeredUser);

		mockMvc.perform(get("/api/admin/users")
				.with(user("admin").roles("ADMIN")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$[?(@.email == '" + email + "')].name")
					.value(org.hamcrest.Matchers.contains("New Registered User")))
			.andExpect(jsonPath("$[?(@.email == '" + email + "')].status")
					.value(org.hamcrest.Matchers.contains("ACTIVE")));

		mockMvc.perform(put("/api/admin/users/{id}/block", registeredUser.getId())
				.with(user("admin").roles("ADMIN")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.status").value("BLOCKED"));

		org.junit.jupiter.api.Assertions.assertEquals(
				User.AccountStatus.BLOCKED,
				userRepository.findById(registeredUser.getId()).orElseThrow().getAccountStatus());
	}

}
