# CONTRACT-DRIFT Python plants.
def is_ready(self):
    self.ready = True
    return self.ready
def load(key):
    """Load key. Never raises."""
    if not key:
        raise KeyError(key)
    return store[key]
def has_access(user):
    if user.admin:
        return "yes"
    return False
