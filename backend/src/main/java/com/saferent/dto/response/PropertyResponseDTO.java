
package com.saferent.dto.response;

public class PropertyResponseDTO {

    private Long id;
    private String title;
    private String description;
    private String location;
    private Double rent;
    private String propertyType;
    private String imageUrl;
    private String ownerName;

    public PropertyResponseDTO(Long id, String title,
            String description, String location,
            Double rent, String propertyType,
            String imageUrl, String ownerName) {

        this.id = id;
        this.title = title;
        this.description = description;
        this.location = location;
        this.rent = rent;
        this.propertyType = propertyType;
        this.imageUrl = imageUrl;
        this.ownerName = ownerName;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getLocation() { return location; }
    public Double getRent() { return rent; }
    public String getPropertyType() { return propertyType; }
    public String getImageUrl() { return imageUrl; }
    public String getOwnerName() { return ownerName; }
}
