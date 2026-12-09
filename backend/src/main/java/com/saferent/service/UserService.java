
package com.saferent.service;

import com.saferent.entity.User;
import com.saferent.entity.Booking;

import com.saferent.repository.UserRepository;
import com.saferent.repository.BookingRepository;

import com.saferent.dto.request.ProfileUpdateRequest;
import com.saferent.dto.response.ProfileResponse;
import com.saferent.dto.response.DashboardResponse;

import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;

    public UserService(UserRepository userRepository,
                       BookingRepository bookingRepository) {
        this.userRepository = userRepository;
        this.bookingRepository = bookingRepository;
    }

    // Get User Profile
    public ProfileResponse getProfile(String email) {
        return toProfile(getUser(email));
    }

    // Update User Profile
    public ProfileResponse updateProfile(
            String email, ProfileUpdateRequest request) {
        User user = getUser(email);

        user.setName(request.getName());
        user.setPhone(request.getPhone());

        return toProfile(userRepository.save(user));
    }

    // Get User Dashboard
    public DashboardResponse getDashboard(String email) {
        User user = getUser(email);

        long total = bookingRepository.countByUserId(user.getId());

        long pending = bookingRepository.countByUserIdAndStatus(
                user.getId(), Booking.BookingStatus.PENDING
        );

        long approved = bookingRepository.countByUserIdAndStatus(
                user.getId(), Booking.BookingStatus.APPROVED
        );

        return new DashboardResponse(total, pending, approved);
    }

    private User getUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (user.getRole() != User.Role.USER) {
            throw new IllegalArgumentException("Only users can access this resource");
        }
        return user;
    }

    private ProfileResponse toProfile(User user) {
        return new ProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name()
        );
    }
}
