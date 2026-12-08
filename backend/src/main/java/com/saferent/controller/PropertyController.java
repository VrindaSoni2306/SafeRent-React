package com.saferent.controller;

import com.saferent.dto.request.PropertyRequestDTO;
import com.saferent.dto.response.PropertyResponseDTO;
import com.saferent.dto.response.OwnerDashboardResponse;
import com.saferent.service.PropertyService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class PropertyController {

    private final PropertyService propertyService;

    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

    // Public properties
    @GetMapping("/properties")
    public ResponseEntity<List<PropertyResponseDTO>> getProperties() {
        return ResponseEntity.ok(propertyService.getActiveProperties());
    }

    @GetMapping("/properties/{id}")
    public ResponseEntity<PropertyResponseDTO> getProperty(@PathVariable Long id) {
        return ResponseEntity.ok(propertyService.getPublicProperty(id));
    }

    // Owner adds property
    @PostMapping("/owner/properties")
    public ResponseEntity<PropertyResponseDTO> addProperty(
            @Valid @RequestBody PropertyRequestDTO dto,
            Authentication authentication) {

        PropertyResponseDTO saved = propertyService.addProperty(
                dto,
                authentication.getName()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // Owner gets own properties
    @GetMapping("/owner/properties")
    public ResponseEntity<List<PropertyResponseDTO>> getOwnerProperties(
            Authentication authentication) {

        return ResponseEntity.ok(
                propertyService.getOwnerProperties(authentication.getName())
        );
    }

    @GetMapping("/owner/stats")
    public ResponseEntity<OwnerDashboardResponse> getOwnerStats(
            Authentication authentication) {
        return ResponseEntity.ok(
                propertyService.getOwnerDashboardStats(authentication.getName())
        );
    }

    // Owner updates own property
    @PutMapping("/owner/properties/{id}")
    public ResponseEntity<PropertyResponseDTO> updateProperty(
            @PathVariable Long id,
            @Valid @RequestBody PropertyRequestDTO dto,
            Authentication authentication) {

        PropertyResponseDTO updated = propertyService.updateProperty(
                id,
                dto,
                authentication.getName()
        );

        return ResponseEntity.ok(updated);
    }

    // Owner deletes own property
    @DeleteMapping("/owner/properties/{id}")
    public ResponseEntity<Void> deleteProperty(
            @PathVariable Long id,
            Authentication authentication) {

        propertyService.deleteProperty(id, authentication.getName());

        return ResponseEntity.noContent().build();
    }
}
