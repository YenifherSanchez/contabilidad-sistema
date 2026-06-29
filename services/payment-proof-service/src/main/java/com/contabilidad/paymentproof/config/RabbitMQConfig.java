package com.contabilidad.paymentproof.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE = "accounting.exchange";

    // Colas
    public static final String QUEUE_PROOF_UPLOADED = "payment.proof.uploaded.queue";
    public static final String QUEUE_PROOF_APPROVED = "payment.proof.approved.queue";
    public static final String QUEUE_PROOF_REJECTED = "payment.proof.rejected.queue";

    // Routing keys
    public static final String RK_UPLOADED = "payment.proof.uploaded";
    public static final String RK_APPROVED = "payment.proof.approved";
    public static final String RK_REJECTED = "payment.proof.rejected";

    @Bean
    public Jackson2JsonMessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory,
                                         Jackson2JsonMessageConverter converter) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(converter);
        return template;
    }

    @Bean
    public DirectExchange accountingExchange() {
        return new DirectExchange(EXCHANGE);
    }

    @Bean
    public Queue uploadedQueue() { return new Queue(QUEUE_PROOF_UPLOADED, true); }
    @Bean
    public Queue approvedQueue() { return new Queue(QUEUE_PROOF_APPROVED, true); }
    @Bean
    public Queue rejectedQueue() { return new Queue(QUEUE_PROOF_REJECTED, true); }

    @Bean
    public Binding uploadedBinding() { return BindingBuilder.bind(uploadedQueue()).to(accountingExchange()).with(RK_UPLOADED); }
    @Bean
    public Binding approvedBinding() { return BindingBuilder.bind(approvedQueue()).to(accountingExchange()).with(RK_APPROVED); }
    @Bean
    public Binding rejectedBinding() { return BindingBuilder.bind(rejectedQueue()).to(accountingExchange()).with(RK_REJECTED); }
}