// COST Go plants.
package correctness

import "net/http"

func fetchAll(ids []string) {
	for _, id := range ids {
		r, err := http.Get("https://api.example.com/users/" + id)
		if err != nil {
			continue
		}
		saveResp(r)
	}
}

func listAll(c *client) {
	rows := c.List()
	for _, row := range rows.Items {
		handle(row)
	}
}

func poll(url string) {
	for {
		r, err := http.Get(url)
		if err != nil {
			continue
		}
		cacheSet(url, r)
	}
}

func walk(node *node) {
	for _, child := range node.children {
		walk(child)
	}
}

type client struct{}
type rows struct{ Items []string }

func (c *client) List() rows { return rows{} }
func saveResp(r *http.Response) {}
func cacheSet(url string, r *http.Response) {}
func handle(row string) {}

type node struct{ children []*node }
