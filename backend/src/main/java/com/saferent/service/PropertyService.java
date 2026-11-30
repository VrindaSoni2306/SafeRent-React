package com.saferent.service;

import com.saferent.entity.Property;
import com.saferent.entity.User;
import com.saferent.repository.PropertyRepository;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final EntityManager entityManager;

    public PropertyService(PropertyRepository propertyRepository,
                           EntityManager entityManager) {
        this.propertyRepository = propertyRepository;
        this.entityManager = entityManager;
    }

    public Property addProperty(Property property, Long ownerId) {

        User owner = entityManager.getReference(User.class, ownerId);

        property.setOwner(owner);
        property.setStatus(Property.PropertyStatus.ACTIVE);

        return propertyRepository.save(property);
    }

    public List<Property> getMyProperties(Long ownerId) {
        return propertyRepository.findByOwnerId(ownerId);
    }

    public Property updateProperty(Long id, Property updated, Long ownerId) {

        Property property = propertyRepository
                .findByIdAndOwner_Id(id, ownerId)
                .orElseThrow(() -> new RuntimeException("Property not found"));

        property.setTitle(updated.getTitle());
        property.setDescription(updated.getDescription());
        property.setLocation(updated.getLocation());
        property.setRent(updated.getRent());
        property.setPropertyType(updated.getPropertyType());
        property.setImageUrl(updated.getImageUrl());

        return propertyRepository.save(property);
    }

    public void deleteProperty(Long id, Long ownerId) {

        Property property = propertyRepository
                .findByIdAndOwner_Id(id, ownerId)
                .orElseThrow(() -> new RuntimeException("Property not found"));

        propertyRepository.delete(property);
    }
}