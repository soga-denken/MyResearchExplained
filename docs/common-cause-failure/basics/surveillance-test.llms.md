# Surveillance Test

Common Cause Failure

Basics

How the test scheme decides how long a common cause failure stays hidden: move the failure along two timelines and compare non-staggered and staggered testing.

Keywords

Surveillance test, staggered testing, latent failure, common cause failure

## Failures that wait to be found

Standby components such as emergency pumps and diesel generators are idle most of the time, so a failure can sit unnoticed until the component is next demanded or tested. They are therefore tested at a fixed test interval $T$. A failure that occurs between two tests stays latent until the next test finds it.

A common cause failure (CCF) makes this worse. While it is latent, every component in the failed combination is unavailable at the same time. The time from the CCF until a test first finds it is the latent CCF period. This page follows a group of three components, A, B and C.

## Two ways to schedule the tests

- **Non-staggered testing.** A, B and C are tested together, at $0, T, 2T, \dots$
- **Staggered testing.** The tests are spread evenly over the interval: A at $0, T, \dots$, B at $T/3, 4T/3, \dots$ and C at $2T/3, 5T/3, \dots$ ([Mosleh et al. 1998](#ref-mosleh1998)).

Each component is tested once every $T$ in both schemes. What differs is how soon after a CCF one of the failed components comes up for a test.

## Move the CCF

Pick the components that the CCF fails, then move the CCF with the slider or drag it along a timeline. The shaded band is the latent CCF period.

Combination

AB AC BC ABC

Staggered: when a test finds a failure, test the other components at once

The interactive timelines need JavaScript. The text on this page describes what they show.

## What changes

- **Non-staggered testing.** The CCF stays hidden until the next test of the whole group. A CCF that occurs just after a test waits almost a full interval $T$.
- **Staggered testing.** Some component in the combination comes up for a test sooner. For ABC one of the three is tested within $T/3$ of any moment; for a pair, one of the two is tested within $2T/3$. Averaged over when the CCF occurs, the latent CCF period is shorter than with non-staggered testing. For a particular moment it can be longer: move a BC failure to just before $T$, where the non-staggered test comes first.
- **After the first finding.** If the other components are tested at once, the whole combination is found together. If not, they stay failed until their own scheduled tests, even though the CCF has already been seen in one of them.

The test scheme also changes how CCF parameters are estimated from event data; see the alpha-factor formulas in [Play CCF Models](../../common-cause-failure/basics/play-ccf-models.llms.md).

> **NOTE:**
>
> - Tests take no time and always find a failed component.
> - The CCF fails every component in the chosen combination at the same moment.
> - A failure that is found is repaired at once.
> - The staggered tests are evenly spaced, $T/3$ apart.

## References

Mosleh, A., D. M. Rasmuson, and F. M. Marshall. 1998. *Guidelines on Modeling Common-Cause Failures in Probabilistic Risk Assessment*. NUREG/CR No. 5485. U.S. Nuclear Regulatory Commission.
