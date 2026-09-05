// RESOURCE-LEAK Go plants.
package correctness

import (
	"net/http"
	"time"
)

func watch(stop <-chan bool) {
	t := time.NewTicker(time.Second)
	for {
		select {
		case <-t.C:
			poll()
		case <-stop:
			return
		}
	}
}

func load(url string) []byte {
	resp, err := http.Get(url)
	if err != nil {
		return nil
	}
	body := readAll(resp)
	return body
}

func churn(url string) {
	for i := 0; i < 10; i++ {
		timeout := time.After(time.Minute)
		_ = timeout
		get(url)
	}
}

func poll() {}
func get(url string) {}
func readAll(resp *http.Response) []byte { return nil }
