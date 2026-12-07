"""Pure task validation helpers, kept separate for fast unit tests."""


def normalize_title(title: str) -> str:
    """Trim a task title and reject empty or overly long values."""
    normalized = title.strip()
    if not normalized:
        raise ValueError("Title must not be empty.")
    if len(normalized) > 200:
        raise ValueError("Title must be 200 characters or fewer.")
    return normalized
