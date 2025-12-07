FROM golang:1-alpine as builder

WORKDIR /app

COPY . .

RUN go build -o weather .

FROM alpine:latest
WORKDIR /app
COPY --from=builder /app/weather .

CMD [ "./weather" ]