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
    private String userName;
    private String userEmail;

    public BookingResponse(Long id, Long propertyId,
            String propertyTitle, String location,
            Double rent, LocalDateTime bookingDate,
            String status) {
        this(id, propertyId, propertyTitle, location, rent, bookingDate, status, null, null);
    }

    public BookingResponse(Long id, Long propertyId,
            String propertyTitle, String location,
            Double rent, LocalDateTime bookingDate,
            String status, String userName, String userEmail) {
        this.id = id;
        this.propertyId = propertyId;
        this.propertyTitle = propertyTitle;
        this.location = location;
        this.rent = rent;
        this.bookingDate = bookingDate;
        this.status = status;
        this.userName = userName;
        this.userEmail = userEmail;
    }

    public Long getId() { return id; }
    public Long getPropertyId() { return propertyId; }
    public String getPropertyTitle() { return propertyTitle; }
    public String getLocation() { return location; }
    public Double getRent() { return rent; }
    public LocalDateTime getBookingDate() { return bookingDate; }
    public String getStatus() { return status; }
    public String getUserName() { return userName; }
    public String getUserEmail() { return userEmail; }
}
