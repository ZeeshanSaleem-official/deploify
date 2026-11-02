package deployer

import (
	"sync"
)

// LogEntry represents a single log line emitted during deployment.
type LogEntry struct {
	Timestamp string `json:"timestamp"`
	Level     string `json:"level"`   // "info", "warn", "error"
	Message   string `json:"message"`
	Source    string `json:"source"`  // "clone", "install", "build", "deploy", "system"
}

// StatusUpdate represents a deployment status change event.
type StatusUpdate struct {
	DeploymentID string `json:"deploymentId"`
	Status       string `json:"status"`
	Message      string `json:"message,omitempty"`
	ErrorMessage string `json:"errorMessage,omitempty"`
}

// DeploymentStream is a per-deployment event bus.
// Clients subscribe to receive real-time logs and status updates via SSE.
type DeploymentStream struct {
	mu          sync.RWMutex
	subscribers map[chan SSEEvent]struct{}
	history     []SSEEvent // Keep a log of all events for late joiners
	closed      bool
}

// SSEEvent is a generic event sent to SSE subscribers.
type SSEEvent struct {
	Type string `json:"type"` // "log", "status", "done"
	Data any    `json:"data"`
}

func NewDeploymentStream() *DeploymentStream {
	return &DeploymentStream{
		subscribers: make(map[chan SSEEvent]struct{}),
		history:     make([]SSEEvent, 0),
	}
}

// Subscribe returns a channel that receives all events for this deployment.
func (s *DeploymentStream) Subscribe() chan SSEEvent {
	s.mu.Lock()
	defer s.mu.Unlock()

	ch := make(chan SSEEvent, 1000) // Buffered to prevent slow consumers from blocking
	s.subscribers[ch] = struct{}{}
	
	// Replay history to the new subscriber immediately
	for _, event := range s.history {
		select {
		case ch <- event:
		default:
		}
	}
	
	return ch
}

// Unsubscribe removes a subscriber channel.
func (s *DeploymentStream) Unsubscribe(ch chan SSEEvent) {
	s.mu.Lock()
	defer s.mu.Unlock()

	delete(s.subscribers, ch)
	close(ch)
}

// Publish sends an event to all active subscribers.
func (s *DeploymentStream) Publish(event SSEEvent) {
	s.mu.Lock()
	defer s.mu.Unlock()

	if s.closed {
		return
	}

	// Save to history
	s.history = append(s.history, event)

	for ch := range s.subscribers {
		select {
		case ch <- event:
		default:
			// Drop the event if the subscriber's buffer is full (slow consumer)
		}
	}
}

// Close terminates the stream and closes all subscriber channels.
func (s *DeploymentStream) Close() {
	s.mu.Lock()
	defer s.mu.Unlock()

	if s.closed {
		return
	}
	s.closed = true

	for ch := range s.subscribers {
		close(ch)
		delete(s.subscribers, ch)
	}
}
