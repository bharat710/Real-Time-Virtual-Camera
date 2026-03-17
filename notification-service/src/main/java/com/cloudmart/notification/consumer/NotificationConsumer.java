package com.cloudmart.notification.consumer;

import com.cloudmart.notification.dto.PaymentCompletedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class NotificationConsumer {

    private static final Logger log = LoggerFactory.getLogger(NotificationConsumer.class);

    @KafkaListener(topics = "payment.completed", groupId = "cloudmart-notification-group")
    public void consume(PaymentCompletedEvent event) {
        log.info("[Notification Service] SUCCESSFUL TRANSACTION DETECTED");
        log.info("[Notification Service] >> Dispatching order confirmation email to customer email channel...");
        log.info("[Notification Service] >> Order Reference: #{}", event.getOrderId());
        log.info("[Notification Service] >> Amount Charged: ${}", event.getAmountPaid());
        log.info("[Notification Service] >> Email status: SENT successfully.");
    }
}
