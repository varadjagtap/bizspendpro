package com.bizspend.backend.controller;

import com.bizspend.backend.dto.AdvisorRequest;
import com.bizspend.backend.dto.AdvisorResponse;
import com.bizspend.backend.service.AdvisorService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/advisor")
@CrossOrigin(origins = "*")
public class AdvisorController {

    private final AdvisorService advisorService;

    public AdvisorController(AdvisorService advisorService) {
        this.advisorService = advisorService;
    }

    @PostMapping("/{userId}")
    public AdvisorResponse askAdvisor(
            @PathVariable Long userId,
            @RequestBody AdvisorRequest request
    ) {
        String answer = advisorService.answerQuestion(userId, request.getQuestion());
        return new AdvisorResponse(answer);
    }
}
