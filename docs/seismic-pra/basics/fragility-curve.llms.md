# Seismic Fragility Curve

Seismic PRA

Basics

The probability that a component fails at a given level of shaking, the two kinds of uncertainty behind it, and the HCLPF capacity that sums up its margin.

Keywords

Fragility curve, aleatory uncertainty, epistemic uncertainty, mean fragility, HCLPF

## The fragility curve

A fragility curve gives the conditional probability that a component fails when the peak ground acceleration (PGA) at its site is $a$. If the component capacity $R$ is lognormally distributed, the curve is ([Kennedy and Ravindra 1984](#ref-kennedy1984))

$$P_f(a) = \Pr[R \leq a] = \Phi\!\left(\frac{\ln(a/A_m)}{\beta}\right)$$

where $A_m$ is the median capacity, $\beta$ is the logarithmic standard deviation, and $\Phi$ is the standard normal CDF. At $a = A_m$ the failure probability is exactly 0.5.

> **NOTE:**
>
> A unit of acceleration: 1 Gal = 1 cm/s². Gravitational acceleration is about 980 Gal.

## Two kinds of uncertainty

Seismic PRA separates the spread in component capacity into two kinds.

- **Aleatory uncertainty** $\beta_R$ is inherent randomness. Even for the same level of shaking, the outcome varies with the frequency content of the ground motion and the response of the structure. More data does not reduce it.
- **Epistemic uncertainty** $\beta_U$ is lack of knowledge about the median capacity $A_m$. Further testing and analysis can reduce it.

## A family of fragility curves

Treating $\beta_U$ as uncertainty in the estimated median turns the single fragility curve into a family of curves, one for each confidence level $Q$.

$$f_Q(a) = \Phi\!\left(\frac{\ln(a/A_m) + \beta_U\,\Phi^{-1}(Q)}{\beta_R}\right)$$

The 95% confidence curve is the upper curve: with 95% confidence, the failure probability is no higher than this. At each PGA the confidence curves are quantiles of the probability density of the failure probability, derived in [Probability Density of the Failure Probability](../../seismic-pra/my-research/failure-probability-density.llms.md). The circle in [Figure 1](#fig-family) marks the HCLPF point, described in the last section. [Play with Fragility Curves](../../seismic-pra/basics/play-fragility-curves.llms.md) lets you change $A_m$, $\beta_R$ and $\beta_U$ and see the curves move.

![Four fragility curves against peak ground acceleration on a log axis from 100 to 4000 Gal. The median and mean curves cross 0.5 at 980 Gal; the 95 percent and 5 percent confidence curves cross 0.5 at 551 and 1743 Gal.](fragility-curve_files/figure-html/fig-family-output-1.png)

Figure 1: Family of fragility curves ($A_m$ = 980 Gal, $\beta_R$ = 0.30, $\beta_U$ = 0.35). The dashed lines are the 5% and 95% confidence curves. The circle is the point on the 95% curve where the failure probability is 5% (HCLPF ≈ 336 Gal).

## Mean fragility

Averaging the family over $Q$ gives a single mean fragility curve.

$$\bar f(a) = \Phi\!\left(\frac{\ln(a/A_m)}{\beta_C}\right),\qquad \beta_C = \sqrt{\beta_R^2 + \beta_U^2}$$

The mean curve is flatter than the median curve, so it gives higher failure probabilities at low accelerations. At $a = 500$ Gal, for example, the median curve gives 1.2% and the mean curve gives 7.2%.

> **TIP:**
>
> Whether a given uncertainty counts as aleatory or epistemic is partly a modelling choice. If $\beta_C$ stays the same, the mean fragility does not change, but the spread between the confidence curves does.

## A measure of margin: HCLPF

The median alone does not show how much margin a component has, so the HCLPF (High Confidence of Low Probability of Failure) capacity is widely used. It is the acceleration at which there is 95% confidence that the failure probability is at most 5%, and it is approximated by the expression below.

$$a_{\mathrm{HCLPF}} \approx A_m \exp\{-1.645\,(\beta_R + \beta_U)\}$$

| Component        | $A_m$ \[Gal\] | $\beta_R$ | $\beta_U$ | $\beta_C$ | HCLPF \[Gal\] |
|:-----------------|--------------:|----------:|----------:|----------:|--------------:|
| Pump             |           980 |      0.30 |      0.35 |     0.461 |           336 |
| Electrical panel |         1,250 |      0.25 |      0.45 |     0.515 |           395 |
| Piping           |         1,600 |      0.28 |      0.32 |     0.425 |           596 |

Table 1: Example component parameters and HCLPF

The electrical panel’s median is about 1.3 times the pump’s, but its larger $\beta_R + \beta_U$ shrinks the HCLPF ratio to about 1.2.

## References

Kennedy, R. P., and M. K. Ravindra. 1984. “Seismic Fragilities for Nuclear Power Plant Risk Studies.” *Nuclear Engineering and Design* 79 (1): 47–68.
