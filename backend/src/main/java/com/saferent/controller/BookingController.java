
package com.saferent.controller;

import com.saferent.service.BookingService;
import com.saferent.dto.request.BookingRequest;
import com.saferent.dto.response.BookingResponse;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // Create Booking
    @PostMapping
    public BookingResponse createBooking(
            @RequestBody BookingRequest request) {
        return bookingService.createBooking(request);
    }

    // My Bookings
    @GetMapping("/my-bookings")
    public List<BookingResponse> getMyBookings(
            @RequestParam Long userId) {
        return bookingService.getMyBookings(userId);
    }

    // Booking Details
    @GetMapping("/{bookingId}")
    public BookingResponse getBookingDetails(
            @PathVariable Long bookingId,
            @RequestParam Long userId) {
        return bookingService.getBookingDetails(bookingId, userId);
    }

    // Cancel Booking
    @PutMapping("/{bookingId}/cancel")
    public BookingResponse cancelBooking(
            @PathVariable Long bookingId,
            @RequestParam Long userId) {
        return bookingService.cancelBooking(bookingId, userId);
    }
}
