"""Offline reference model for lifetime issuance; NOT a production mint service."""
from dataclasses import dataclass, field
from threading import RLock

@dataclass
class Issuance:
    decimals: int
    governance: str
    controller: str
    genesis: int = 0
    enabled: bool = field(default=False, init=False)
    gross: int = field(init=False)
    pending: dict = field(default_factory=dict, init=False)
    completed: dict = field(default_factory=dict, init=False)
    lock: object = field(default_factory=RLock, init=False, repr=False)

    def __post_init__(self):
        if type(self.decimals) is not int or not 0 <= self.decimals <= 18:
            raise ValueError("invalid precision")
        if not self.governance or not self.controller or self.governance == self.controller:
            raise ValueError("separate authorities required")
        if type(self.genesis) is not int or not 0 <= self.genesis <= self.cap:
            raise ValueError("invalid genesis")
        self.gross = self.genesis

    @property
    def cap(self):
        return 1_000_000_000 * 10 ** self.decimals

    def authorize(self, caller):
        if caller != self.governance:
            raise PermissionError("mint governance required")

    def reserve(self, caller, request_id, recipient, amount):
        with self.lock:
            self.authorize(caller)
            if not self.enabled:
                raise PermissionError("issuance disabled")
            if not request_id or not recipient or type(amount) is not int or amount <= 0:
                raise ValueError("invalid request")
            request = (recipient, amount)
            for records in (self.pending, self.completed):
                if request_id in records:
                    if records[request_id] != request:
                        raise ValueError("request ID conflict")
                    return False
            if self.gross + sum(a for _, a in self.pending.values()) + amount > self.cap:
                raise ValueError("lifetime cap exceeded")
            self.pending[request_id] = request
            return True

    def confirm(self, caller, request_id):
        """Model only: caller must have independently verified ledger success."""
        with self.lock:
            self.authorize(caller)
            if request_id in self.completed:
                return False
            request = self.pending.pop(request_id)
            self.gross += request[1]
            self.completed[request_id] = request
            return True

    # No release of ambiguous reservations, burn credit, or production enable endpoint.
