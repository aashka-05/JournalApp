package net.engineeringdigest.journalApp.Services;

import net.engineeringdigest.journalApp.ApiResponsePOJO.QuoteResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Service
public class QuoteService {
    @Value("${api.key.quotes}")
    private String api_key;
    private final static String API = "https://api.api-ninjas.com/v1/quotes";

    @Autowired
    RestTemplate restTemplate;
    public QuoteResponse getQuote() {
        HttpHeaders httpHeaders = new HttpHeaders();
        httpHeaders.set("X-Api-Key", api_key);
        HttpEntity<Void> response = new HttpEntity<>(httpHeaders);
        ResponseEntity<QuoteResponse[]> result =restTemplate.exchange(API, HttpMethod.GET, response, QuoteResponse[].class);
        QuoteResponse[] quotes = result.getBody();

        return (quotes != null && quotes.length > 0) ? quotes[0] : null;

    }
}




