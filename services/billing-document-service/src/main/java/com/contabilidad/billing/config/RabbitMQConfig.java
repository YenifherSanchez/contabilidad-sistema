package com.contabilidad.billing.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConditionalOnProperty(name = "rabbitmq.enabled", havingValue = "true")
public class RabbitMQConfig {

    public static final String EXCHANGE = "accounting.exchange";
    public static final String QUEUE_INVOICE_CREATED = "invoice.created.queue";
    public static final String ROUTING_KEY_INVOICE_CREATED = "invoice.created";

    @Bean
    public TopicExchange accountingExchange() {
        return new TopicExchange(EXCHANGE);
    }

    @Bean
    public Queue invoiceCreatedQueue() {
        return QueueBuilder.durable(QUEUE_INVOICE_CREATED).build();
    }

    @Bean
    public Binding invoiceCreatedBinding(Queue invoiceCreatedQueue, TopicExchange accountingExchange) {
        return BindingBuilder
                .bind(invoiceCreatedQueue)
                .to(accountingExchange)
                .with(ROUTING_KEY_INVOICE_CREATED);
    }

    // Converter para serializar eventos a JSON automáticamente
    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(jsonMessageConverter());
        return template;
    }
}