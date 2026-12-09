package com.saferent.service;

import com.saferent.entity.Booking;
import com.saferent.entity.Property;
import com.saferent.entity.User;

import com.saferent.repository.BookingRepository;
import com.saferent.repository.PropertyRepository;
import com.saferent.repository.UserRepository;

import com.saferent.dto.request.BookingRequest;
import com.saferent.dto.response.BookingResponse;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;

    public BookingService(BookingRepository bookingRepository,
                          UserRepository userRepository,
                          PropertyRepository propertyRepository) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.propertyRepository = propertyRepository;
    }

    // Create Booking
    public BookingResponse createBooking(BookingRequest request) {

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Property property = propertyRepository.findById(request.getPropertyId())
                .filter(p -> p.getStatus() == Property.PropertyStatus.ACTIVE
                        || p.getStatus() == Property.PropertyStatus.APPROVED)
                .orElseThrow(() -> new RuntimeException("Property not available"));

        boolean alreadyBooked = bookingRepository.findByUserId(user.getId())
                .stream()
                .anyMatch(b -> b.getProperty().getId().equals(property.getId())
                        && (b.getStatus() == Booking.BookingStatus.PENDING
                        || b.getStatus() == Booking.BookingStatus.APPROVED));

        if (alreadyBooked) {
            throw new RuntimeException("Active booking already exists");
        }

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setProperty(property);
        booking.setStatus(Booking.BookingStatus.PENDING);

        return convertToOwnerResponse(bookingRepository.save(booking));
    }

    // Get My Bookings
    public List<BookingResponse> getMyBookings(Long userId) {

        return bookingRepository.findByUserId(userId)
                .stream()
                .map(this::convertToOwnerResponse)
                .toList();
    }

    // Get Booking Details
    public BookingResponse getBookingDetails(Long bookingId, Long userId) {

        return convertToOwnerResponse(getUserBooking(bookingId, userId));
    }

    // Cancel Booking
    public BookingResponse cancelBooking(Long bookingId, Long userId) {

        Booking booking = getUserBooking(bookingId, userId);

        if (booking.getStatus() != Booking.BookingStatus.PENDING) {
            throw new RuntimeException("Only pending bookings can be cancelled");
        }

        booking.setStatus(Booking.BookingStatus.CANCELLED);
        return convertToOwnerResponse(bookingRepository.save(booking));
    }

    // Get bookings for property owner
    public List<BookingResponse> getOwnerBookings(String ownerEmail) {
        User owner = getOwner(ownerEmail);
        return bookingRepository.findByPropertyOwnerId(owner.getId())
                .stream()
                .map(this::convertToOwnerResponse)
                .toList();
    }

    // Update booking status by property owner
    public BookingResponse updateOwnerBookingStatus(Long bookingId, String status, String ownerEmail) {
        User owner = getOwner(ownerEmail);
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getProperty().getOwner().getId().equals(owner.getId())) {
            throw new RuntimeException("You are not allowed to manage this booking");
        }

        if (status == null) {
            throw new RuntimeException("Booking status is required");
        }

        String normalizedStatus = status.toUpperCase();
        if (!normalizedStatus.equals("APPROVED") && !normalizedStatus.equals("REJECTED")) {
            throw new RuntimeException("Status must be APPROVED or REJECTED");
        }

        booking.setStatus(Booking.BookingStatus.valueOf(normalizedStatus));
        return convertToOwnerResponse(bookingRepository.save(booking));
    }

    // Get owner by email
    private User getOwner(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new RuntimeException("Owner not found"));
        if (owner.getRole() != User.Role.OWNER) {
            throw new RuntimeException("Only owners can manage booking requests");
        }
        return owner;
    }

    // Verify booking belongs to user
    private Booking getUserBooking(Long bookingId, Long userId) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized booking access");
        }

        return booking;
    }

    // Convert Entity to Response for owner
    private BookingResponse convertToOwnerResponse(Booking booking) {

        Property property = booking.getProperty();
        User user = booking.getUser();

        return new BookingResponse(
                booking.getId(),
                property.getId(),
                property.getTitle(),
                property.getLocation(),
                property.getRent(),
                booking.getBookingDate(),
                booking.getStatus().name(),
                user.getName(),
                user.getEmail()
        );
    }
}
