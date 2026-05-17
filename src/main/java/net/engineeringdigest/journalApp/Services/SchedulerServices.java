package net.engineeringdigest.journalApp.Services;

import net.engineeringdigest.journalApp.Entity.JournalContent;
import net.engineeringdigest.journalApp.Entity.User;
import net.engineeringdigest.journalApp.Enums.Sentiment;
import net.engineeringdigest.journalApp.Repository.UserRepositoryImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class SchedulerServices {

    @Autowired
    UserRepositoryImpl userRepositoryImpl;

    @Autowired
    EmailService emailService;

    //@Scheduled(cron = "0 0/2 * * * ?")
    public void findUserSendMail(){
        List<User> users = userRepositoryImpl.findUSERwithSA();
        for(User user:users){
            List<JournalContent> entries = user.getEntries();
            List<Sentiment> sentiments = entries.stream().filter(x->x.getDate().isAfter(LocalDateTime.now().minus(7, ChronoUnit.DAYS))).map(x->x.getSentiment()).collect(Collectors.toList());
            Map<Sentiment,Integer> sentimentCount = new HashMap<>();
            for(Sentiment sentiment:sentiments){
                if(sentiment!=null){
                    sentimentCount.put(sentiment,sentimentCount.getOrDefault(sentiment,0)+1);
                }
            }
            int maxCount=0;
            Sentiment maxSentiment=null;
            for(Sentiment sentiment:sentimentCount.keySet()){
                if(sentimentCount.get(sentiment)>maxCount){
                    maxCount=sentimentCount.get(sentiment);
                    maxSentiment=sentiment;
                }
            }
            emailService.sendMail(user.getEmail(),"Weekly Sentiment Analysis","Your average mood for this week was "+maxSentiment.toString());
        }
    }
}
