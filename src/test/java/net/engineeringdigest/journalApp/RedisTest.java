package net.engineeringdigest.journalApp;

import lombok.extern.slf4j.Slf4j;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.redis.core.RedisTemplate;

@SpringBootTest
@Slf4j
public class RedisTest {

    @Autowired
    private RedisTemplate redisTemplate;

    @Test
    void redisCheck(){
        redisTemplate.opsForValue().set("hey","aashka");
        Object name = redisTemplate.opsForValue().get("wow");
        if(name==null){
            log.error("Exception");
        }
    }
}
