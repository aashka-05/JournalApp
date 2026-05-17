package net.engineeringdigest.journalApp.ApiResponsePOJO;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;
import org.springframework.stereotype.Component;

@Getter
@Setter

public class WeatherResponse {
    public Current current;
    @Getter
    @Setter
    public class Current{
        @JsonProperty("observation_time")
        public String observationTime;
        public int temperature;
        public int feelslike;
    }



}
