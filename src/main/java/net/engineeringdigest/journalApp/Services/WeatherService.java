package net.engineeringdigest.journalApp.Services;

import net.engineeringdigest.journalApp.ApiResponsePOJO.WeatherResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
@Service
public class WeatherService {
    @Value("${api.key.weather}")
    private String ApiKey;
    private final String API="https://api.weatherstack.com/current?access_key=API_KEY&query=CITY";
    @Autowired
    RestTemplate restTemplate;
    @Autowired
    RedisService redisService;


    public WeatherResponse getWeather(String City){
        WeatherResponse weatherResponse = redisService.get(City,WeatherResponse.class);
        if(weatherResponse!=null){
            return weatherResponse;
        }
        else{
            String fullApi = API.replace("API_KEY",ApiKey).replace("CITY",City);
            weatherResponse= restTemplate.exchange(fullApi, HttpMethod.GET,null,WeatherResponse.class).getBody();
            redisService.set(City,weatherResponse,300l);
            return weatherResponse;
        }
    }
}
