
package com.saferent.repository;

import com.saferent.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    // User ki bookings
    List<Booking> findByUserIdOrderByBookingDateDesc(Long userId);

    // Owner ki properties par aayi bookings
    List<Booking> findByPropertyOwnerIdOrderByBookingDateDesc(Long ownerId);

    // Dashboard booking counts
    long countByUserId(Long userId);

    long countByUserIdAndStatus(
        Long userId,
        Booking.BookingStatus status
    );
}
