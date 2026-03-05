package com.cloudmart.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;

@Document(collection = "products_extended")
public class ProductExtended {

    @Id
    private String id; // Matches MySQL Product ID
    private String richDescription;
    private List<Faq> faqs;

    public ProductExtended() {}

    public ProductExtended(String id, String richDescription, List<Faq> faqs) {
        this.id = id;
        this.richDescription = richDescription;
        this.faqs = faqs;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getRichDescription() {
        return richDescription;
    }

    public void setRichDescription(String richDescription) {
        this.richDescription = richDescription;
    }

    public List<Faq> getFaqs() {
        return faqs;
    }

    public void setFaqs(List<Faq> faqs) {
        this.faqs = faqs;
    }

    public static class Faq {
        private String question;
        private String answer;

        public Faq() {}

        public Faq(String question, String answer) {
            this.question = question;
            this.answer = answer;
        }

        public String getQuestion() {
            return question;
        }

        public void setQuestion(String question) {
            this.question = question;
        }

        public String getAnswer() {
            return answer;
        }

        public void setAnswer(String answer) {
            this.answer = answer;
        }
    }
}
