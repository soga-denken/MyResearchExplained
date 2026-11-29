# Play CCF Models

Common Cause Failure

Basics

Switch between four common cause failure models for a group of three components and see which region of the Venn diagram each formula describes.

Keywords

Common cause failure, beta factor, alpha factor, MGL, gamma factor

## Three components, seven regions

A common cause failure (CCF) is the failure of two or more components from one shared cause, such as a design error, a maintenance slip or a harsh environment. Components that could share such a cause are put in a common cause component group (CCCG) ([Mosleh et al. 1998](#ref-mosleh1998)). This page uses a group of $m = 3$ components, A, B and C.

In the Venn diagram of the next section, each circle is the event that one component fails, and the circles split into seven regions. Each region is one basic event: A, B or C failing alone, a CCF of one pair (AB, AC or BC), or a CCF of all three (ABC).

Let $Q_{k|3}$ be the probability of one specific combination of $k$ components failing together from a common cause. The models assume symmetry: combinations of the same size have the same probability, so $Q_{AB} = Q_{AC} = Q_{BC} = Q_{2|3}$.

Circle A holds one region of size 1 (A), $\binom{2}{1} = 2$ regions of size 2 (AB and AC) and one region of size 3 (ABC). In general a component belongs to $\binom{m-1}{k-1}$ combinations of size $k$. Adding up the regions in one circle gives the total failure probability of one component, $Q_T$:

$$Q_T = \sum_{k=1}^{3} \binom{2}{k-1} Q_{k|3} = Q_{1|3} + 2\,Q_{2|3} + Q_{3|3}$$

Each model below is a different way of dividing $Q_T$ among these three terms.

## Play with the models

Pick a model above the diagram; its formulas appear directly below it. Each region is labelled with its probability divided by $Q_T$. Hover over a formula to highlight the regions it describes, or over a region to highlight its formula.

Model

Beta factor Alpha factor MGL Gamma factor

Combination

A B C AB AC BC ABC

The interactive Venn diagram needs JavaScript. The formulas below give the same information.

### Beta factor

| Regions     | Probability of each region      |
|:------------|:--------------------------------|
|  A, B, C    | $Q_{1\vert 3} = (1-\beta)\,Q_T$ |
|  AB, AC, BC | $Q_{2\vert 3} = 0$              |
|  ABC        | $Q_{3\vert 3} = \beta\,Q_T$     |

The beta factor $\beta$ is the fraction of a component’s failure probability that comes from common causes ([Fleming 1975](#ref-fleming1975)). There is only one CCF term, so every common cause fails all three components and the pair regions are empty. The regions of circle A add up to $(1-\beta) + 2 \cdot 0 + \beta = 1$ times $Q_T$.

### Alpha factor

| Regions     | Probability of each region                        |
|:------------|:--------------------------------------------------|
|  A, B, C    | $Q_{1\vert 3} = \dfrac{\alpha_1}{\alpha_t}\,Q_T$  |
|  AB, AC, BC | $Q_{2\vert 3} = \dfrac{\alpha_2}{\alpha_t}\,Q_T$  |
|  ABC        | $Q_{3\vert 3} = \dfrac{3\alpha_3}{\alpha_t}\,Q_T$ |

The alpha factor $\alpha_k$ is the fraction of failure events in the group that fail exactly $k$ components from a common cause, so $\alpha_1 + \alpha_2 + \alpha_3 = 1$ ([Mosleh et al. 1988](#ref-mosleh1988), [1998](#ref-mosleh1998)). With non-staggered testing,

$$Q_{k|3} = \frac{k}{\binom{2}{k-1}}\,\frac{\alpha_k}{\alpha_t}\,Q_T,\qquad \alpha_t = \alpha_1 + 2\alpha_2 + 3\alpha_3$$

An event that fails $k$ components counts $k$ times among the component failures, which is why $\alpha_t$ weights each $\alpha_k$ by $k$. The regions of circle A add up to $(\alpha_1 + 2\alpha_2 + 3\alpha_3)/\alpha_t = 1$ times $Q_T$.

### MGL

| Regions     | Probability of each region                          |
|:------------|:----------------------------------------------------|
|  A, B, C    | $Q_{1\vert 3} = (1-\beta)\,Q_T$                     |
|  AB, AC, BC | $Q_{2\vert 3} = \tfrac{1}{2}\,\beta(1-\gamma)\,Q_T$ |
|  ABC        | $Q_{3\vert 3} = \beta\gamma\,Q_T$                   |

The multiple Greek letter (MGL) model builds the terms from conditional probabilities, each one splitting the part chosen by the letter before it ([Fleming and Kalinowski 1983](#ref-fleming1983)). Seen from component A:

Circle A: A fails · $Q_T$ $1-\beta$ · alone $\beta$ · shared with at least one other $1-\gamma$ · one other $\gamma$ · both others A AB · ½ AC · ½ ABC

Given that A has failed, $\beta$ is the probability that the cause also fails at least one other component (the dashed part of circle A). Given that, $\gamma$ is the probability that it fails both of the others (the ABC part of the dashed region). Because $\gamma$ only splits the $\beta$ part, every CCF term carries $\beta$, and the ABC term carries $\beta\gamma$. The remaining $\beta(1-\gamma)$ is shared equally by AB and AC, hence the $\tfrac{1}{2}$.

The regions of circle A add up to $(1-\beta) + \beta(1-\gamma) + \beta\gamma = 1$ times $Q_T$. With $\gamma = 1$ the MGL model becomes the beta-factor model.

### Gamma factor

| Regions     | Probability of each region              |
|:------------|:----------------------------------------|
|  A, B, C    | $Q_{1\vert 3} = \gamma_{1\vert 3}\,Q_T$ |
|  AB, AC, BC | $Q_{2\vert 3} = \gamma_{2\vert 3}\,Q_T$ |
|  ABC        | $Q_{3\vert 3} = \gamma_{3\vert 3}\,Q_T$ |

**A** · $Q_A = Q_{1|3} = \gamma_{1|3}\,Q_T$

A fails alone. There are $\binom{3}{1} = 3$ combinations of one component (A, B and C), and each component belongs to $\binom{2}{0} = 1$ of them, so $\gamma_{1|3}$ enters $Q_T$ once.

**B** · $Q_B = Q_{1|3} = \gamma_{1|3}\,Q_T$

B fails alone. There are $\binom{3}{1} = 3$ combinations of one component (A, B and C), and each component belongs to $\binom{2}{0} = 1$ of them, so $\gamma_{1|3}$ enters $Q_T$ once.

**C** · $Q_C = Q_{1|3} = \gamma_{1|3}\,Q_T$

C fails alone. There are $\binom{3}{1} = 3$ combinations of one component (A, B and C), and each component belongs to $\binom{2}{0} = 1$ of them, so $\gamma_{1|3}$ enters $Q_T$ once.

**AB** · $Q_{AB} = Q_{2|3} = \gamma_{2|3}\,Q_T$

A and B fail together from a common cause that spares C. There are $\binom{3}{2} = 3$ pairs (AB, AC and BC), and each component belongs to $\binom{2}{1} = 2$ of them: A to AB and AC, B to AB and BC, C to AC and BC. So $\gamma_{2|3}$ enters $Q_T$ twice.

**AC** · $Q_{AC} = Q_{2|3} = \gamma_{2|3}\,Q_T$

A and C fail together from a common cause that spares B. There are $\binom{3}{2} = 3$ pairs (AB, AC and BC), and each component belongs to $\binom{2}{1} = 2$ of them: A to AB and AC, B to AB and BC, C to AC and BC. So $\gamma_{2|3}$ enters $Q_T$ twice.

**BC** · $Q_{BC} = Q_{2|3} = \gamma_{2|3}\,Q_T$

B and C fail together from a common cause that spares A. There are $\binom{3}{2} = 3$ pairs (AB, AC and BC), and each component belongs to $\binom{2}{1} = 2$ of them: A to AB and AC, B to AB and BC, C to AC and BC. So $\gamma_{2|3}$ enters $Q_T$ twice.

**ABC** · $Q_{ABC} = Q_{3|3} = \gamma_{3|3}\,Q_T$

All three fail together from one common cause. There is $\binom{3}{3} = 1$ such combination, and every component belongs to it ($\binom{2}{2} = 1$), so $\gamma_{3|3}$ enters $Q_T$ once.

In the gamma-factor model, a conversion factor $\gamma_{k|3}$ turns $Q_T$ directly into the probability of one specific combination of $k$ components ([Soga et al., n.d.](#ref-soga_iuccf)). The model is defined for non-staggered testing and symmetric combinations. Each factor belongs to one combination, so the number of combinations that contain a component sets its weight in $Q_T$:

$$\sum_{k=1}^{3} \binom{2}{k-1}\,\gamma_{k|3} = \gamma_{1|3} + 2\,\gamma_{2|3} + \gamma_{3|3} = 1$$

The factors are estimated from the impact vector $n_{k|3}$, the number of events in which $k$ of the three components failed:

$$\gamma_{k|3} = \frac{k\,n_{k|3}}{\binom{2}{k-1}\sum_{i=1}^{3} i\,n_{i|3}}$$

Replacing $n_{k|3}$ by $\alpha_k$ gives the alpha-factor formula, so the two models give the same probabilities under non-staggered testing.

## What changes between models

All four models fill the same seven regions, and in all four the regions of one circle add up to $Q_T$. They differ in how they divide $Q_T$ and in what their parameters mean.

- **Beta factor** puts every common cause into ABC. It cannot describe a cause that fails only two of the three components.
- **Alpha factor** and **MGL** split the common causes between the pairs and ABC. Alpha factors are fractions of events, and MGL parameters are conditional probabilities given that a component has failed, each one conditional on the one before. NUREG/CR-5485 prefers the alpha factor because its parameters come straight from event counts ([Mosleh et al. 1998](#ref-mosleh1998)).
- **Gamma factor** gives the factor for one specific combination, so each region of the diagram carries its own factor and the combination counts $\binom{2}{k-1}$ appear only in the constraint. Its probabilities equal those of the alpha factor with non-staggered testing.

> **IMPORTANT:**
>
> The $\gamma$ of the MGL model is a conditional probability. The gamma factors $\gamma_{k|3}$ of the gamma-factor model are a separate set of parameters, one for each size of combination. They share only the letter.

> **NOTE:**
>
> - **Symmetry.** Combinations of the same size have the same probability.
> - **Rare events.** Each region is read as one basic event, and $Q_T$ is the sum of the regions in one circle. Overlaps of basic events, such as A and B failing independently at the same time, are products of small probabilities and are left out.
> - **Non-staggered testing** for the alpha-factor and gamma-factor formulas. With staggered testing the alpha-factor formula becomes $Q_{k|3} = \alpha_k\,Q_T / \binom{2}{k-1}$. [Surveillance Test](../../common-cause-failure/basics/surveillance-test.llms.md) shows how the two test schemes differ.

## References

Fleming, K. N. 1975. *A Reliability Model for Common Mode Failures in Redundant Safety Systems*. GA-A13284. General Atomic Company.

Fleming, K. N., and A. M. Kalinowski. 1983. *An Extension of the Beta Factor Method to Systems with High Levels of Redundancy*. PLG-0289. Pickard, Lowe; Garrick, Inc.

Mosleh, A., K. N. Fleming, G. W. Parry, H. M. Paula, D. H. Worledge, and D. M. Rasmuson. 1988. *Procedures for Treating Common Cause Failures in Safety and Reliability Studies*. NUREG/CR No. 4780. U.S. Nuclear Regulatory Commission.

Mosleh, A., D. M. Rasmuson, and F. M. Marshall. 1998. *Guidelines on Modeling Common-Cause Failures in Probabilistic Risk Assessment*. NUREG/CR No. 5485. U.S. Nuclear Regulatory Commission.

Soga, S. et al. n.d. *IUCCF (Bibliographic Details to Be Added)*.
