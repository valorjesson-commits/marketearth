import unittest
from concurrent.futures import ThreadPoolExecutor
from issuance_model import Issuance

class IssuanceTests(unittest.TestCase):
    def setUp(self):
        self.m = Issuance(8, "governance", "controller")

    def test_closed_and_unauthorized(self):
        with self.assertRaises(PermissionError):
            self.m.reserve("governance", "a", "recipient", 1)
        self.m.enabled = True  # simulation only
        with self.assertRaises(PermissionError):
            self.m.reserve("controller", "a", "recipient", 1)

    def test_boundary_and_retry(self):
        self.m.enabled = True
        self.assertTrue(self.m.reserve("governance", "a", "recipient", self.m.cap))
        self.assertFalse(self.m.reserve("governance", "a", "recipient", self.m.cap))
        with self.assertRaises(ValueError):
            self.m.reserve("governance", "b", "recipient", 1)
        self.assertTrue(self.m.confirm("governance", "a"))
        self.assertFalse(self.m.confirm("governance", "a"))
        self.assertEqual(self.m.gross, self.m.cap)
        with self.assertRaises(ValueError):
            self.m.reserve("governance", "a", "other", self.m.cap)

    def test_genesis(self):
        with self.assertRaises(ValueError):
            Issuance(8, "g", "c", self.m.cap + 1)

    def test_concurrent_reservations(self):
        self.m.enabled = True
        def attempt(i):
            try:
                return self.m.reserve("governance", str(i), "recipient", self.m.cap)
            except ValueError:
                return False
        with ThreadPoolExecutor(max_workers=8) as pool:
            self.assertEqual(sum(pool.map(attempt, range(16))), 1)

if __name__ == "__main__":
    unittest.main()
