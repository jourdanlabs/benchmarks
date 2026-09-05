// CONCURRENCY Go plants.
package correctness

var cache = map[string]int{}
var total int

func get(key string) int {
	if _, ok := cache[key]; !ok {
		cache[key] = load(key)
	}
	return cache[key]
}

func add(n int) {
	total += n
}

func load(key string) int { return 0 }
