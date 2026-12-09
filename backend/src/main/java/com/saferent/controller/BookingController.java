package com.saferent.controller;

import com.saferent.service.BookingService;
import com.saferent.dto.request.BookingRequest;
import com.saferent.dto.response.BookingResponse;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
    public ResponseEntity<BookingResponse> createBooking(
            @Valid @RequestBody BookingRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingService.createBooking(
                        request.propertyId(),
                        authentication.getName()));
    }

    // My Bookings
    @GetMapping("/bookings/my-bookings")
    public List<BookingResponse> getMyBookings(
            Authentication authentication) {
        return bookingService.getMyBookings(authentication.getName());
    }

    // Booking Details
    @GetMapping("/bookings/{bookingId}")
    public BookingResponse getBookingDetails(
            @PathVariable Long bookingId,
            Authentication authentication) {
        return bookingService.getBookingDetails(bookingId, authentication.getName());
    }

    // Cancel Booking
    @PutMapping("/bookings/{bookingId}/cancel")
    public BookingResponse cancelBooking(
            @PathVariable Long bookingId,
            Authentication authentication) {
        return bookingService.cancelBooking(bookingId, authentication.getName());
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
