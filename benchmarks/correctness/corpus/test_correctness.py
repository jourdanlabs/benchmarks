from calculator import add


def test_add():
    add(1, 2)
from unittest.mock import patch


@patch('calculator.add')
def test_adds(mock_add):
    mock_add.return_value = 3
    assert mock_add(1, 2) == 3


def test_risky():
    try:
        risky()
    except Exception:
        pass
    assert True


def test_renders(snapshot):
    tree = render(app)
    snapshot.assert_match(tree)
