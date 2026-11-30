
package com.saferent.controller;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class TestController {

    @GetMapping("/user/test")
    public String userTest() {
        return "USER access successful!";
    }

    @GetMapping("/owner/test")
    public String ownerTest() {
        return "OWNER access successful!";
    }

    @GetMapping("/admin/test")
    public String adminTest() {
        return "ADMIN access successful!";
    }
}
