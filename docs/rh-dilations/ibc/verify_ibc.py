#!/usr/bin/env python3
"""Finite checks for one-sided recovery and the prime dilation example.

Run with Python 3.9+ and no third-party packages:
    python3 verify_ibc.py

The query checks restrict replies to integers, and the linear-information
checks use finite grids. The real-variable theorems need their proofs.
The prime enclosures use a rational power series with its tail included.
"""
from fractions import Fraction as Q
from functools import lru_cache
from itertools import combinations, product
import json
from math import isqrt


def check(condition, label):
    if not condition:
        raise ArithmeticError(label)


def positive(x):
    return max(x, 0)


def diameters(weights, box):
    """Diameter for S, and exp(diameter) for log(1+S), without floats."""
    lo = sum(a * positive(l) for a, (l, h) in zip(weights, box))
    hi = sum(a * positive(h) for a, (l, h) in zip(weights, box))
    return hi - lo, Q(1 + hi, 1 + lo)


def replies(interval, error):
    """All posterior intervals for single feasible integer replies."""
    l, h = interval
    for y in range(l - error, h + error + 1):
        yield max(l, y - error), min(h, y + error)


def adaptive(weights, box, errors):
    """Minimax diameters by finite backward induction, allowing repeats."""
    @lru_cache(None)
    def solve(state, remaining):
        best = diameters(weights, state)  # can stop immediately
        if remaining:
            for j, interval in enumerate(state):
                children = [
                    solve(state[:j] + (pair,) + state[j + 1:], remaining - 1)
                    for pair in replies(interval, errors[j])
                ]
                # Optimize the two targets separately.
                best = tuple(min(b, max(c[i] for c in children))
                             for i, b in enumerate(best))
        return best

    ans = [solve(box, m) for m in range(len(box) + 1)]
    return ans, solve.cache_info().currsize


def test_box(weights, caps, errors, decision_tree=False):
    n = len(caps)
    box = tuple((-x, x) for x in caps)
    total = sum(a * x for a, x in zip(weights, caps))
    gains = [a * positive(x - 2 * d)
             for a, x, d in zip(weights, caps, errors)]
    ranked = sorted(gains, reverse=True)
    delta = [total - sum(ranked[:m]) for m in range(n + 1)]
    tested = sets = 0
    for m in range(n + 1):
        observed = []
        for indices in combinations(range(n), m):
            sets += 1
            possibilities = [list(replies(box[j], errors[j])) if j in indices
                             else [box[j]] for j in range(n)]
            largest = ratio = 0
            for state in product(*possibilities):
                width, factor = diameters(weights, state)
                largest, ratio = max(largest, width), max(ratio, factor)
                tested += 1
            predicted = total - sum(gains[j] for j in indices)
            check((largest, ratio) == (predicted, 1 + predicted),
                  ("fixed query set", indices))
            observed.append(largest)
        check(min(observed) == delta[m], ("optimal subset", m))
    result = dict(weights=list(map(str, weights)), caps=caps, errors=errors,
                  gains=list(map(str, gains)), diameters=list(map(str, delta)),
                  radii=[str(Q(d, 2)) for d in delta], subsets=sets,
                  integer_reply_tuples=tested)
    if decision_tree:
        answers, states = adaptive(weights, box, errors)
        check(answers == [(d, 1 + d) for d in delta], "decision tree")
        result["adaptive_states_including_budget"] = states
    return result


def test_shared():
    """Independently enumerate shared columns with opposite orientations."""
    caps, noise = (3, 4, 2), (0, 1, 0)
    matrix = ((2, -1, 0), (1, -1, 3), (0, -3, 1))
    shifts = (-4, 1, -3)
    weights = (Q(1, 2), Q(1), Q(1, 4))

    def target(u):
        return sum(a * positive(t + sum(c * x for c, x in zip(row, u)))
                   for a, t, row in zip(weights, shifts, matrix))

    high = [t + sum(max(c, 0) * h for c, h in zip(row, caps))
            for t, row in zip(shifts, matrix)]
    widths, sets, count = [], 0, 0
    for m in range(4):
        results = []
        for subset in combinations(range(3), m):
            sets += 1
            fibers = {}
            for u in product(*(range(h + 1) for h in caps)):
                s = target(u)
                for y in product(*(range(u[j] - noise[j], u[j] + noise[j] + 1)
                                   for j in subset)):
                    l, h = fibers.get(y, (s, s))
                    fibers[y] = min(l, s), max(h, s)
                    count += 1
            widths_p = [min(w, 2 * d) if j in subset else w
                        for j, (w, d) in enumerate(zip(caps, noise))]
            formula = sum(a * min(positive(t), sum(abs(c) * w for c, w
                                                   in zip(row, widths_p)))
                          for a, t, row in zip(weights, high, matrix))
            observed = max(h - l for l, h in fibers.values())
            check(observed == formula, ("common columns", subset))
            results.append(observed)
        widths.append(str(min(results)))
    return dict(subsets=sets, input_reply_pairs=count,
                optimal_diameters=widths, matrix=matrix, caps=caps,
                noise=noise, shifts=shifts, weights=list(map(str, weights)))


