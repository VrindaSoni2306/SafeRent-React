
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
    public ProfileResponse getProfile(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return new ProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name()
        );
    }

    // Update User Profile
    public ProfileResponse updateProfile(
            Long userId, ProfileUpdateRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setName(request.getName());
        user.setPhone(request.getPhone());

        userRepository.save(user);

        return getProfile(userId);
    }

    // Get User Dashboard
    public DashboardResponse getDashboard(Long userId) {

        long total = bookingRepository.countByUserId(userId);

        long pending = bookingRepository.countByUserIdAndStatus(
                userId, Booking.BookingStatus.PENDING
        );

        long approved = bookingRepository.countByUserIdAndStatus(
                userId, Booking.BookingStatus.APPROVED
        );

        return new DashboardResponse(total, pending, approved);
    }
}
