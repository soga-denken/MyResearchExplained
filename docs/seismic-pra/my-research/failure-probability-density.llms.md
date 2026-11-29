# Probability Density of the Failure Probability

Seismic PRA

My research

A change of variables turns the epistemic uncertainty in a component’s capacity into the probability density of its failure probability at a given PGA.

Keywords

Fragility curve, epistemic uncertainty, change of variables, probability density, probit-normal

> **TIP:**
>
> - The probability density of the failure probability follows from the transformation of a random variable.
> - Its shape changes with the parameters: unimodal, or bimodal with a peak at each end.
> - The relation between $\beta_U$ and $\beta_R$ decides the shape: unimodal when $\beta_U < \beta_R$, bimodal when $\beta_U > \beta_R$.

This page follows Soga et al. ([2023](#ref-soga2023)), which treats the fragility curve as the transformation of a random variable: the epistemic factor of the capacity is transformed into the failure probability, and the change-of-variables formula gives the probability density of that failure probability.

## The damage condition

The capacity of a component is its median capacity $A_m$ times two lognormal factors, and the component is damaged when the PGA $A$ exceeds it ([Kennedy and Ravindra 1984](#ref-kennedy1984)):

$$A > A_m\,\varepsilon_U\,\varepsilon_R$$

- $\varepsilon_R$ is the aleatory factor, with $\ln\varepsilon_R \sim N(0, \beta_R^2)$.
- $\varepsilon_U$ is the epistemic factor, the error in the estimated median, with $\ln\varepsilon_U \sim N(0, \beta_U^2)$.

Both factors have median 1 and are independent. ($A$ here is the PGA, written $a$ on the other pages.)

## Fixing the epistemic factor

Suppose $\varepsilon_U$ were known. Dividing by $A_m\,\varepsilon_U$ and taking logarithms turns the damage condition into

$$\ln X > \ln\varepsilon_R,\qquad X = \frac{A}{A_m\,\varepsilon_U}$$

Because $\ln\varepsilon_R$ is normal with mean 0 and standard deviation $\beta_R$, the probability of damage is a normal CDF, which is written with the error function $\operatorname{erf}(x) = \frac{2}{\sqrt{\pi}}\int_0^x e^{-t^2}\,\mathrm{d}t$:

$$p = \Pr[\ln\varepsilon_R < \ln X \mid \varepsilon_U]
  = \frac{1}{2}\left[1 + \operatorname{erf}\!\left(\frac{\ln\{A/(A_m\,\varepsilon_U)\}}{\sqrt{2}\,\beta_R}\right)\right]$$

For a fixed $\varepsilon_U$ this is one fragility curve; the other pages write it with the standard normal CDF $\Phi(x) = \frac{1}{2}\left[1 + \operatorname{erf}(x/\sqrt{2})\right]$. But $\varepsilon_U$ is not known: it is a random variable, so at a given $A$ the failure probability is a random variable $P$ as well. Its probability density is what this page derives.

## Changing variables

Read the expression for $p$ as a transformation $P = g(\varepsilon_U)$ of the random variable $\varepsilon_U$:

$$g(e) = \frac{1}{2}\left[1 + \operatorname{erf}\!\left(\frac{\ln(A/A_m) - \ln e}{\sqrt{2}\,\beta_R}\right)\right]$$

As $e$ runs from 0 to $\infty$, $g(e)$ falls strictly from 1 to 0, so $g$ is one-to-one. Solving $p = g(e)$ for $e$ with the inverse error function $\operatorname{erf}^{-1}$,

$$\frac{\ln(A/A_m) - \ln e}{\sqrt{2}\,\beta_R} = \operatorname{erf}^{-1}(2p - 1)$$

so the inverse transformation is

$$g^{-1}(p) = \frac{A}{A_m}\exp\!\left(-\sqrt{2}\,\beta_R\,w\right),\qquad w = \operatorname{erf}^{-1}(2p - 1)$$

For a one-to-one transformation, the density of $P$ is the density of $\varepsilon_U$ at $g^{-1}(p)$ times the absolute value of the derivative of the inverse:

$$f_P(p) = f_{\varepsilon_U}\!\left(g^{-1}(p)\right)\left|\frac{\mathrm{d}g^{-1}(p)}{\mathrm{d}p}\right|$$

The first piece is the lognormal density of $\varepsilon_U$:

$$f_{\varepsilon_U}(e) = \frac{1}{e\,\beta_U\sqrt{2\pi}}\exp\!\left\{-\frac{(\ln e)^2}{2\beta_U^2}\right\}$$

For the second, differentiating $\operatorname{erf}\!\left(\operatorname{erf}^{-1}(y)\right) = y$ with $\mathrm{d}\operatorname{erf}(x)/\mathrm{d}x = \frac{2}{\sqrt{\pi}}e^{-x^2}$ gives the derivative of the inverse error function,

$$\frac{\mathrm{d}\operatorname{erf}^{-1}(y)}{\mathrm{d}y} = \frac{\sqrt{\pi}}{2}\exp\!\left\{\left[\operatorname{erf}^{-1}(y)\right]^2\right\},
\qquad\text{so}\qquad \frac{\mathrm{d}w}{\mathrm{d}p} = \sqrt{\pi}\,e^{w^2}$$

and therefore

$$\frac{\mathrm{d}g^{-1}(p)}{\mathrm{d}p} = -\sqrt{2}\,\beta_R\,g^{-1}(p)\,\frac{\mathrm{d}w}{\mathrm{d}p} = -\sqrt{2\pi}\,\beta_R\,e^{w^2}\,g^{-1}(p)$$

In the product, $g^{-1}(p)$ and $\sqrt{2\pi}$ cancel. With $\ln g^{-1}(p) = \ln(A/A_m) - \sqrt{2}\,\beta_R\,w$, this leaves

$$f_P(p) = \frac{\beta_R}{\beta_U}\exp\!\left\{w^2 - \frac{\left(\ln(A/A_m) - \sqrt{2}\,\beta_R\,w\right)^2}{2\beta_U^2}\right\},
\qquad w = \operatorname{erf}^{-1}(2p - 1),\quad 0 < p < 1$$

Put another way, $\sqrt{2}\operatorname{erf}^{-1}(2P - 1) = \{\ln(A/A_m) - \ln\varepsilon_U\}/\beta_R$ is normal with mean $\ln(A/A_m)/\beta_R$ and standard deviation $\beta_U/\beta_R$. Since $\sqrt{2}\operatorname{erf}^{-1}(2p - 1)$ is the probit $\Phi^{-1}(p)$, $P$ is said to follow a probit-normal distribution.

## Checks

**The quantiles are the confidence curves.** Because $g$ is decreasing, $P \le y$ exactly when $\varepsilon_U \ge g^{-1}(y)$, that is when $\ln\varepsilon_U \ge \ln(A/A_m) - \sqrt{2}\,\beta_R\operatorname{erf}^{-1}(2y - 1)$. So

$$\Pr[P \le y] = \frac{1}{2}\left[1 + \operatorname{erf}\!\left(\frac{\sqrt{2}\,\beta_R\operatorname{erf}^{-1}(2y - 1) - \ln(A/A_m)}{\sqrt{2}\,\beta_U}\right)\right]$$

Setting this equal to $Q$, applying $\operatorname{erf}^{-1}$ to both sides and solving for $y$ gives

$$y = \frac{1}{2}\left[1 + \operatorname{erf}\!\left(\frac{\ln(A/A_m) + \sqrt{2}\,\beta_U\operatorname{erf}^{-1}(2Q - 1)}{\sqrt{2}\,\beta_R}\right)\right] = f_Q(A)$$

which is the confidence-$Q$ fragility curve $f_Q(A) = \Phi\!\left(\{\ln(A/A_m) + \beta_U\,\Phi^{-1}(Q)\}/\beta_R\right)$ of [Seismic Fragility Curve](../../seismic-pra/basics/fragility-curve.llms.md), written with the error function. The family of fragility curves is therefore the quantiles of $f_P$, joined across PGAs.

**The mean is the mean fragility.** Write $P = \Phi(\mu + \sigma Z)$ with $Z = -\ln\varepsilon_U/\beta_U$ standard normal, $\mu = \ln(A/A_m)/\beta_R$ and $\sigma = \beta_U/\beta_R$. Then $\mathrm{E}[\Phi(\mu + \sigma Z)] = \Phi\!\left(\mu/\sqrt{1+\sigma^2}\right)$: write $\Phi(\mu + \sigma Z)$ as $\Pr[Z' \le \mu + \sigma Z]$ for an independent standard normal $Z'$, and note that $Z' - \sigma Z$ is normal with variance $1 + \sigma^2$. So

$$\mathrm{E}[P] = \frac{1}{2}\left[1 + \operatorname{erf}\!\left(\frac{\ln(A/A_m)}{\sqrt{2}\sqrt{\beta_R^2 + \beta_U^2}}\right)\right]
= \frac{1}{2}\left[1 + \operatorname{erf}\!\left(\frac{\ln(A/A_m)}{\sqrt{2}\,\beta_C}\right)\right]$$

the mean fragility curve.

**Without epistemic uncertainty.** As $\beta_U \to 0$, the density collapses onto the single value $\frac{1}{2}\left[1 + \operatorname{erf}\!\left(\ln(A/A_m)/(\sqrt{2}\,\beta_R)\right)\right]$, the median fragility curve.

## The shape of the density

[Figure 1](#fig-pdf-p) shows $f_P$ for the pump of [Seismic Fragility Curve](../../seismic-pra/basics/fragility-curve.llms.md#tbl-params) at three PGAs. At a low PGA the probability piles up near 0, and at a high PGA near 1.

The exponent of $f_P$ is a quadratic in $w = \operatorname{erf}^{-1}(2p - 1)$ with leading coefficient $1 - \beta_R^2/\beta_U^2$, and $w$ runs from $-\infty$ to $\infty$ as $p$ runs from 0 to 1. The sign of that coefficient sets the shape:

- $\beta_U < \beta_R$: unimodal. The exponent is concave, so the density has a single peak and falls to 0 at both ends.
- $\beta_U > \beta_R$: bimodal. The exponent is convex, so the density has a single minimum and rises without bound at both ends, a peak at $p \to 0$ and another at $p \to 1$. The pump in [Figure 1](#fig-pdf-p) is of this kind.
- $\beta_U = \beta_R$: monotone. The exponent is linear in $w$. At $A = A_m$ it is $w^2 - w^2 = 0$ and $P$ is uniform on $(0, 1)$, which is why the curve at 980 Gal, where $\beta_U$ is close to $\beta_R$, is nearly flat.

![Three densities of the failure probability on the interval 0 to 1. At 600 Gal the density is high near 0 and falls towards 1; at 980 Gal it is nearly flat and rises at both ends; at 1500 Gal it is low near 0 and rises towards 1. Below, bars show the 5 to 95 percent ranges with medians of about 0.05, 0.50 and 0.92.](failure-probability-density_files/figure-html/fig-pdf-p-output-1.png)

Figure 1: Probability density of the failure probability for the pump ($A_m$ = 980 Gal, $\beta_R$ = 0.30, $\beta_U$ = 0.35) at three PGAs. Under the plot, each bar runs from the 5% to the 95% quantile with a tick at the median, and the diamond marks the mean: the values of the 5%, 50% and 95% confidence curves and of the mean fragility curve at that PGA. The vertical axis is cut at 4.

## References

Kennedy, R. P., and M. K. Ravindra. 1984. “Seismic Fragilities for Nuclear Power Plant Risk Studies.” *Nuclear Engineering and Design* 79 (1): 47–68.

Soga, S., E. Higo, and H. Miura. 2023. “A Fragility Curve Based on the Transformation of a Random Variable.” *Journal of Nuclear Science and Technology* 60 (9): 1079–99. <https://doi.org/10.1080/00223131.2023.2172086>.
