package com.notifi.service;

import com.notifi.model.User;
import com.notifi.repository.UserRepository;
import com.notifi.dto.SignUpRequest;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public UserService(UserRepository userRepository){
        this.userRepository = userRepository;
    }

    public String signup(SignUpRequest request){

        Optional<User> existingUser = userRepository.findByEmail(request.getEmail());

        if(existingUser.isPresent()){
            return "Email already exists";
        }
        if(userRepository.findByUname(request.getUname()).isPresent()){
            return "Username already taken";
        }

        User user = new User();

        user.setUname(request.getUname());
        user.setEmail(request.getEmail());
        user.setBranch(request.getBranch());
        user.setRollNo(request.getRollNo());
        user.setBatch(request.getBatch());

        String hashedPassword = encoder.encode(request.getPassword());
        user.setPassword(hashedPassword);

        userRepository.save(user);

        return "SUCCESS";
    }

    public String login(String uname, String password){

    Optional<User> user = userRepository.findByUname(uname);

    if(user.isEmpty()){
        return null;
    }

    if(encoder.matches(password, user.get().getPassword())){
        return user.get().getUname();
    }

    return null;
}
//  UPDATE USERNAME
public String updateUsername(String oldUname, String newUname) {

    Optional<User> userOpt = userRepository.findByUname(oldUname);

    if(userOpt.isEmpty()) return "User not found";
    if(userRepository.findByUname(newUname).isPresent()) return "Username already taken";

    User user = userOpt.get();

    user.setUname(newUname);
    userRepository.save(user);

    return "Username updated";
}

//  UPDATE EMAIL
public String updateEmail(String uname, String newEmail) {

    Optional<User> userOpt = userRepository.findByUname(uname);

    if(userOpt.isEmpty()) return "User not found";

    User user = userOpt.get();
    user.setEmail(newEmail);

    userRepository.save(user);

    return "Email updated";
}

// UPDATE PASSWORD
public String updatePassword(String uname, String newPassword) {

    Optional<User> userOpt = userRepository.findByUname(uname);

    if(userOpt.isEmpty()) return "User not found";

    User user = userOpt.get();

    String hashed = encoder.encode(newPassword);
    user.setPassword(hashed);

    userRepository.save(user);

    return "Password updated";
}

// GET USER DETAILS
public User getUserByUname(String uname) {
    Optional<User> userOpt = userRepository.findByUname(uname);
    return userOpt.orElse(null);
}

// UPDATE AVATAR
public String updateAvatarId(String uname, String avatarId) {
    Optional<User> userOpt = userRepository.findByUname(uname);
    if(userOpt.isEmpty()) return "User not found";
    
    User user = userOpt.get();
    user.setAvatarId(avatarId);
    userRepository.save(user);

    return "Avatar updated";
}

}