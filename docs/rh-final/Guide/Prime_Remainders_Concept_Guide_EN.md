# From Prime Remainders to Zeta Zeros

## The order revealed by fourth-power sampling, resonance and energy

Primes appear at irregular intervals. Organizing the small remainders of division by sign and scale leads to a precise question about the zeros of the zeta function.

## 1. The information left by division

**Normalizing remainders makes it possible to compare multiplicative relationships among primes.**

Divide 37 by several primes. The remainders are 1 modulo 2, 1 modulo 3, 2 modulo 5 and 2 modulo 7. Dividing each remainder by its divisor puts the results on the same scale, between zero and one.

The paper subtracts this ratio from one and weights the result by the natural logarithm of the prime p. Logarithms connect multiplicative information with addition. The signed remainder Dᵣ(N) also includes a linear term involving Euler’s constant and a square-root correction for prime squares.

*FIG. 01 — Actual remainders of 37 and their normalized ratios. Each full bar represents one.*

The important distinction is that Dᵣ is a corrected deviation, not simply the sum of raw remainders. It can be positive or negative. Taking absolute values too early would destroy cancellation, so the subsequent analysis retains the signs.

For N=16, the weighted sum before correction over primes 2, 3, 5, 7, 11 and 13 is about 7.384022. Including the linear and square-root corrections gives Dᵣ(16)≈−0.307154. The reference terms determine what the corrected measurement represents.

> Key principle | Magnitude, sign and weight must be preserved to study fluctuations in prime distribution.

Manuscript, Sections 1–2

## 2. A window on the arithmetic landscape

**A triangular weight gradually reduces the influence of numbers at the edges of the observation range.**

Counting primes alone does not capture all the multiplicative information in prime powers. The von Mangoldt function Λ(n) assigns log p to a power of a prime p, and zero otherwise. Thus 2, 4, 8 and 16 receive the same logarithmic weight.

Choose a scale X and apply the triangular weight v(n/X) on the interval from X/2 to 2X. Its value is one at X and zero at the two ends. Subtracting the reference term 3X/4 from the weighted sum defines the triangular deviation B(X).

*FIG. 02 — The actual weighting function at X=16: zero at 8 and 32, one at 16, with straight sides.*

The area of the window is 3X/4. Subtracting this reference separates the large average growth from the fluctuations around it. Repeating the same measurement while increasing X allows comparisons across scales.

In symbols, B(X)=ΣₙΛ(n)v(n/X)−3X/4. At X=16 the baseline is 12 and the weighted sum is about 12.038425, so B(16)≈0.038425. The small deviation remaining after subtraction is the object of analysis.

> Key principle | B(X) measures a weighted deviation from a reference, not the number of primes itself.

Manuscript, Section 1

## 3. Why fourth powers can suffice

**Rather than recording every integer, the method reconstructs a residual from a prescribed sampling mesh.**

The fourth powers 1, 16, 81, 256 and 625 begin close together and grow farther apart. Record Dᵣ at these points and join adjacent sampled values by straight lines to obtain a continuous function P. Interpolation is a defined calculation, not a claim that the unsampled values were directly measured.

The paper introduces a linear operator ℒ combining values at three scales X/2, X and 2X with two integrals. It reconstructs B exactly from the continuous remainder Gᵣ: B=ℒGᵣ. Using the fourth-power interpolant instead gives B(X)=ℒP(X)+O(√X).

*FIG. 03 — Actual fourth-power values and adjacent gaps. Horizontal layout represents their order, not numerical distances.*

The mesh length grows on the order of X to the three-quarter power. By controlling the variation of the remainder, the reconstruction error is bounded at square-root scale. This control connects discrete sampling with continuous-scale conditions.

For instance, the gap between k⁴ and (k+1)⁴ is 4k³+6k²+4k+1. The manuscript combines this gap with a bound on the variation of the remainder to control interpolation error.

> Key principle | Fewer samples are useful only when the error between them is controlled.

Manuscript, Section 2

## 4. Cancellation hidden in a sum

