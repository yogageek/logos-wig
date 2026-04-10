const graphData = {
  nodes: [
    { id: "Alice",   group: 1, label: "Alice"   },
    { id: "Bob",     group: 1, label: "Bob"     },
    { id: "Carol",   group: 2, label: "Carol"   },
    { id: "Dave",    group: 2, label: "Dave"    },
    { id: "Eve",     group: 3, label: "Eve"     },
    { id: "Frank",   group: 3, label: "Frank"   },
    { id: "Grace",   group: 1, label: "Grace"   },
    { id: "Hank",    group: 2, label: "Hank"    },
    { id: "Iris",    group: 3, label: "Iris"    },
    { id: "Jack",    group: 4, label: "Jack"    },
    { id: "Karen",   group: 4, label: "Karen"   },
    { id: "Leo",     group: 4, label: "Leo"     }
  ],
  links: [
    { source: "Alice",  target: "Bob",   value: 5 },
    { source: "Alice",  target: "Carol", value: 3 },
    { source: "Alice",  target: "Grace", value: 4 },
    { source: "Bob",    target: "Dave",  value: 2 },
    { source: "Bob",    target: "Eve",   value: 1 },
    { source: "Carol",  target: "Dave",  value: 3 },
    { source: "Carol",  target: "Hank",  value: 2 },
    { source: "Dave",   target: "Frank", value: 4 },
    { source: "Eve",    target: "Iris",  value: 3 },
    { source: "Frank",  target: "Grace", value: 2 },
    { source: "Grace",  target: "Jack",  value: 5 },
    { source: "Hank",   target: "Jack",  value: 1 },
    { source: "Iris",   target: "Karen", value: 3 },
    { source: "Jack",   target: "Leo",   value: 4 },
    { source: "Karen",  target: "Leo",   value: 2 },
    { source: "Leo",    target: "Alice", value: 1 }
  ]
};
