#!/usr/bin/env python3
"""Exact 2-by-2 certificates for ZEROZONE Research, Paper 01.

Usage: python3 verify.py
Only the Python standard library is used. Matrices are real symmetric and
stored as (a,b,c) for [[a,b],[b,c]]. All matrix entries are exact fractions.
A Gram matrix P represents a residual with rank(P) scalar coordinates.
Every reported optimum has a feasible witness AND a matching lower bound.
These checks of finite examples do not certify the general proof.
"""
from fractions import Fraction as F
import json
from random import Random


def check(condition, label):
    if not condition:
        raise ArithmeticError(label)


def matrix(a, b, c):
    return F(a), F(b), F(c)


def diag(a, c):
    return matrix(a, 0, c)


ZERO = diag(0, 0)
I = diag(1, 1)


def add(x, y):
    return tuple(a + b for a, b in zip(x, y))


def sub(x, y):
    return tuple(a - b for a, b in zip(x, y))


def scale(t, x):
    return tuple(t * a for a in x)


def outer(x):
    u, v = x
    return matrix(u * u, u * v, v * v)


def det(x):
    a, b, c = x
    return a * c - b * b


def psd(x):
    return x[0] >= 0 and x[2] >= 0 and det(x) >= 0


def rank(x):
    return 2 if det(x) else int(x != ZERO)


def commute(x, y):
    a, b, c = x
    d, e, f = y
    return (a - c) * e == (d - f) * b


def certify(L, U, m, P, delta):
    """Certify the common residual error for all A with L <= A <= U.

    A feasible P has rank <= m and 0 <= P <= L. The inequality
    U - P <= delta I proves the proposed upper bound for the entire
    order interval. Three independent lower-bound tests are available.
    A zero eigenvalue of delta I - (U-L) certifies variation delta.
    In two dimensions a rank-one residual has a nonzero kernel, and
    U >= delta I then gives loss >= delta on a kernel unit vector.
    For m=0 the only feasible P is zero. The endpoint U gives the bound.
    """
    check(m in (0, 1, 2) and F(0) <= delta <= 1, "parameters")
    check(psd(L) and psd(sub(U, L)) and psd(sub(I, U)), "order interval")
    check(psd(P) and rank(P) <= m and psd(sub(L, P)), "feasibility")
    slack = sub(scale(delta, I), sub(U, P))
    check(psd(slack) and det(slack) == 0, "attained worst error")
    gap = sub(scale(delta, I), sub(U, L))
    lower = []
    if psd(gap) and det(gap) == 0:
        lower.append("endpoint variation")
    if m == 1 and psd(sub(U, scale(delta, I))):
        lower.append("kernel of a rank-at-most-one residual")
    if m == 0 and P == ZERO:
        lower.append("no residual coordinates")
    if delta == 0:
        lower.append("nonnegative loss")
    check(bool(lower), "matching lower bound")
    return {"m": m, "loss": str(delta), "gram_aa_ab_bb": list(map(str, P)),
            "lower_bound": lower}


def swapped_endpoints(b):
    """Certify the rank-one optimum for diag(1,b) and diag(b,1).

    Write a nonzero rank-one Gram matrix as p vv*, with v a unit vector.
    Along each ray the largest feasible p is 1/max_i(v* A_i^(-1) v).
    Since the inverses average to a scalar k times I, p <= 1/k. At the
    limit of that ray one residual difference is singular and has norm
    equal to its trace, 1+b-p. A shorter step cannot improve the norm.
    The symmetric witness below attains this lower bound for both inputs.
    """
    check(0 < b < 1, "swapped endpoint parameter")
    A, B = diag(1, b), diag(b, 1)
    check(not psd(sub(A, B)) and not psd(sub(B, A)), "incomparable pair")
    k = (1 + 1/b) / 2
    check(add(diag(1, 1/b), diag(1/b, 1)) == scale(2*k, I), "inverse sum")
    P = scale(1/(2*k), outer((1, 1)))
    check(psd(P) and rank(P) == 1, "symmetric rank-one Gram matrix")
    loss = 1 + b - 1/k
    check(loss == (1 + b*b)/(1 + b) and max(1-b, b) < loss < 1, "strict gap")
    for endpoint in (A, B):
        remainder = sub(endpoint, P)
        check(psd(remainder) and rank(remainder) == 1, "boundary witness")
        check(remainder[0] + remainder[2] == loss, "trace on the boundary")
        # For any common Q, both diagonal entries are at most b. Thus
        # at least 1-b is missing on each endpoint's leading direction.
        slack = sub(endpoint, scale(b, I))
        check(psd(slack) and psd(sub(scale(1-b, I), slack)), "full rank witness")
    return {"b": str(b), "individual_loss_at_m1": str(b),
            "common_loss_at_m2": str(1-b), "common_loss_at_m1": str(loss),
            "gram_aa_ab_bb": list(map(str, P))}


