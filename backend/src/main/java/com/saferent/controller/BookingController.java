package com.saferent.controller;

import com.saferent.service.BookingService;
import com.saferent.dto.request.BookingRequest;
import com.saferent.dto.response.BookingResponse;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // Create Booking
    @PostMapping("/bookings")
    public BookingResponse createBooking(
            @RequestBody BookingRequest request) {
        return bookingService.createBooking(request);
    }

    // My Bookings
    @GetMapping("/bookings/my-bookings")
    public List<BookingResponse> getMyBookings(
            @RequestParam Long userId) {
        return bookingService.getMyBookings(userId);
    }

    // Booking Details
    @GetMapping("/bookings/{bookingId}")
    public BookingResponse getBookingDetails(
            @PathVariable Long bookingId,
            @RequestParam Long userId) {
        return bookingService.getBookingDetails(bookingId, userId);
    }

    // Cancel Booking
    @PutMapping("/bookings/{bookingId}/cancel")
    public BookingResponse cancelBooking(
            @PathVariable Long bookingId,
            @RequestParam Long userId) {
        return bookingService.cancelBooking(bookingId, userId);
    }

    // Owner Bookings
    @GetMapping("/owner/bookings")
    public List<BookingResponse> getOwnerBookings(Authentication authentication) {
        return bookingService.getOwnerBookings(authentication.getName());
    }

    // Update Owner Booking Status
    @PutMapping("/owner/bookings/{bookingId}/{status}")
    public BookingResponse updateOwnerBookingStatus(
            @PathVariable Long bookingId,
            @PathVariable String status,
            Authentication authentication) {
        return bookingService.updateOwnerBookingStatus(
                bookingId,
                status,
                authentication.getName()
        );
    }
}
