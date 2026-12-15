package com.notifi.controller;

import com.notifi.dto.LoginRequest;
import com.notifi.dto.SignUpRequest;
import com.notifi.service.UserService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins="*")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService){
        this.userService = userService;
    }

    @PostMapping("/signup")
    public String signup(@RequestBody SignUpRequest request){

        String result = userService.signup(request);

        if(result.equals("SUCCESS")){
            return "Successfully Signed Up";
        }

        return result;
    }

    @PostMapping("/login")
public String login(@RequestBody LoginRequest request){

    String username = userService.login(
    request.getUname(),
    request.getPassword()
);

    if(username != null){
        return username; 
    }

    return "INVALID_CREDENTIALS";
}

}