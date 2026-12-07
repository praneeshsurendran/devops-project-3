import pytest

from app.services.logic import normalize_title


def test_normalize_title_trims_whitespace():
    assert normalize_title("  Write tests  ") == "Write tests"


@pytest.mark.parametrize("title", ["", "   "])
def test_normalize_title_rejects_blank_values(title):
    with pytest.raises(ValueError, match="must not be empty"):
        normalize_title(title)


def test_normalize_title_rejects_more_than_200_characters():
    with pytest.raises(ValueError, match="200 characters or fewer"):
        normalize_title("x" * 201)