**Comparing a squared sum with a sum of squares isolates interactions between distinct signed terms.**

Inside the triangular window, let bₙ=(Λ(n)−1)v(n/X). Write S for the sum of all bₙ and J for the sum of their squares. If C is the sum of products over distinct pairs, the exact identity 2C=S²−J follows.

At X=16, S≈0.038425 and J≈12.811337. Hence C≈−6.404930: the total cross contribution is negative. This cannot be recovered by replacing signed terms with their absolute values.

*FIG. 04 — Actual values of bₙ at X=16=2⁴. Positive bars point up, negative bars down; values use natural logarithms.*

The manuscript proves that the condition C(k⁴)≤0 for every sufficiently large integer k is equivalent to the Riemann hypothesis. Individual examples illuminate the condition; they do not establish it for all sufficiently large k.

Here S² is about 0.001476, far smaller than J. The individual contributions are not all small; they largely cancel in the signed sum.

> Key principle | The criterion concerns the total signed interaction, not the sign of each individual term.

Manuscript, Sections 1 and 4

## 5. The periodic structure of two scales

**Comparing windows at two scales exposes a new arithmetic structure in the original weighted sum.**

The difference D(X)=2B(X/2)−B(X) cancels the baseline proportional to X. It can be expressed using a Möbius sum Gμ built from the Möbius function μ(n) and a period-four piecewise-linear function R.

The Möbius function assigns +1 to a product of an even number of distinct primes, −1 to an odd number, and zero when a square of a prime divides the integer. For example, μ(6)=+1, μ(30)=−1 and μ(12)=0. The periodic function R takes both positive and negative values and has mean zero.

*FIG. 05 — One exact period of the function R from the manuscript (0≤t≤4), repeated periodically thereafter.*

The scale difference and Gμ differ by an explicit correction. Conversely, summing D over successive doubled scales with appropriate weights reconstructs B. Passing to this periodic representation therefore retains the original measurement.

For example, inversion takes the form B(X)=limₗ→∞ Σⱼ₌₁ˡ 2⁻ʲD(2ʲX). The original B is recovered by combining differences across scales.

> Key principle | Scale differencing and inversion connect the original information to periodic structure.

Manuscript, Section 3

## 6. What resonance measures

**The average product over a common period measures how differently paced repeated functions interact.**

The functions R(t/m) and R(t/n) repeat at different periods. The number Qₘₙ is the average of their product over a common period. Positive and negative products can cancel, so the average may be positive, negative or zero.

Remove the greatest common divisor by writing m=ga and n=gb, with a and b coprime. Depending on the exponent r of 2 in ab, the coefficient is one of 7/24, −3/4, 2/3 and 0, multiplied by 1/(a²b²).

*FIG. 06 — The four resonance coefficients a²b²Q, classified by the exponent of 2.*

For arbitrary finite sets of squarefree indices, the quadratic form of the resonance matrix has uniform lower and upper constants 5/(6π²) and 23/(4π²). The manuscript establishes their optimality across such sets. Negative individual entries are compatible with the positive semidefiniteness of the matrix.

For instance, Q₂₂=7/24, Q₂₃=−1/48 and Q₃₅=7/5400. The reduced ratio and the exponent of 2 suffice to calculate these values.

> Key principle | Resonance means an exact product average of arithmetic functions, not a physical-wave assumption.

Manuscript, Section 3

## 7. Separating resonance from total energy

**Integrating a squared sum measures fluctuations; retaining the signs permits an analysis of interactions.**

The paper defines E(Y) as the integral of |Gμ|² from Y to 2Y. Energy here is a mathematical measure of the fluctuation of an arithmetic sum, not physical energy. Expanding the square gives individual squares and products between distinct terms.

Subtract the exact resonance-average contribution from the cross products and retain the original Möbius signs. The resulting signed nonresonant sum Cₙᵣ(Y,1) can be negative. Without assuming RH, the paper derives the relation E−Cₙᵣ=κY²+Remainder.

*FIG. 07 — Certified intervals for the normalized difference (E−Cₙᵣ)/Y². The error 260/√Y decreases as Y increases.*

