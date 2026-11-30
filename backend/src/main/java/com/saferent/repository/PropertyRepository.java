package com.saferent.repository;

import com.saferent.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PropertyRepository extends JpaRepository<Property, Long> {

    List<Property> findByOwnerId(Long ownerId);

    List<Property> findByStatus(Property.PropertyStatus status);

    Optional<Property> findByIdAndOwner_Id(Long id, Long ownerId);
}