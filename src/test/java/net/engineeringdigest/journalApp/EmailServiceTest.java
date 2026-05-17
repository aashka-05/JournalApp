package net.engineeringdigest.journalApp;

import net.engineeringdigest.journalApp.Repository.UserRepository;
import net.engineeringdigest.journalApp.Services.EmailService;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;

@SpringBootTest
public class EmailServiceTest {
    @Autowired
    EmailService emailService;
    @MockBean
    UserRepository userRepository;
    String body = "Hey, this is the first time I am sending an email using springboot hehe yayyy";
    @Test
    public void sendmail(){
        emailService.sendMail("itsaashka11@gmail.com","My first springboot email",body);
    }
}
