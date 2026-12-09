package com.saferent.service;

import com.saferent.dto.response.BookingResponse;
import com.saferent.entity.Booking;
import com.saferent.entity.Property;
import com.saferent.entity.User;
import com.saferent.repository.BookingRepository;
import com.saferent.repository.PropertyRepository;
import com.saferent.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;

    public BookingService(
            BookingRepository bookingRepository,
            UserRepository userRepository,
            PropertyRepository propertyRepository) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.propertyRepository = propertyRepository;
    }

    @Transactional
    public BookingResponse createBooking(Long propertyId, String userEmail) {
        User user = getUser(userEmail);
        Property property = propertyRepository.findById(propertyId)
                .filter(item -> item.getStatus() == Property.PropertyStatus.ACTIVE
                        || item.getStatus() == Property.PropertyStatus.APPROVED)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Property is not available"));

        if (property.getAvailableRooms() == null || property.getAvailableRooms() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "There are no rooms currently available");
        }

        boolean alreadyBooked = bookingRepository
                .findByUserIdOrderByBookingDateDesc(user.getId())
                .stream()
                .anyMatch(booking -> booking.getProperty().getId().equals(propertyId)
                        && (booking.getStatus() == Booking.BookingStatus.PENDING
                        || booking.getStatus() == Booking.BookingStatus.APPROVED));

        if (alreadyBooked) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You already have an active booking request for this property");
        }

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setProperty(property);
        booking.setStatus(Booking.BookingStatus.PENDING);

        return toResponse(bookingRepository.save(booking));
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(String userEmail) {
        User user = getUser(userEmail);
        return bookingRepository.findByUserIdOrderByBookingDateDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingDetails(Long bookingId, String userEmail) {
        return toResponse(getUserBooking(bookingId, userEmail));
    }

    @Transactional
    public BookingResponse cancelBooking(Long bookingId, String userEmail) {
        Booking booking = getUserBooking(bookingId, userEmail);

        if (booking.getStatus() != Booking.BookingStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Only pending booking requests can be cancelled");
        }

        booking.setStatus(Booking.BookingStatus.CANCELLED);
        return toResponse(bookingRepository.save(booking));
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getOwnerBookings(String ownerEmail) {
        User owner = getOwner(ownerEmail);
        return bookingRepository.findByPropertyOwnerIdOrderByBookingDateDesc(owner.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public BookingResponse updateOwnerBookingStatus(
            Long bookingId, String status, String ownerEmail) {
        User owner = getOwner(ownerEmail);
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking not found"));

        if (!booking.getProperty().getOwner().getId().equals(owner.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "You are not allowed to manage this booking");
        }

        if (booking.getStatus() != Booking.BookingStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Only pending bookings can be reviewed");
        }

        Booking.BookingStatus newStatus;
        try {
            newStatus = Booking.BookingStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException | NullPointerException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Status must be APPROVED or REJECTED");
        }

        if (newStatus != Booking.BookingStatus.APPROVED
                && newStatus != Booking.BookingStatus.REJECTED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Status must be APPROVED or REJECTED");
        }

        if (newStatus == Booking.BookingStatus.APPROVED) {
            Property property = booking.getProperty();
            if (property.getAvailableRooms() == null || property.getAvailableRooms() <= 0) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "There are no rooms currently available to approve this booking");
            }
            property.setAvailableRooms(property.getAvailableRooms() - 1);
            propertyRepository.save(property);
        }

        booking.setStatus(newStatus);
        return toResponse(bookingRepository.save(booking));
    }

    private User getUser(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));
        if (user.getRole() != User.Role.USER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Only users can create or manage bookings");
        }
        return user;
    }

    private User getOwner(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Owner not found"));
        if (owner.getRole() != User.Role.OWNER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Only owners can manage booking requests");
        }
        return owner;
    }

    private Booking getUserBooking(Long bookingId, String userEmail) {
        User user = getUser(userEmail);
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking not found"));

        if (!booking.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "You are not allowed to access this booking");
        }

        return booking;
    }

    private BookingResponse toResponse(Booking booking) {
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