def test_linear():
    """Equal masses b=1. The known prefix leaves t=N-m+1 tail entries."""
    grids = signs = 0
    rows = []
    for t in range(1, 8):
        target = t // 2  # ceil((N-m)/2)
        # Saturated coordinates in the null-space argument.
        worst = t
        for pattern in product((-1, 1), repeat=t - 1):
            signs += 1
            worst = min(worst, max(pattern.count(1), pattern.count(-1)))
        check(worst == target, ("saturated signs", t))

        # One signed-sum query on the tail. Work in units of 1/2.
        fibers = {}
        for x in product(range(-2, 3), repeat=t):
            grids += 1
            s, p = sum(x), sum(map(positive, x))
            l, h = fibers.get(s, (p, p))
            fibers[s] = min(l, p), max(h, p)
        width = max(Q(h - l, 2) for l, h in fibers.values())
        factor = max(Q(2 + h, 2 + l) for l, h in fibers.values())
        check((width, factor) == (target, 1 + target), ("tail", t))
        witness = [1, -1] * target + [0] * (t % 2)
        check(sum(witness) == 0 and sum(map(positive, witness)) == target
              and fibers[0] == (0, 2 * target), ("zero transcript", t))
        rows.append(dict(tail_size=t, radius=str(Q(width, 2))))
    return dict(grid_vectors=grids, sign_patterns=signs, unit_mass=rows)


# All logarithmic enclosures below are integer endpoints divided by SCALE.
SCALE = 10**28
TERMS = 32


def floor_scaled(x):
    return (x.numerator * SCALE) // x.denominator


def log_ratio(z):
    """Bounds for log((1+z)/(1-z)), 0 <= z <= 1/3."""
    check(0 <= z <= Q(1, 3), "range reduction")
    partial, power = Q(0), z
    for i in range(TERMS):
        partial += 2 * power / (2 * i + 1)
        power *= z * z
    tail = 2 * power / ((2 * TERMS + 1) * (1 - z * z))
    return floor_scaled(partial), -floor_scaled(-partial - tail)


LOG_TWO = log_ratio(Q(1, 3))


@lru_cache(None)
def log_integer(n):
    e = n.bit_length() - 1
    l, h = log_ratio(Q(n - 2**e, n + 2**e))
    return e * LOG_TWO[0] + l, e * LOG_TWO[1] + h


def primes_to(n):
    sieve = [False, False] + [True] * (n - 1)
    for p in range(2, isqrt(n) + 1):
        if sieve[p]:
            for j in range(p * p, n + 1, p):
                sieve[j] = False
    return [p for p in range(2, n + 1) if sieve[p]]


def prime_sum(n, primes):
    lo = hi = 0
    for p in primes:
        if p > n:
            break
        l, h = log_integer(p)
        numerator = p - n % p
        lo += (numerator * l) // p
        hi += (numerator * h + p - 1) // p
    check(0 <= lo <= hi <= n * log_integer(n)[0], ("A envelope", n))
    return lo, hi


def outward(lo, hi):
    """Print scaled lower and upper bounds to ten decimal places."""
    unit = 10**10

    def string(i):
        whole, frac = divmod(abs(i), unit)
        return ("-" if i < 0 else "") + f"{whole}.{frac:010d}"

    return [string(lo * unit // SCALE), string(-((-hi * unit) // SCALE))]


def test_primes():
    primes = primes_to(4096)
    check(len(primes) == 564, "sieve count")
    lower = upper = 0
    rows = []
    for k in (2, 3, 4):
        n = k**4
        a, b = prime_sum(n, primes)
        c, d = prime_sum(16 * n, primes)
        lo, hi = c - 16 * b, d - 16 * a
        bound = 16 * n * log_integer(16 * n)[0]
        check(-bound <= lo <= hi <= bound and lo > 0, ("H envelope", k))
        r, s = lo // k**2, -((-hi) // k**2)
        if k == 2:
            check(399426510851 * SCALE < r * 10**11 <= s * 10**11
                  < 399426510852 * SCALE, "H(16)/4")
        rows.append(dict(k=k, H=outward(lo, hi), H_over_k2=outward(r, s)))
        lower += positive(lo) // k**3
        upper += -((-positive(hi)) // k**3)
    check(0 <= upper - lower < SCALE // 10**20, "prime interval width")
    return dict(primes_through_4096=len(primes), terms=TERMS, values=rows,
                sum_positive_H_over_k3=outward(lower, upper))


if __name__ == "__main__":
    boxes = [
        test_box((1, 1, 1, 1), (8, 5, 3, 2), (3, 0, 1, 0)),
        test_box((Q(1, 2), Q(4, 3), Q(2, 5)), (2, 1, 3), (1, 0, 1), True),
        test_box((1, 2, 3), (0, 1, 2), (0, 2, 0), True),
    ]
    print(json.dumps(dict(boxes=boxes, linear=test_linear(), shared=test_shared(),
                          prime=test_primes()),
                     indent=2, sort_keys=True))