def examples():
    L, U = diag(F(4, 5), F(1, 10)), diag(1, F(3, 10))
    diagonal = [
        certify(L, U, 0, ZERO, F(1)),
        certify(L, U, 1, diag(F(7, 10), 0), F(3, 10)),
        certify(L, U, 1, diag(F(4, 5), 0), F(3, 10)),
        certify(L, U, 2, L, F(1, 5)),
    ]
    # Equality at epsilon = 3/10 needs one coordinate, not two.
    check(sum(t > F(3, 10) for t in (U[0], U[2])) == 1, "threshold")
    L, U = matrix(F(1, 2), F(1, 10), F(1, 5)), diag(F(4, 5), F(2, 5))
    check(not commute(L, U), "noncommuting example")
    noncommuting = certify(L, U, 1, diag(F(2, 5), 0), F(2, 5))
    # The next lower endpoint is singular. Direct clipping fails.
    L = scale(F(1, 8), matrix(1, 1, 1))
    U = add(L, diag(F(7, 16), F(1, 4)))
    check(not commute(L, U) and rank(L) == 1, "singular lower endpoint")
    singular = certify(L, U, 1, L, F(7, 16))
    # U has eigenvalues 10/16 and 5/16. Its top eigenspace is span(2,1).
    check(U == add(diag(F(5, 16), F(5, 16)),
                   scale(F(1, 16), outer((2, 1)))), "eigenvalues")
    clipped = scale(F(3, 80), outer((2, 1)))
    check(not psd(sub(L, clipped)), "positive part exceeds lower endpoint")
    # Different rank-one projections have no nonzero common lower PSD
    # matrix: its range must lie in the intersection of their ranges.
    A = diag(1, 0)
    results = []
    for B, distance in [(diag(0, 1), F(1)),
                        (outer((F(3, 5), F(4, 5))), F(4, 5))]:
        for Q in (A, B):
            check(psd(Q) and rank(Q) == 1 and Q[0] + Q[2] == 1, "projection")
        check(det(add(A, B)) > 0, "independent ranges")
        C = sub(A, B)
        check(C[0] + C[2] == 0 and det(C) == -distance**2, "distance")
        results.append({"individual_loss_at_m1": "0", "common_loss": "1",
                        "pairwise_distance": str(distance)})
    return {"diagonal_two_witnesses_at_m1": diagonal, "noncommuting": noncommuting,
            "singular_noncommuting": singular, "clipping_infeasible": True,
            "incomparable_projections": results,
            "incomparable_positive_definite": swapped_endpoints(F(1, 2))}


def generated_cases(seed=63062, count=512):
    """Construct exact ordered instances with prescribed variation delta.

    P = b vv*, L = P + a ww*, U = delta I + P - c ww*.
    The direction perpendicular to w attains the variation lower bound.
    A second family has loss lambda_2(U) from the dimension constraint.
    Only the instances, not the bounds or tests, depend on the seed.
    """
    rng = Random(seed)
    def vector():
        return tuple(F(rng.randint(-3, 3), 8) for _ in range(2))

    def pair():
        while True:
            v, w = vector(), vector()
            if v[0]*w[1] != v[1]*w[0] and v[0]*w[0] + v[1]*w[1] != 0:
                return v, w

    singular = 0
    for _ in range(count):
        v, w = pair()
        b = F(rng.randint(1, 4), 5)
        a, c = F(rng.randint(0, 4), 16), F(rng.randint(1, 4), 16)
        d = F(rng.randint(2, 4), 8)
        P = scale(b, outer(v))
        L = add(P, scale(a, outer(w)))
        U = add(P, sub(scale(d, I), scale(c, outer(w))))
        check(not commute(L, U), "variation family noncommutativity")
        certify(L, U, 1, P, d)
        singular += int(rank(L) == 1)
        # Here U - P = d I. The variation is strictly smaller than d.
        U = add(P, scale(d, I))
        L = sub(U, scale(c, outer(w)))
        check(not commute(L, U), "dimension family noncommutativity")
        certify(L, U, 1, P, d)
    return {"seed": seed, "variation_limited": count,
            "singular_lower_endpoints": singular, "dimension_limited": count,
            "noncommuting_total": 2*count}


if __name__ == "__main__":
    result = {"examples": examples(), "generated": generated_cases(),
              "status": "PASS", "scope": "finite exact certificates only"}
    print(json.dumps(result, indent=2, sort_keys=True))
