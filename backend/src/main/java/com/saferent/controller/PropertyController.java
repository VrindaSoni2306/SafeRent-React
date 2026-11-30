package com.saferent.controller;

import com.saferent.entity.Property;
import com.saferent.service.PropertyService;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/properties")
@CrossOrigin(origins = "http://localhost:5173")
public class PropertyController {

    private final PropertyService propertyService;

    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

   @PostMapping
    public Property addProperty(@Valid @RequestBody Property property,
                                @RequestParam Long ownerId) {
        return propertyService.addProperty(property, ownerId);
    }

    @GetMapping("/my-properties")
    public List<Property> getMyProperties(@RequestParam Long ownerId) {
        return propertyService.getMyProperties(ownerId);
    }

    @PutMapping("/{id}")
    public Property updateProperty(@PathVariable Long id,
                                   @Valid @RequestBody Property property,
                                   @RequestParam Long ownerId) {
        return propertyService.updateProperty(id, property, ownerId);
    }

    @DeleteMapping("/{id}")
    public String deleteProperty(@PathVariable Long id,
                                 @RequestParam Long ownerId) {
        propertyService.deleteProperty(id, ownerId);
        return "Property deleted successfully!";
    }
}