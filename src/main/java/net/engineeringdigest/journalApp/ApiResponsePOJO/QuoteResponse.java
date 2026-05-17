package net.engineeringdigest.journalApp.ApiResponsePOJO;

import lombok.Data;
import org.springframework.stereotype.Component;

@Data
public class QuoteResponse {

        public String quote;
        public String author;
        public String category;

}
