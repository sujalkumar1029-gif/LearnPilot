# AI_ML_DOCUMENTATION.md — LearnPilot AI/ML Engine Specifications

## 1. Bayesian Knowledge Tracing (BKT) Engine

LearnPilot models a student's hidden knowledge state $S_t \in \{0, 1\}$ for each skill using Bayesian Knowledge Tracing.

### Mathematical Formulation
Four core probabilities:
- $P(K_t)$: Probability student knows the skill at step $t$.
- $P(T)$: Probability student transitions from non-mastery to mastery after learning step ($P(T) = 0.20$).
- $P(G)$: Probability student guesses correctly without knowing ($P(G) = 0.25$).
- $P(S)$: Probability student slips (makes mistake despite knowing) ($P(S) = 0.10$).

### Posterior Knowledge Update Equations
1. **Observation Update**:
   - If correct observation:
     $$P(K_{t} | \text{Correct}) = \frac{P(K_{t}) \cdot (1 - P(S))}{P(K_{t}) \cdot (1 - P(S)) + (1 - P(K_{t})) \cdot P(G)}$$
   - If incorrect observation:
     $$P(K_{t} | \text{Incorrect}) = \frac{P(K_{t}) \cdot P(S)}{P(K_{t}) \cdot P(S) + (1 - P(K_{t})) \cdot (1 - P(G))}$$

2. **Transition Update**:
   $$P(K_{t+1}) = P(K_{t} | \text{Obs}) + (1 - P(K_{t} | \text{Obs})) \cdot P(T)$$

---

## 2. NetworkX Skill Dependency Graph (DAG)

- Implemented using Python `NetworkX`.
- Directed edge $A \to B$ specifies skill $A$ is a mandatory prerequisite for skill $B$.
- **Topological Sorting**: Used to determine the exact order of learning path nodes.
- **Bottleneck Detection**: Node out-degree and downstream reachability count determines which unmastered skill blocks the largest number of target skills.

---

## 3. Hybrid 6-Factor Recommender Engine

Recommendation Score for resource $R$ targeting skill $S$:
$$\text{Score} = 0.30 \cdot S_{\text{rel}} + 0.20 \cdot S_{\text{gap}} + 0.15 \cdot S_{\text{prereq}} + 0.15 \cdot S_{\text{diff}} + 0.10 \cdot S_{\text{time}} + 0.10 \cdot S_{\text{pref}}$$

- **Explainability Logic**: Automatically constructs natural language explanation string (`why_reason` and `why_not_reason`) describing exact prerequisite status and intermediate study window match.
