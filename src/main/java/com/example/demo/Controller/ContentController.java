package com.example.demo.Controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class ContentController {
    
    @GetMapping("/req/login")
    public String login(){
        return "login";
    }
    
    @GetMapping("/req/signup")
    public String signup(){
        return "signup";
    }
    
    @GetMapping("/index")
    public String home(){
        return "index";
    }
    
    @GetMapping("/agreement_creation_wizard")
    public String agreementWizard(){
        return "agreement_creation_wizard";
    }

    @GetMapping("/step2_project_scope")
    public String step2ProjectScope(){
        return "step2_project_scope";
    }

    @GetMapping("/step3_service_types")
    public String step3ServiceTypes(){
        return "step3_service_types";
    }

    @GetMapping("/step4_timeline_milestones")
    public String step4TimelineMilestones(){
        return "step4_timeline_milestones";
    }

    @GetMapping("/step5_cost_breakdown")
    public String step5CostBreakdown(){
        return "step5_cost_breakdown";
    }
}
