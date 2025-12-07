import pika
import json
from typing import Dict
from datetime import datetime
import requests
import schedule
import time
from dotenv import load_dotenv
import os
import pytz


load_dotenv()

class RabbitmqPublisher:
    MAX_RETRY_ATTEMPTS = 5

    def __init__(self):
        self.__host = os.getenv("host")
        self.__port = int(os.getenv("port"))
        self.__username = os.getenv("user")
        self.__password = os.getenv("password")
        self.__exchange = os.getenv("exchange")
        self.__routing_key = os.getenv("routing_key")
        self.__connection = None
        self.__channel = None
        self.__create_channel()

    def __create_channel(self, attempt=1):
        try:
            connection_params = pika.ConnectionParameters(
                host=self.__host,
                port=self.__port,
                credentials=pika.PlainCredentials(
                    username=self.__username,
                    password=self.__password
                ),
                heartbeat=60,
                blocked_connection_timeout=300,
                connection_attempts=5,
                retry_delay=5,
            )

            self.__connection = pika.BlockingConnection(connection_params)
            self.__channel = self.__connection.channel()

            self.__channel.exchange_declare(
                exchange=self.__exchange,
                exchange_type="direct",
                durable=True
            )
            self.__channel.confirm_delivery()
            print("🔌 Conectado ao RabbitMQ!")

        except Exception as e:
            print(f"❌ Erro ao conectar: {e}")
            if attempt >= self.MAX_RETRY_ATTEMPTS:
                raise ConnectionError("💥 Falha ao conectar ao RabbitMQ após várias tentativas!")
            print(f"⏳ Tentando reconectar... (tentativa {attempt})")
            time.sleep(5)
            self.__create_channel(attempt + 1)

    def send_message(self, body: Dict):
        try:
            # Recria conexão se estiver fechada
            if not self.__connection or self.__connection.is_closed:
                print("🔄 Reconectando ao RabbitMQ...")
                self.__create_channel()

            self.__channel.basic_publish(
                exchange=self.__exchange,
                routing_key=self.__routing_key,
                body=json.dumps(body),
                properties=pika.BasicProperties(delivery_mode=2)
            )
            print("📩 Mensagem enviada com sucesso!")

        except Exception as e:
            print(f"❌ Erro ao enviar: {e}")
            self.__create_channel()
            self.send_message(body) 

    def getWeatherData(self):
     try:
        lat = -23.55498
        lon = -46.66539
        url = (
            "https://api.open-meteo.com/v1/forecast?"
            f"latitude={lat}&longitude={lon}&"
            "hourly=temperature_2m,relative_humidity_2m,apparent_temperature,"
            "rain,wind_speed_10m,precipitation_probability,weather_code&"
            "timezone=America/Sao_Paulo&"
            "forecast_days=2"  # ← Garante dados do dia atual
        )

        response = requests.get(url)
        response_json = response.json()

        sao_paulo_tz = pytz.timezone('America/Sao_Paulo')
        now = datetime.now(sao_paulo_tz)
        
        # Procura o índice correto pelo timestamp
        target_time = now.replace(minute=0, second=0, microsecond=0).strftime("%Y-%m-%dT%H:%M")
        
        hour_index = None
        for i, time_str in enumerate(response_json["hourly"]["time"]):
            if time_str == target_time:
                hour_index = i
                break
        
        if hour_index is None:
            print(f"⚠️ Timestamp {target_time} não encontrado na API")
            return

        
        payload = {
            "timestamp": now.replace(minute=0, second=0, microsecond=0).isoformat(),
            "location_name": "São Paulo, SP",
            "temperature_2m": response_json["hourly"]["temperature_2m"][hour_index],
            "relative_humidity_2m": response_json["hourly"]["relative_humidity_2m"][hour_index],
            "apparent_temperature": response_json["hourly"]["apparent_temperature"][hour_index],
            "rain": response_json["hourly"]["rain"][hour_index],
            "wind_speed_10m": response_json["hourly"]["wind_speed_10m"][hour_index],
            "precipitation_probability": response_json["hourly"]["precipitation_probability"][hour_index],
            "weather_code": response_json["hourly"]["weather_code"][hour_index],
        }

        self.send_message(payload)

     except Exception as e:
        print(f"⚠️ Falha ao obter dados climáticos: {e}")

if __name__ == "__main__":
    print("🚀 Pipeline Meteorológico iniciado\n")

    publisher = RabbitmqPublisher()

    publisher.getWeatherData()

    schedule.every(1).hours.do(publisher.getWeatherData)

    while True:
        schedule.run_pending()
        time.sleep(1)
