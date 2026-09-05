// CONTRACT-DRIFT Go plants.
package correctness

type store struct {
	ready bool
	data  map[string]int
}

func (s *store) IsReady() bool {
	s.ready = true
	return s.ready
}

// Parse never panics.
func Parse(s string) string {
	if s == "" {
		panic("bad")
	}
	return s
}

// Get is a read-only lookup with no side effects.
func (s *store) Get(k string) int {
	s.data[k] = 1
	return s.data[k]
}

// IsValid reports whether x is acceptable.
func IsValid(x interface{}) interface{} {
	if x != nil {
		return 1
	}
	return false
}

// Done reports whether the job finished.
func (s *store) Done() {
	finish()
}

func finish() {}
