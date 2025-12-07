package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/joho/godotenv"
	amqp "github.com/rabbitmq/amqp091-go"
)

type Weather struct {
	Timestamp                string  `json:"timestamp"`
	LocationName             string  `json:"location_name"`
	Temperature2m            float64 `json:"temperature_2m"`
	RelativeHumidity2m       int     `json:"relative_humidity_2m"`
	ApparentTemperature      float64 `json:"apparent_temperature"`
	Rain                     float64 `json:"rain"`
	WindSpeed10m             float64 `json:"wind_speed_10m"`
	PrecipitationProbability int     `json:"precipitation_probability"`
	WeatherCode              int     `json:"weather_code"`
}

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("⚠️  Arquivo .env não encontrado, usando variáveis do sistema")
	}

	rabbitURI := getEnv("RABBITMQ_URI", "amqp://guest:guest@rabbitmq:5672/")
	exchange := getEnv("RABBITMQ_EXCHANGE", "weather")
	queue := getEnv("RABBITMQ_QUEUE", "weather")
	routingKey := getEnv("RABBITMQ_ROUTING_KEY", "weather.data")
	nestAPIURL := getEnv("NEST_API_URL", "http://localhost:3000")

	log.Println("🚀 Iniciando consumer...")

	conn, err := amqp.Dial(rabbitURI)
	if err != nil {
		log.Fatalf("❌ Erro ao conectar RabbitMQ: %v", err)
	}
	defer conn.Close()
	log.Println("✅ Conectado ao RabbitMQ")

	ch, err := conn.Channel()
	if err != nil {
		log.Fatalf("❌ Erro ao criar canal: %v", err)
	}
	defer ch.Close()

	// QoS - processa 1 mensagem por vez
	err = ch.Qos(1, 0, false)
	if err != nil {
		log.Fatalf("❌ Erro ao configurar QoS: %v", err)
	}

	err = ch.ExchangeDeclare(exchange, "direct", true, false, false, false, nil)
	if err != nil {
		log.Fatalf("❌ Erro ao declarar exchange: %v", err)
	}

	q, err := ch.QueueDeclare(queue, true, false, false, false, nil)
	if err != nil {
		log.Fatalf("❌ Erro ao declarar fila: %v", err)
	}

	err = ch.QueueBind(
		q.Name,
		routingKey,
		exchange,
		false,
		nil,
	)
	if err != nil {
		log.Fatalf("❌ Erro ao vincular fila ao exchange: %v", err)
	}

	log.Printf("✅ Fila '%s' pronta (%d mensagens)", q.Name, q.Messages)

	msgs, err := ch.Consume(q.Name, "", false, false, false, false, nil)
	if err != nil {
		log.Fatalf("❌ Failed to register a consumer: %v", err)
	}
	log.Println("✅ Consumer registrado com sucesso")

	go func() {
		for msg := range msgs {
			log.Println("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
			log.Printf("📨 Mensagem recebida")

			var weatherData Weather
			err := json.Unmarshal(msg.Body, &weatherData)

			if err != nil {
				log.Printf("❌ JSON inválido: %v", err)
				msg.Nack(false, false) // Descarta
				continue
			}

			log.Printf("🌡️  %.1f°C em %s", weatherData.Temperature2m, weatherData.LocationName)

			err = sendMessagesWithRetry(weatherData, nestAPIURL, 3)

			if err != nil {
				log.Printf("❌ Erro após retries: %v", err)
				msg.Nack(false, false) // Descarta após falhar
			} else {
				log.Println("✅ Mensagem processada com sucesso")
				msg.Ack(false) // Confirma
			}

			log.Println("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
		}
	}()

	log.Println("⏳ Aguardando mensagens... (Ctrl+C para sair)")
	sigChan := make(chan os.Signal, 1)
	signal.Notify(sigChan, os.Interrupt, syscall.SIGTERM)
	<-sigChan

	log.Println("\n🛑 Encerrando...")
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func sendMessagesWithRetry(body Weather, url string, maxRetries int) error {
	var lastErr error
	delay := 2 * time.Second

	for attempt := 1; attempt <= maxRetries; attempt++ {
		log.Printf("🔄 Tentativa %d/%d", attempt, maxRetries)

		err := sendMessages(body, url)

		if err == nil {
			if attempt > 1 {
				log.Printf("✅ Sucesso na tentativa %d", attempt)
			}
			return nil
		}

		lastErr = err
		log.Printf("⚠️  Falha: %v", err)

		if attempt < maxRetries {
			log.Printf("⏳ Aguardando %v...", delay)
			time.Sleep(delay)
			delay *= 2 
		}
	}

	return fmt.Errorf("falhou após %d tentativas: %w", maxRetries, lastErr)
}

func sendMessages(body Weather, url string) error {
	// Converter para JSON (sem formatação)
	jsonData, err := json.Marshal(body)
	if err != nil {
		return fmt.Errorf("erro ao serializar: %w", err)
	}

	resp, err := http.Post(
		url,
		"application/json",        
		bytes.NewBuffer(jsonData), 
	)
	if err != nil {
		return fmt.Errorf("erro HTTP: %w", err)
	}
	defer resp.Body.Close() 

	if resp.StatusCode != 201 {
		return fmt.Errorf("API retornou status %d", resp.StatusCode)
	}

	log.Printf("📤 Enviado para API (status: %d)", resp.StatusCode)
	return nil
}
