package com.saferent.service;

import com.saferent.dto.request.PropertyRequestDTO;
import com.saferent.dto.response.PropertyResponseDTO;
import com.saferent.dto.response.OwnerDashboardResponse;
import com.saferent.entity.Property;
import com.saferent.entity.User;
import com.saferent.repository.PropertyRepository;
import com.saferent.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Sort;

import java.util.List;

@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    public PropertyService(
            PropertyRepository propertyRepository,
            UserRepository userRepository) {
        this.propertyRepository = propertyRepository;
        this.userRepository = userRepository;
    }

    private User getOwner(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new RuntimeException("Owner not found"));

        if (owner.getRole() != User.Role.OWNER) {
            throw new RuntimeException("Only owners can manage properties");
        }

        return owner;
    }

    private void validateProperty(PropertyRequestDTO dto) {
        if (dto.title() == null || dto.title().isBlank()) {
            throw new IllegalArgumentException("Property title is required");
        }
        if (dto.location() == null || dto.location().isBlank()) {
            throw new IllegalArgumentException("Location is required");
        }
        if (dto.address() == null || dto.address().isBlank()) {
            throw new IllegalArgumentException("Full address is required");
        }
        if (dto.propertyType() == null || dto.propertyType().isBlank()) {
            throw new IllegalArgumentException("Property type is required");
        }
        if (dto.description() == null || dto.description().isBlank()) {
            throw new IllegalArgumentException("Description is required");
        }
        if (dto.amenities() == null || dto.amenities().isBlank()) {
            throw new IllegalArgumentException("Amenities are required");
        }
        if (dto.imageUrl() == null || dto.imageUrl().isBlank()) {
            throw new IllegalArgumentException("Image URL is required");
        }
        if (dto.rent() == null || dto.rent() <= 0) {
            throw new IllegalArgumentException("Rent must be greater than zero");
        }
        if (dto.rooms() == null || dto.rooms() <= 0) {
            throw new IllegalArgumentException("Total rooms must be at least 1");
        }
        if (dto.availableRooms() == null
                || dto.availableRooms() < 0
                || dto.availableRooms() > dto.rooms()) {
            throw new IllegalArgumentException("Available rooms cannot exceed total rooms");
        }
    }

    @Transactional
    public PropertyResponseDTO addProperty(PropertyRequestDTO dto, String ownerEmail) {
        User owner = getOwner(ownerEmail);
        validateProperty(dto);

        Property property = new Property();
        copyRequestToProperty(dto, property);
        property.setStatus(Property.PropertyStatus.PENDING);
        property.setOwner(owner);

        return toResponse(propertyRepository.save(property));
    }

    @Transactional(readOnly = true)
    public List<PropertyResponseDTO> getActiveProperties() {
        return propertyRepository.findByStatusIn(List.of(
                        Property.PropertyStatus.APPROVED,
                        Property.PropertyStatus.ACTIVE))
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PropertyResponseDTO getPublicProperty(Long propertyId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Property not found"));

        if (property.getStatus() != Property.PropertyStatus.APPROVED
                && property.getStatus() != Property.PropertyStatus.ACTIVE) {
            throw new RuntimeException("Property is not available");
        }

        return toResponse(property);
    }

    @Transactional(readOnly = true)
    public List<PropertyResponseDTO> getAllProperties() {
        return propertyRepository.findAll(Sort.by(Sort.Direction.DESC, "id"))
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public PropertyResponseDTO updateAdminPropertyStatus(
            Long propertyId, Property.PropertyStatus status) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Property not found"));

        if (property.getStatus() != Property.PropertyStatus.PENDING) {
            throw new RuntimeException("Only pending properties can be reviewed");
        }

        property.setStatus(status);
        return toResponse(propertyRepository.save(property));
    }

    @Transactional(readOnly = true)
    public long getPendingPropertyCount() {
        return propertyRepository.countByStatus(Property.PropertyStatus.PENDING);
    }

    @Transactional(readOnly = true)
    public List<PropertyResponseDTO> getOwnerProperties(String ownerEmail) {
        User owner = getOwner(ownerEmail);

        return propertyRepository.findByOwnerId(owner.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OwnerDashboardResponse getOwnerDashboardStats(String ownerEmail) {
        User owner = getOwner(ownerEmail);
        List<Property> properties = propertyRepository.findByOwnerId(owner.getId());

        long approved = properties.stream()
                .filter(property -> property.getStatus() == Property.PropertyStatus.APPROVED
                        || property.getStatus() == Property.PropertyStatus.ACTIVE)
                .count();
        long pending = properties.stream()
                .filter(property -> property.getStatus() == Property.PropertyStatus.PENDING)
                .count();

        return new OwnerDashboardResponse(properties.size(), approved, pending);
    }

    @Transactional
    public PropertyResponseDTO updateProperty(
            Long propertyId, PropertyRequestDTO dto, String ownerEmail) {

        User owner = getOwner(ownerEmail);
        validateProperty(dto);

        Property property = propertyRepository
                .findByIdAndOwnerId(propertyId, owner.getId())
                .orElseThrow(() -> new RuntimeException(
                        "Property not found or you are not allowed to update it"));

        copyRequestToProperty(dto, property);
        return toResponse(propertyRepository.save(property));
    }

    @Transactional
    public void deleteProperty(Long propertyId, String ownerEmail) {
        User owner = getOwner(ownerEmail);

        Property property = propertyRepository
                .findByIdAndOwnerId(propertyId, owner.getId())
                .orElseThrow(() -> new RuntimeException(
                        "Property not found or you are not allowed to delete it"));

        propertyRepository.delete(property);
    }

    private void copyRequestToProperty(PropertyRequestDTO dto, Property property) {
        property.setTitle(dto.title());
        property.setDescription(dto.description());
        property.setLocation(dto.location());
        property.setAddress(dto.address());
        property.setRent(dto.rent());
        property.setPropertyType(dto.propertyType());
        property.setRooms(dto.rooms());
        property.setAvailableRooms(dto.availableRooms());
        property.setAmenities(dto.amenities());
        property.setImageUrl(dto.imageUrl());
    }

    private PropertyResponseDTO toResponse(Property property) {
        User owner = property.getOwner();

        return new PropertyResponseDTO(
                property.getId(),
                property.getTitle(),
                property.getDescription(),
                property.getLocation(),
                property.getAddress(),
                property.getRent(),
                property.getPropertyType(),
                property.getRooms(),
                property.getAvailableRooms(),
                property.getAmenities(),
                property.getImageUrl(),
                property.getStatus().name(),
                owner.getName(),
                owner.getEmail()
        );
    }
}
