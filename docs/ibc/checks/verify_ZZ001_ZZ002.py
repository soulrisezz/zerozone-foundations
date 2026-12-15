"""Checks for the examples in the two IBC papers. Run with Python 3, NumPy and SciPy."""
from fractions import Fraction as Q
from math import sqrt
import platform
import numpy as np
import scipy
from scipy.optimize import brentq


def residual_examples():
    # Section 4, the tolerance at which the auxiliary constraint becomes active.
    s2_c = [0, Q(7, 10), Q(4, 5)]
    s2_d = [0, Q(7, 10), 1]
    sigma = Q(1, 10)
    for s2 in (s2_c, s2_d):
        assert [m for m, v in enumerate(s2) if v >= (sigma / Q(1, 10))**2] == (
            [] if s2 is s2_c else [2])
    assert (1 - (1 - 2 * sigma)**2) / 2 == Q(9, 50)


def check_radius(weights, eta):
    """For E = 1, evaluate the scalar root and exhibit two extremal inputs."""
    w = np.array(weights, dtype=float)
    W = np.linalg.norm(w)
    h = max(w)

    def minimizer(t):
        def derivative(a):
            return np.sum((w / (t - a + w))**2 - (w / (a - w))**2)

        if derivative(t) <= 0:
            return t
        return brentq(derivative, np.nextafter(h, np.inf), t,
                      xtol=1e-14, rtol=1e-15)

    def residual(t):
        a = minimizer(t)
        return np.sum(w**2 / (a - w) / (t - a + w)) - eta

    # Margins here are chosen for the bounded numerical test set below.
    upper = 2 * sqrt(W**2 / eta + h**2 / 4)
    t = brentq(residual, h * (1 + 1e-10), upper * (1 + 1e-5),
               xtol=1e-14, rtol=1e-15)
    a = minimizer(t)
    c = t - a
    b = (eta + np.sum((w / (a - w))**2))**(-0.5)
    x = -w * b / (a - w)
    z = w * b / (c + w)
    assert abs(eta * b**2 + np.dot(x, x) - 1) <= 1e-10
    assert eta * b**2 + np.dot(z, z) <= 1 + 2e-10
    gap = np.sum(w * ((x - b)**2 - (z - b)**2))
    assert abs(gap - t) < 1e-9 * max(1, t)
    assert W / sqrt(eta) * (1 - 1e-11) <= t / 2 <= upper / 2 * (1 + 1e-10)
    return t / 2


def fourier_examples():
    # The exact cyclic example at total cost 4.
    w = 1 / (4 * np.sin(np.pi * np.arange(1, 5) / 5)**2)
    h = (5 - sqrt(5)) / 10
    assert np.allclose(w[1:3], h)
    assert abs(check_radius([h], 1) - h) < 1e-12
    assert abs(check_radius([h, h], 1) - sqrt(2)*h) < 1e-12
    # The opposite omitted pair has zero mixed reading and energy h.
    tail = np.array([1, -1]) / sqrt(2)
    assert abs(np.dot(w[1:3], tail)) < 1e-12
    assert abs(np.dot(w[1:3], tail**2) - h) < 1e-12
    T = np.sqrt(w)[:, None] * np.hstack((-np.ones((4, 1)), np.eye(4)))
    assert np.linalg.matrix_rank(T) == 4
    rng = np.random.default_rng(147)
    for _ in range(400):
        n = rng.integers(1, 75)
        weights = np.exp(rng.uniform(-3, 3, n))
        eta = 10**rng.uniform(-3, 3)
        check_radius(weights, eta)


if __name__ == "__main__":
    print("Python", platform.python_version(), "NumPy", np.__version__, "SciPy", scipy.__version__)
    residual_examples()
    fourier_examples()
    print("Both examples and 400 seeded numerical radius checks passed.")
