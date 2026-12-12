export type Project = {
  title: string;
  id: string;
  objective: string;
  steps: string[];
  starter: string;
  tests: string;
  solution: string;
};
export const projects: Project[] = [
  {
    title: "Linear regression from scratch",
    id: "9.3",
    objective:
      "Fit a line to paired measurements without a library. Return (slope, intercept) for equal-length sequences and raise ValueError for constant inputs.",
    steps: [
      "Compute both means and centered variation.",
      "Reject a zero denominator. Test perfect, noisy and constant data.",
      "Explain why adding a constant to all outputs changes only the intercept.",
    ],
    starter: "def fit(x, y):\n    pass\n\nprint(fit([0,1,2], [1,3,5]))",
    tests:
      'assert fit([0,1,2],[1,3,5]) == (2,1)\nassert fit([0,1,2],[3,0,3]) == (0,2)\ntry:\n    fit([2,2],[0,1])\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError("Handle constant inputs")',
    solution:
      'def fit(x, y):\n    a, b = sum(x)/len(x), sum(y)/len(y)\n    den = sum((i-a)**2 for i in x)\n    if not den: raise ValueError("undefined slope")\n    m = sum((i-a)*(j-b) for i,j in zip(x,y))/den\n    return m, b-m*a',
  },
  {
    title: "Gradient descent",
    id: "3.3",
    objective:
      "Minimize the squared distance from 3. Return a list containing the starting point and every updated position.",
    steps: [
      "Differentiate (x − 3)².",
      "Implement one step with a fixed rate.",
      "Contrast the trajectories at rates 0.1 and 1.1. Derive the stability interval.",
    ],
    starter: "def train(x, rate, steps):\n    pass\n\nprint(train(0, 0.2, 8))",
    tests:
      "assert train(0,.5,2)==[0,3,3]\nassert train(4,1,2)==[4,2,4]\nassert abs(train(-2,.1,100)[-1]-3)<1e-7",
    solution:
      "def train(x, rate, steps):\n    path = [x]\n    for _ in range(steps):\n        x -= rate * 2 * (x-3)\n        path.append(x)\n    return path",
  },
  {
    title: "Q-learning update",
    id: "13.20",
    objective:
      "Implement a single tabular update. Return the new scalar without mutating the supplied list of next-state values.",
    steps: [
      "Use the maximum next action for a live transition.",
      "Handle terminal states with no available actions.",
      "Compare the update with averaging next actions and explain the policy difference.",
    ],
    starter: "def update(old, reward, values, alpha, gamma, done):\n    pass",
    tests:
      "assert update(2,1,[1,6],.25,.5,False)==2.5\nassert update(3,-1,[],.5,.9,True)==1\nassert update(0,0,[-4,-1],1,1,False)==-1",
    solution:
      "def update(old, reward, values, alpha, gamma, done):\n    target = reward if done else reward + gamma*max(values)\n    return old + alpha*(target-old)",
  },
];
