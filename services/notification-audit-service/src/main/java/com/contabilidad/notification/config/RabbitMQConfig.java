package com.contabilidad.notification.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    // Colas existentes
    public static final String PAYMENT_RECEIVED_QUEUE = "payment.received.queue";

    // Nuevas colas para comprobantes
    public static final String PROOF_UPLOADED_QUEUE = "payment.proof.uploaded.queue";
    public static final String PROOF_APPROVED_QUEUE = "payment.proof.approved.queue";
    public static final String PROOF_REJECTED_QUEUE = "payment.proof.rejected.queue";

    // Exchange
    public static final String ACCOUNTING_EXCHANGE = "accounting.exchange";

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

    // Cola existente
    @Bean
    public Queue paymentReceivedQueue() {
        return new Queue(PAYMENT_RECEIVED_QUEUE, true);
    }

    // Nuevas colas
    @Bean
    public Queue proofUploadedQueue() {
        return new Queue(PROOF_UPLOADED_QUEUE, true);
    }

    @Bean
    public Queue proofApprovedQueue() {
        return new Queue(PROOF_APPROVED_QUEUE, true);
    }

    @Bean
    public Queue proofRejectedQueue() {
        return new Queue(PROOF_REJECTED_QUEUE, true);
    }

    // Exchange
    @Bean
    public DirectExchange accountingExchange() {
        return new DirectExchange(ACCOUNTING_EXCHANGE);
    }

    // Binding existente
    @Bean
    public Binding paymentReceivedBinding() {
        return BindingBuilder.bind(paymentReceivedQueue())
                .to(accountingExchange())
                .with("payment.received");
    }

    // Nuevos bindings
    @Bean
    public Binding proofUploadedBinding() {
        return BindingBuilder.bind(proofUploadedQueue())
                .to(accountingExchange())
                .with("payment.proof.uploaded");
    }

    @Bean
    public Binding proofApprovedBinding() {
        return BindingBuilder.bind(proofApprovedQueue())
                .to(accountingExchange())
                .with("payment.proof.approved");
    }

    @Bean
    public Binding proofRejectedBinding() {
        return BindingBuilder.bind(proofRejectedQueue())
                .to(accountingExchange())
                .with("payment.proof.rejected");
    }
}