The constant κ lies between 0.0464364 and 0.0464571, and the error is at most 260Y³⁄² in absolute value. Thus for Y≥2³¹ the nonresonant sum is at least 0.04Y² below E. Knowing the difference between the two does not establish a global upper bound on E itself.

While E(Y) is always nonnegative, Cₙᵣ(Y,1) is a signed sum. They must not be interpreted as two identical squared norms.

> Key principle | Quantifying the resonance correction is distinct from bounding the remaining nonresonant sum.

Manuscript, Section 3

## 8. Reading zeros through energy growth

**Transforming the arithmetic measurement into a complex function reveals how zero locations constrain growth.**

The nontrivial zeros of the Riemann zeta function have complex coordinates. The Riemann hypothesis states that their real parts all equal 1/2. The real part is connected to power-law growth, and the imaginary part to oscillation on a logarithmic scale.

The manuscript shows that singularities associated with nontrivial zeros survive in the Mellin transform of B, and connects this transform to the energy. Let Θ be the supremum of the real parts of the nontrivial zeros. On dyadic scales the exact energy growth exponent is 1+2Θ.

*FIG. 08 — The exact relation between Θ and the growth exponent. Θ=0.6 is hypothetical, not a verified off-line zero.*

If RH holds, Θ=1/2 and the exponent is 2. If a zero lies to the right of the critical line, Θ>1/2 and the exponent exceeds 2. The symmetry supplied by the functional equation is also needed to exclude zeros on the other side.

Precisely, limsup log(1+E(2ʲ))/(j log 2)=1+2Θ as j→∞. This identifies the maximal asymptotic growth rate of the fluctuations.

> Key principle | The exponent 2 is an exact asymptotic criterion linked to zero locations, not merely an observed value.

Manuscript, Section 4

## 9. Two routes to the same question

**Different arithmetic measurements can lead to equivalent conditions on the same zero problem.**

The first route uses the cross sum on fourth powers: C(k⁴)≤0 for every sufficiently large integer k. The second uses the signed nonresonant sum on dyadic scales Y=2ʲ: Cₙᵣ(2ʲ,1)≤K4ʲ for one fixed constant K.

Proving either condition without assuming RH would imply RH; conversely, RH implies both. The one-sided nature of the upper bound matters, as does the requirement that one constant work at every sufficiently large scale.

*FIG. 09 — The manuscript’s unconditional equivalences. Arrows denote logical implications, not an unconditional proof of the conditions themselves.*

The contribution is to recast a problem about zeros of a complex function as quantitative questions about signed arithmetic sums. Reconstruction, cross products, energy and resonance correction each have a specific role in the argument.

One cannot extend finitely many sign checks to an infinite range, or assume that a constant valid only at selected scales works at all scales.

> Key principle | Proving an equivalence is distinct from establishing the equivalent condition globally.

Manuscript, Sections 1 and 4

## 10. What has been established?

**Separate proved relations, certified finite-range bounds and the remaining unbounded-scale condition.**

Using published finite-height zero verification and a zero-count bound, the manuscript certifies C(k⁴)<0 for every integer 2≤k≤653000. It also obtains E(Y)<0.951Y² and Cₙᵣ(Y,1)<Y² for every real 2¹²≤Y≤2⁸³. These are analytic finite-range certificates rather than an enumeration of each separate sample.

The paper also supplies explicit unbounded-scale bounds under RH. A direct bound on the nonresonant sum by K Y² at all sufficiently large dyadic scales, without RH or equivalent zero-location input, is not established in this manuscript.

*FIG. 10 — Comparison of the scope of the results: finite certificates, conditional unbounded bounds and the remaining global problem.*

The research links signed remainder reconstruction, exact resonance of a period-four kernel, a sign-preserving energy correction and a criterion for zero locations. It does not claim a new enumeration of zeros or completed independent peer review. See the accompanying paper for full proofs and references.

> Research conclusion | The arithmetic condition is precise, as is the range that has been certified.

Manuscript, Sections 5–7 and conclusion

