package worker

import (
	"github.com/hibiken/asynq"
	"github.com/ixismail/backend-deploify/internals/mailer"
)

// THE PRODUCER (Used by your HTTP Handlers to push tasks to Redis)
type Producer struct {
	client *asynq.Client
}

// NewProducer is the constructor function (Factory Pattern).
func NewProducer(redisOpt asynq.RedisConnOpt) *Producer {
	return &Producer{
		client: asynq.NewClient(redisOpt),
	}
}

// THE CONSUMER (Runs in the background, pulling tasks from Redis)
type Consumer struct {
	server *asynq.Server
	mailer mailer.Mailer
}

// NewConsumer is the constructor function (Factory Pattern).
func NewConsumer(redisOpt asynq.RedisConnOpt, m mailer.Mailer) *Consumer {
	server := asynq.NewServer(
		redisOpt,
		asynq.Config{Concurrency: 10},
	)

	return &Consumer{
		server: server,
		mailer: m,
	}
}

// Start tells the consumer to begin listening to Redis
func (c *Consumer) Start() error {
	mux := asynq.NewServeMux()
	mux.HandleFunc(TaskSendEmailID, c.HandleSendEmailTask)
	return c.server.Start(mux)
}
