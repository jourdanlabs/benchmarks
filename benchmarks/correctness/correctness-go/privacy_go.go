// PRIVACY Go plants.
package correctness

import (
	"fmt"
	"log"
	"net/http"
)

func h(w http.ResponseWriter, r *http.Request) {
	log.Printf("req %v", r)
	rows := query()
	if err := write(w); err != nil {
		http.Error(w, err.Error(), 500)
	}
	panic(fmt.Sprintf("query failed: %v", rows))
}

func audit() {
	log.Printf("contact admin@example.com")
}

func query() []string { return nil }
func write(w http.ResponseWriter) error { return nil }
