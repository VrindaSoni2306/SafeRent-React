
package com.saferent.dto.response;

import java.time.LocalDateTime;

public class BookingResponse {

    private Long id;
    private Long propertyId;
    private String propertyTitle;
    private String location;
    private Double rent;
    private LocalDateTime bookingDate;
    private String status;

    public BookingResponse(Long id, Long propertyId,
            String propertyTitle, String location,
            Double rent, LocalDateTime bookingDate,
            String status) {

        this.id = id;
        this.propertyId = propertyId;
        this.propertyTitle = propertyTitle;
        this.location = location;
        this.rent = rent;
        this.bookingDate = bookingDate;
        this.status = status;
    }

    public Long getId() { return id; }
    public Long getPropertyId() { return propertyId; }
    public String getPropertyTitle() { return propertyTitle; }
    public String getLocation() { return location; }
    public Double getRent() { return rent; }
    public LocalDateTime getBookingDate() { return bookingDate; }
    public String getStatus() { return status; }
}
