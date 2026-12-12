export type Challenge = {
  id: string;
  title: string;
  level: "Foundations" | "Intermediate" | "Advanced" | "Research level";
  prompt: string;
  hints: [string, string];
  solution: string;
  options?: string[];
  values?: number[];
  coefficients?: number[];
  fields?: string[];
  plot?: boolean;
};
export function challenges(n: number): Challenge[] {
  return [
    {
      id: "7.5",
      title: "Conditioning",
      level: "Foundations",
      prompt:
        "A team checks every blocked email. Which fraction estimates the probability of spam given a block?",
      options: [
        "Blocked spam / all blocked",
        "Blocked spam / all spam",
        "All blocked / all mail",
      ],
      values: [0],
      hints: [
        "What information is already observed?",
        "Use the group that passes the filter as the denominator.",
      ],
      solution:
        "Restrict to blocked emails. Count spam in that group and divide by the total number blocked.",
    },
    {
      id: "1.5",
      title: "Complete the square",
      level: "Foundations",
      prompt: `Fill the blank in x² + ${2 * n}x + ___ = (x + ${n})².`,
      fields: ["Constant"],
      values: [n * n],
      hints: [
        "Write the square as a product.",
        "Only multiplying the two constants gives a constant.",
      ],
      solution: `The constant comes from ${n} times itself, giving ${n * n}.`,
    },
    {
      id: "3.6",
      title: "Differentiate a composite",
      level: "Intermediate",
      prompt: `Enter the derivative of (${n}x + 1)² as a polynomial in x. Use parentheses, +, −, *, or ^ with positive integer exponents.`,
      coefficients: [2 * n, 2 * n * n],
      fields: ["Polynomial"],
      hints: [
        "Use the chain rule.",
        "Multiply twice the inner expression by its slope.",
      ],
      solution: `The outer derivative is twice its argument. Multiply by ${n} to get ${2 * n}(${n}x + 1).`,
    },
    {
      id: "6.7",
      title: "Compose a shear and stretch",
      level: "Intermediate",
      prompt: `First shear (x,y) to (x + ${n}y,y), then double the first coordinate. Enter the 2 × 2 matrix acting on column vectors.`,
      fields: [
        "Row 1, column 1",
        "Row 1, column 2",
        "Row 2, column 1",
        "Row 2, column 2",
      ],
      values: [2, 2 * n, 0, 1],
      hints: [
        "Follow each basis vector through both steps.",
        "The image of (0,1) becomes the second column.",
      ],
      solution: `(1,0) maps to (2,0). (0,1) maps to (${2 * n},1). Place these side by side.`,
    },
    {
      id: "9.5",
      title: "Read the residuals",
      level: "Advanced",
      plot: true,
      prompt:
        "These signed residuals are ordered by increasing input. What would you investigate first?",
      options: [
        "A missing nonlinear term",
        "Perfect calibration",
        "A shift of the intercept alone",
      ],
      values: [0],
      hints: [
        "Compare signs at each end and in the middle.",
        "Adding a constant shifts all points equally.",
      ],
      solution:
        "Negative residuals at both ends and positive ones in the center suggest curvature. Test the change on held-out data.",
    },
    {
      id: "13.20",
      title: "Off-policy update",
      level: "Advanced",
      prompt: `The taken action pays −1. Next action estimates are ${n} and −2. Behavior selects −2 next. Old Q = 2, α = 0.5 and γ = 0.8. Calculate the Q-learning target and updated Q.`,
      fields: ["Target", "New estimate"],
      values: [0.8 * n - 1, (1 + 0.8 * n) / 2],
      hints: [
        "Separate the behavior from the target policy.",
        "Use the larger estimate and move halfway from the old estimate.",
      ],
      solution: `Target = −1 + 0.8 × ${n}. The updated value is (2 + target)/2 = ${(10 + 8 * n) / 20}.`,
    },
    {
      id: "8.3",
      title: "Audit a benchmark",
      level: "Research level",
      prompt:
        "Two models are compared on 500 scans from 25 patients. A report treats all scans as independent and claims a narrow interval for the mean paired accuracy gain. Critique the claim and design a new analysis targeting future patients.",
      hints: [
        "Name the sampling unit and sources of dependence.",
        "Keep both model results together and resample independent clusters.",
      ],
      solution:
        "Check four points. Identify repeated patient measures and within-patient correlation. State the estimand, such as the average patient-level accuracy difference. Preserve model pairing and resample patients with replacement, aggregating each patient first. Discuss the uncertainty from only 25 clusters and whether the sample represents future patients.",
    },
    {
      id: "9.3",
      title: "Prove the centroid property",
      level: "Research level",
      prompt:
        "Prove that any least-squares minimizer for a line with an unpenalized intercept passes through the sample centroid. Address the case of constant inputs.",
      hints: [
        "Hold the slope fixed and vary only the intercept.",
        "Show that the derivative vanishes exactly when residuals sum to zero.",
      ],
      solution:
        "Your argument should expand Σ(yᵢ − a − bxᵢ)², differentiate in a to get −2Σ(yᵢ − a − bxᵢ), and note positive second derivative 2n for nonempty data. Solve a = ȳ − bx̄ and substitute x̄. With identical inputs every slope paired with this intercept minimizes loss, so the fitted line is nonunique but still contains the centroid.",
    },
  ];
}
