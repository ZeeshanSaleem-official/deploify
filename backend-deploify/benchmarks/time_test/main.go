package main
import (
	"fmt"
	"time"
)
func main() {
	start := time.Now()
	time.Sleep(500 * time.Millisecond)
	fmt.Printf("%.2f\n", time.Since(start).Seconds())
}
