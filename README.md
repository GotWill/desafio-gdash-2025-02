# Video explicativo

https://youtu.be/Yy1_uhZBT8s


# 🌤️ Full Stack Weather Analytics
Este repositório contém uma aplicação full stack desenvolvida com foco em coleta, processamento, análise e visualização de dados climáticos.

A arquitetura é composta por múltiplos serviços, comunicação assíncrona via mensageria e um dashboard interativo.

# 🚀 Arquitetura Geral
A aplicação é formada pelos seguintes serviços:

● Python (Coletor de Clima)

● Go (Worker de Processamento)

● NestJS (API + Autenticação + IA)

● Front-end em React

● RabbitMQ (Mensageria)

● Todos containerizados com Docker (5 containers totais)

O fluxo principal é:

    Python → RabbitMQ → Go Worker → NestJS → Front-end

# 📌 1. Python — Coleta de Dados Climáticos

✔ O que ele faz:

● Consome dados da API Open-Meteo

● Executa chamadas agendadas (a cada 1 hora)

● Valida e formata os dados conforme um esquema

● Envia as informações ao RabbitMQ

🛠 Recursos implementados:

● Retry automático para tentar reconectar ao RabbitMQ caso o serviço esteja indisponível

● Envio das mensagens seguindo o schema definido

# 📌 2. Worker em Go — Processamento das Mensagens

✔ Funcionalidades:

● Consome mensagens do RabbitMQ

● Valida o payload com base no mesmo esquema utilizado pelo Python

● Implementa retry tanto para conexão quanto para envio/consumo das mensagens

● Repassa os dados processados para a API

# 📌 3. API NestJS — CRUD + Exportação + Inteligência Artificial

A camada de backend possui autenticação, gerenciamento de usuários e manipulação de dados climáticos.

✔ Funcionalidades disponíveis:
👤 CRUD de Usuários

Registro, login e autenticação (rotas protegidas)

● 🌦 CRUD de Clima

● Criar novo registro de clima

● Listar registros dos últimos 7 dias

● Endpoint para exportação: csv e xlsx


Necessário informar o formato como parâmetro

# 🤖 Camada de IA (Gemini)

● Gera insights com base nos dados salvos no banco, avaliando:

● Tendência de temperatura (subindo, caindo ou estável)

● Condições climáticas gerais

● Variações significativas

● Observações importantes para as próximas horas

# 📌 4. Front-End React

O front foi desenvolvido com React + Shadcn UI.

● Dashboard intuitivo

● Informações em tempo real

● Gráficos e tabelas com dados dos últimos 7 dias

● Integração completa com a API NestJS

● Consumo dos insights gerados pela IA

# 📦 5. Docker — Orquestração

Todos os serviços foram dockerizados.
No total, são gerados 5 containers, representando:

    Python

    Go Worker

    NestJS

    RabbitMQ

    Front-end React

# 🔮 Próximos Passos

● Implementar seeds no serviço Python para gerar relatórios mais completos

● Realizar deploy da aplicação em um serviço como Render

● Adicionar dark mode no front-end

● Criar testes end-to-end

# 🧭 Fluxo Completo de Funcionamento


    1. Python coleta dados do Open-Meteo a cada 1h  
    2. Python envia mensagens validadas ao RabbitMQ  
    3. Go Worker consome, valida e processa as mensagens  
    4. NestJS recebe, armazena e serve os dados  
    5. IA do NestJS gera insights climáticos  
    6. React exibe dashboard em tempo real + últimos 7 dias  


# 🐳 Executando com Docker Compose
Este projeto inclui um arquivo docker-compose.yml que automatiza o build e a execução de todos os serviços.

    docker compose up -d
