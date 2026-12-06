import contextlib
import io
import unittest
from unittest.mock import patch

from check_principals import main, parse_principal


class PrincipalChecks(unittest.TestCase):
    def test_valid_principals(self):
        self.assertNotEqual(
            parse_principal("ryjl3-tyaaa-aaaaa-aaaba-cai"),
            parse_principal("rrkah-fqaaa-aaaaa-aaaaq-cai"),
        )

    def test_rejects_invalid_or_unsafe_principals(self):
        for value in (
            "ryjl3-tyaaa-aaaaa-aaaba-caj",
            "ryjl3tyaaaaaaaaaaabacai",
            "not a principal",
            "aaaaa-aa",
            "2vxsx-fae",
        ):
            with self.subTest(value=value), self.assertRaises(ValueError):
                parse_principal(value)

    def test_matching_authorities_are_rejected(self):
        value = "ryjl3-tyaaa-aaaaa-aaaba-cai"
        with patch("builtins.input", side_effect=[value, value]), contextlib.redirect_stderr(io.StringIO()):
            self.assertEqual(main(), 1)

    def test_distinct_authorities_are_accepted(self):
        with patch("builtins.input", side_effect=["ryjl3-tyaaa-aaaaa-aaaba-cai", "rrkah-fqaaa-aaaaa-aaaaq-cai"]):
            with contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(main(), 0)

    def test_end_of_input_is_rejected(self):
        with patch("builtins.input", side_effect=EOFError), contextlib.redirect_stderr(io.StringIO()):
            self.assertEqual(main(), 1)


if __name__ == "__main__":
    unittest.main()
