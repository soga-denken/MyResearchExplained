# Play with Fragility Curves

Seismic PRA

Basics

Change the median capacity and the two logarithmic standard deviations, pick a PGA, and see the failure probability as a point on each fragility curve and as a probability density across them.

Keywords

Fragility curve, epistemic uncertainty, probability density, inverse error function, HCLPF

## Curves and the density of the failure probability

The top plot shows four lognormal fragility curves built from $A_m$, $\beta_R$ and $\beta_U$ ([Kennedy and Ravindra 1984](#ref-kennedy1984)), listed in [Table 1](#tbl-curves) and explained in [Seismic Fragility Curve](../../seismic-pra/basics/fragility-curve.llms.md).

At a chosen PGA $a$, the epistemic uncertainty makes the failure probability itself uncertain. Its probability density, derived in [Probability Density of the Failure Probability](../../seismic-pra/my-research/failure-probability-density.llms.md) ([Soga et al. 2023](#ref-soga2023)), is

$$f_P(p) = \frac{\beta_R}{\beta_U}\exp\!\left\{w^2 - \frac{\left(\ln(a/A_m) - \sqrt{2}\,\beta_R\,w\right)^2}{2\beta_U^2}\right\},
\qquad w = \operatorname{erf}^{-1}(2p - 1)$$

The bottom plot draws it. Its 5%, 50% and 95% quantiles are the values of the confidence curves at $a$, and its mean is the value of the mean curve: the four points on the top plot.

| Curve | Median $A$ | $\beta$ |
|:---|:---|:---|
| 5% confidence | $A_m\,e^{+1.645\,\beta_U}$ | $\beta_R$ |
| 50% confidence (median) | $A_m$ | $\beta_R$ |
| 95% confidence | $A_m\,e^{-1.645\,\beta_U}$ | $\beta_R$ |
| Mean | $A_m$ | $\beta_C = \sqrt{\beta_R^2 + \beta_U^2}$ |

Table 1: The four curves on this page

## Play with the curves

Set $A_m$, $\beta_R$ and $\beta_U$, then pick a PGA with its slider or by dragging across the top plot. Marks under the bottom plot show the four values at $a$; the curve picked below the plots is drawn as a line across the density, and for a confidence curve the area to its left is shaded. When $\beta_U > \beta_R$ the density rises without bound at $p \to 0$ and $p \to 1$, so the bottom plot stops at a density of 5 and cuts anything above.

Median capacity *A*_(m)

980 Gal

Aleatory *β*_(R)

0.30

Epistemic *β*_(U)

0.35

PGA *a*

800 Gal

The interactive plots need JavaScript. The table above gives the four curves.

## Things to try

- **Set** $\beta_U$ to 0. The four curves become one, and the density collapses into a single spike at that curve’s value: without epistemic uncertainty the failure probability is known.
- **Make** $\beta_U$ smaller than $\beta_R$. The density has a single peak and falls to 0 at both ends.
- **Make** $\beta_U$ larger than $\beta_R$. The density rises at both ends and runs off the top of the plot.
- **Set** $\beta_U = \beta_R$ and $a = A_m$. The density is flat: the failure probability is uniform on $(0, 1)$.
- **Move** $a$ from low to high. The probability moves from near 0 to near 1, and the marks follow the four points on the curves.
- **Pick 5%, 50% or 95% in the legend.** The shaded area up to that curve’s value is exactly that probability.
- **Watch the HCLPF.** It depends on $\beta_R + \beta_U$, so it moves even when $\beta_C$ is held fixed.

> **NOTE:**
>
> The failure probability $p$ has no unit, and neither does its density, but the height of the density is still not a probability. Only areas under it are: the area to the left of a confidence curve’s value $f_Q(a)$ is $Q$.

## References

Kennedy, R. P., and M. K. Ravindra. 1984. “Seismic Fragilities for Nuclear Power Plant Risk Studies.” *Nuclear Engineering and Design* 79 (1): 47–68.

Soga, S., E. Higo, and H. Miura. 2023. “A Fragility Curve Based on the Transformation of a Random Variable.” *Journal of Nuclear Science and Technology* 60 (9): 1079–99. <https://doi.org/10.1080/00223131.2023.2172086>.
